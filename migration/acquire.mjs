import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { load } from "cheerio";
import sharp from "sharp";
const host = "https://www.trufabricator.com";
const cdn =
  "https://images.squarespace-cdn.com/content/v1/598a168b15d5db14ee3c115a/";
const read = (name) => JSON.parse(readFileSync("docs/" + name + ".json"));
const images = read("IMAGE-MANIFEST"),
  routes = read("ROUTES");
const byUrl = new Map(images.map((i) => [i.source, i.id]));
const sha = (data) => createHash("sha256").update(data).digest("hex");
const directory = ".migration";
mkdirSync(directory + "/pages", { recursive: true });
mkdirSync(directory + "/masters", { recursive: true });
mkdirSync("docs/capture", { recursive: true });
function save(name, obj) {
  writeFileSync(
    "docs/capture/" + name + ".json",
    JSON.stringify(obj, null, 1) + "\n",
  );
}
async function fetchSource(url, redirects = 0) {
  if (
    redirects > 4 ||
    !(
      url.startsWith(host + "/") ||
      url.startsWith(cdn) ||
      url.startsWith("https://trufabricator.com/")
    )
  )
    throw Error("outside site");
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(url, {
        redirect: "manual",
        signal: AbortSignal.timeout(25000),
      });
      if (r.status >= 300 && r.status < 400 && r.headers.get("location"))
        return fetchSource(
          new URL(r.headers.get("location"), url).href,
          redirects + 1,
        );
      if (!r.ok) {
        if ([429, 502, 503, 504].includes(r.status) && attempt < 2) {
          await sleep(
            Math.max(3, Number(r.headers.get("retry-after")) || 0) * 1000,
          );
          continue;
        }
        throw Error("HTTP " + r.status);
      }
      return {
        url: r.url,
        bytes: Buffer.from(await r.arrayBuffer()),
        type: r.headers.get("content-type") || "",
      };
    } catch (e) {
      if (attempt === 2 || e.message.startsWith("HTTP")) throw e;
      await sleep(1200);
    }
  }
}
async function pool(items, limit, fn) {
  let cursor = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (cursor < items.length) {
        const i = cursor++;
        await fn(items[i], i);
        await sleep(220);
      }
    }),
  );
}
function absolute(value, base) {
  try {
    const u = new URL(value, base);
    if (
      !value ||
      u.username ||
      u.password ||
      !["https:", "http:", "mailto:", "tel:"].includes(u.protocol)
    )
      return;
    if (["www.trufabricator.com", "trufabricator.com"].includes(u.hostname))
      return (
        u.pathname +
        (u.searchParams.has("offset")
          ? "?offset=" + encodeURIComponent(u.searchParams.get("offset"))
          : "") +
        u.hash
      );
    const preserve = {
      "secure.lni.wa.gov": [
        "contractor",
        "ubi",
        "lic",
        "license",
        "contractorlicense",
        "licenseNumber",
        "contractorLicense",
        "SAWType",
        "type",
        "License",
        "contractorLicenseNumber",
        "id",
      ],
      "app.leg.wa.gov": ["cite"],
      "www.amazon.com": ["seller", "sellerId"],
      "www.youtube.com": ["v"],
      "youtu.be": ["t"],
    };
    for (const key of [...u.searchParams.keys()])
      if (
        !preserve[u.hostname]?.some(
          (k) => k.toLowerCase() === key.toLowerCase(),
        )
      )
        u.searchParams.delete(key);
    return u.href;
  } catch {
    return;
  }
}
function photo(value) {
  if (!value) return;
  const url = absolute(value, host);
  if (url?.startsWith(cdn)) return url.split("?")[0];
}
function extract(bytes, url) {
  const $ = load(bytes.toString());
  const inventory = [];
  $("img").each((_, el) => {
    const n = $(el),
      src = photo(n.attr("data-src") || n.attr("data-image") || n.attr("src"));
    if (!src) return;
    const record = {
      source: byUrl.get(src) || src,
      alt: n.attr("alt") || "",
      size: n.attr("data-image-dimensions"),
      point: n.attr("data-image-focal-point"),
      thumb: photo(n.attr("data-thumb-url")),
      srcset: (n.attr("srcset") || "")
        .split(",")
        .map((v) => photo(v.trim().split(" ")[0]))
        .filter(Boolean),
    };
    n.attr("data-photo-index", String(inventory.push(record) - 1));
  });
  const embeds = [];
  const collect = (n, raw) => {
    const youtube = raw.match(
      /(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([\w-]{11})/i,
    );
    const vimeo = raw.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    const href = youtube
      ? "https://www.youtube.com/watch?v=" + youtube[1]
      : vimeo
        ? "https://vimeo.com/" + vimeo[1]
        : undefined;
    if (href && !embeds.includes(href)) {
      embeds.push(href);
      const a = $('<a class="video-source"></a>')
        .attr("href", href)
        .text(youtube ? "View video on YouTube" : "View video on Vimeo");
      n.before(a);
    }
  };
  $(
    "iframe,[data-html],[data-provider-name],[data-url],.sqs-video-wrapper",
  ).each((_, el) => {
    const n = $(el);
    collect(
      n,
      [
        n.attr("src"),
        n.attr("data-html"),
        n.attr("data-url"),
        n.attr("data-video-url"),
      ].join(" "),
    );
  });
  const meta = {
    embeds,
    backgrounds: $('[style*="background"]')
      .map((_, el) =>
        photo(($(el).attr("style") || "").match(/url\(['"]?([^'")]+)/)?.[1]),
      )
      .get(),
    title: $("title").first().text(),
    description: $("meta[name=description]").attr("content"),
    canonical: $("link[rel=canonical]").attr("href"),
    schema: $('script[type="application/ld+json"]').length,
    styles: $("link[rel=stylesheet]")
      .map((_, el) => absolute($(el).attr("href"), url))
      .get(),
    body: $("body").attr("class"),
    images: inventory,
    galleries: $(".sqs-gallery-container")
      .map((_, el) => {
        const n = $(el);
        let cfg = {};
        try {
          cfg = JSON.parse(n.attr("data-block-json"));
        } catch {}
        return {
          type: n.attr("class"),
          count: n.find("img").length,
          columns:
            Number(n.attr("class").match(/thumbnails-per-row-(\d+)/)?.[1]) ||
            null,
          lightbox: n.find(".js-gallery-lightbox-opener").length > 0,
          aspectRatio: cfg.aspectRatio,
          design: n.hasClass("sqs-gallery-block-stacked") ? "stacked" : "grid",
          captions: n
            .find(".image-slide-title,.image-slide-description,.slide-caption")
            .map((_, e) => $(e).text().trim())
            .get(),
        };
      })
      .get(),
    links: [
      ...new Set(
        $("a[href]")
          .map((_, el) => absolute($(el).attr("href"), url))
          .get(),
      ),
    ],
  };
  // Capture inert public document structure. Keep raw markup, scripts, embedded
  // code, form values, style sources and full-resolution downloads private.
  $(
    "script,style,template,noscript,svg,object,embed,iframe,input,textarea,select,canvas",
  ).remove();
  const keep = new Set(
    "a main section article header footer aside nav ul ol li div span p strong em i b h1 h2 h3 h4 h5 h6 br hr blockquote pre code table thead tbody tr td th small figure figcaption img time button label form sup sub u".split(
      " ",
    ),
  );
  function walk(node) {
    if (node.type === "text")
      return node.data.trim() ? node.data.replace(/\s+/g, " ") : " ";
    if (!keep.has(node.name)) return;
    const n = $(node),
      a = {};
    const cls = n.attr("class")?.trim().replace(/\s+/g, " ");
    if (cls) a.c = cls;
    const id = n.attr("id");
    if (id && !/^yui|^block-|^[0-9a-f]{24}$/.test(id)) a.id = id;
    if (node.name === "a") a.href = absolute(n.attr("href"), url);
    if (node.name === "img") a.photo = n.attr("data-photo-index");
    if (n.attr("style"))
      a.format = n
        .attr("style")
        .match(
          /(?:text-align|font-size|font-weight|color|padding-bottom):\s*[-#%.,\w ()]+/gi,
        )
        ?.filter((x) => !x.includes("url"));
    const kids = (node.children || []).map(walk).filter(Boolean);
    if (
      !kids.some((x) => x !== " ") &&
      !["hr", "br", "img", "form"].includes(node.name)
    )
      return;
    return [node.name, a, ...kids];
  }
  meta.tree = $("body")
    .contents()
    .toArray()
    .map(walk)
    .filter((x) => x && x !== " ");
  return meta;
}
function error(e) {
  return /^(HTTP \d+|outside site)$/.test(e.message) ? e.message : e.name;
}
async function crawl() {
  const queue = [...routes.map((r) => r.path)],
    report = {},
    added = new Set(queue),
    views = {};
  function discover(path) {
    if (!path?.startsWith("/") || path.startsWith("//")) return;
    const clean = path.split("#")[0];
    if (
      added.has(clean) ||
      !/^\/[a-zA-Z0-9_+%/-]*(\?offset=\d+)?$/.test(clean) ||
      clean.startsWith("/config") ||
      clean.startsWith("/api/") ||
      clean.startsWith("/account")
    )
      return;
    added.add(clean);
    if (queue.length < 350) queue.push(clean);
  }
  for (const p of ["/robots.txt", "/sitemap.xml"]) {
    try {
      const { bytes } = await fetchSource(host + p);
      writeFileSync(directory + p, bytes);
      if (p.endsWith("xml")) {
        const $ = load(bytes.toString(), { xmlMode: true });
        $("url > loc").each((_, el) => discover(absolute($(el).text(), host)));
      }
    } catch (e) {
      report[p] = { error: error(e) };
    }
  }
  await pool(queue, 3, async (path, i) => {
    try {
      const { bytes, url, type } = await fetchSource(host + path);
      if (!type.includes("text/html")) throw Error();
      writeFileSync(directory + "/pages/" + sha(path) + ".html", bytes);
      const page = extract(bytes, url);
      for (const href of page.links) discover(href);
      const { tree, ...info } = page;
      views[path] = tree;
      report[path] = { status: 200, final: absolute(url, host), ...info };
    } catch (e) {
      report[path] = { error: error(e) };
    }
  });
  const sort = (obj) =>
    Object.fromEntries(
      Object.keys(obj)
        .sort()
        .map((k) => [k, obj[k]]),
    );
  save("pages", sort(report));
  writeFileSync(
    "docs/capture/structure.json",
    "{\n" +
      Object.entries(sort(views))
        .map(([k, v]) => JSON.stringify(k) + ":" + JSON.stringify(v))
        .join(",\n") +
      "\n}\n",
  );
  console.log(
    "::notice::Fetched " +
      Object.keys(views).length +
      " / " +
      queue.length +
      " public HTML URLs",
  );
}
async function photos() {
  const report = {};
  const extra = new Set();
  if (existsSync("docs/capture/pages.json")) {
    for (const page of Object.values(read("capture/pages")))
      for (const image of page.images || [])
        if (image.source.startsWith(cdn)) extra.add(image.source);
  }
  const list =
    process.argv[2] === "portfolio"
      ? images.filter((i) => i.rights === "portfolio-approved")
      : images.concat(
          [...extra].map((source) => ({
            source,
            id: sha(source).slice(0, 18),
          })),
        );
  await pool(list, 4, async ({ source, id }) => {
    if (!source.startsWith(cdn) || !/^[a-f0-9]{18}$/.test(id))
      throw Error("Invalid inventory entry");
    const master = directory + "/masters/" + id;
    for (const format of ["", "?format=original", "?format=2500w"]) {
      try {
        const bytes = existsSync(master)
          ? readFileSync(master)
          : (await fetchSource(source + format)).bytes;
        const m = await sharp(bytes).metadata();
        if (!["jpeg", "png", "webp", "gif", "avif"].includes(m.format))
          throw Error();
        writeFileSync(master, bytes, { mode: 0o600 });
        report[id] = {
          source: byUrl.has(source) ? undefined : source,
          status: "retrieved",
          format,
          width: m.width,
          height: m.height,
          bytes: bytes.length,
          sha256: sha(bytes),
        };
        return;
      } catch (e) {
        report[id] = {
          status: error(e),
          source: byUrl.has(source) ? undefined : source,
        };
        if (e.message === "HTTP 403") break;
      }
    }
  });
  if (process.argv[2] !== "portfolio")
    save(
      "retrieval",
      Object.fromEntries(list.map(({ id }) => [id, report[id]])),
    );
  console.log(
    "::notice::Retrieved " +
      Object.values(report).filter((x) => x.status === "retrieved").length +
      " / " +
      list.length +
      " source images",
  );
}
if (!["images", "portfolio"].includes(process.argv[2])) await crawl();
if (process.argv[2] !== "pages") await photos();
