import { readFileSync, existsSync } from "node:fs";

const read = (path) =>
  JSON.parse(readFileSync("docs/" + path + ".json", "utf8"));
export const pages = read("capture/pages");
export const trees = read("capture/structure");
export const inventory = read("IMAGE-MANIFEST");
export const galleries = read("GALLERY-MANIFEST");
export const routes = read("ROUTES");
const legacy = read("capture/legacy-video");
const known = new Map(inventory.map((image) => [image.id, image]));
export const media = existsSync("v2/static/media/index.json")
  ? JSON.parse(readFileSync("v2/static/media/index.json"))
  : {};
const substitutes = new Map([
  ["/structures", "/custom-structures"],
  ["/sculpture", "/design"],
  [
    "/links/2026/7/30/matching-construction-bids-to-company",
    "/links/2026/7/30/matching-the-bid-to-the-company",
  ],
]);
export function canonical(path) {
  return path
    .replace("/links//", "/links/")
    .replace("/links?offset=", "/links/archive/");
}
export function localHref(value) {
  if (!value) return "";
  const raw = value.replace(
    /^https?:\/\/brice-frillici-hcxr\.squarespace\.com\//,
    "/",
  );
  const [path, hash] = raw.split("#");
  if (path.startsWith("/") && !path.startsWith("//")) {
    const dest = canonical(substitutes.get(path) || path);
    return dest + (dest.endsWith("/") ? "" : "/") + (hash ? "#" + hash : "");
  }
  return /^(https?:\/\/|mailto:|tel:)/i.test(raw) &&
    !raw.includes("squarespace-cdn.com")
    ? raw
    : "";
}
const esc = (str) =>
  String(str).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
const attr = (k, v) => (v ? " " + k + '="' + esc(v) + '"' : "");
const tags = new Set(
  "a main section article header footer aside nav ul ol li div span p strong em i b h1 h2 h3 h4 h5 h6 br hr blockquote pre code table thead tbody tr td th small figure figcaption img time button label form sup sub u".split(
    " ",
  ),
);
export function content(path) {
  const page = pages[path];
  function render(node) {
    if (typeof node === "string") return esc(node);
    let [tag, data, ...kids] = node;
    if (!tags.has(tag)) throw Error("Unrecognized element");
    let cls = data.c || "",
      id = data.id;
    if (tag === "img") {
      const src = page.images[data.photo];
      if (!src) throw Error("Unmapped image in " + path);
      const key = src.source;
      if (!known.has(key)) throw Error("Review new source " + key);
      const asset = media[key];
      const placement = known
        .get(key)
        .placements.find(
          (item) =>
            item.page === path && item.position === Number(data.photo) + 1,
        );
      const alt = src.alt || placement?.alt || "";
      const sizes = src.size?.split("x").map(Number) || [1, 1];
      const point = (src.point || "0.5,0.5")
        .split(",")
        .map((n) => Math.min(1, Math.max(0, Number(n))) * 100 + "%")
        .join(" ");
      const common =
        attr("class", cls) +
        attr("data-image-id", key) +
        attr("data-position", Number(data.photo) + 1);
      if (!asset)
        return (
          "<span" +
          common +
          ' data-unavailable role="img" aria-label="' +
          esc(alt) +
          '" style="aspect-ratio:' +
          sizes.join("/") +
          '">Image pending review</span>'
        );
      const largest = asset.variants.at(-1);
      const set = asset.variants
        .map((v) => v.file + " " + v.width + "w")
        .join(", ");
      return (
        "<img" +
        common +
        ' loading="lazy" decoding="async" alt="' +
        esc(alt) +
        '"' +
        attr("width", largest.width) +
        attr("height", largest.height) +
        attr("src", largest.file) +
        attr("srcset", set) +
        attr(
          "sizes",
          cls.includes("thumb-image")
            ? "(max-width:640px) 50vw, 330px"
            : "(max-width:1000px) 100vw, 960px",
        ) +
        attr("style", "object-position:" + point) +
        ">"
      );
    }
    if (tag === "hr" || tag === "br") return "<" + tag + ">";
    const isMenu = id === "mobileMenuLink";
    const hasLightbox = cls.includes("js-gallery-lightbox-opener");
    if (tag === "form")
      return "<p>Inquiry demonstration only. Nothing is sent.</p>";
    if (hasLightbox) tag = "button";
    if (id === "nav") id = undefined;
    let attributes = attr("class", cls) + attr("id", id);
    if (tag === "a") attributes += attr("href", localHref(data.href));
    if (id === "mobileNav") attributes += ' aria-label="Mobile navigation"';
    if (isMenu)
      return '<div id="mobileMenuLink"><button type="button" aria-controls="mobileNav" aria-expanded="false">Menu</button></div>';
    if (tag === "button") attributes += ' type="button"';
    const format = data.format
      ?.filter(
        (s) =>
          /^(?:text-align|font-size|font-weight|color|padding-bottom):\s*[a-z0-9.#%, ()-]+$/i.test(
            s,
          ) && !/(?:url|expression)\s*\(/i.test(s),
      )
      .join(";");
    attributes += attr("style", format);
    let body = kids.map(render).join("");
    if (tag === "article") {
      const heading = body.match(
        /class="entry-title"[^>]*>\s*<a href="([^"]+)"/,
      )?.[1];
      const post = heading?.replace(/\/$/, "") || path;
      const links = legacy[post]?.links || [];
      if (links.length && !body.includes("video-source")) {
        const sources = links
          .map(
            (link, i) =>
              '<a class="video-source"' +
              attr("href", localHref(link)) +
              ">View video" +
              (links.length > 1 ? " " + (i + 1) : "") +
              " on YouTube</a>",
          )
          .join("");
        body = body.replace("</header>", "</header>" + sources);
      }
    }
    return "<" + tag + attributes + ">" + body + "</" + tag + ">";
  }
  return trees[path].map(render).join("");
}
