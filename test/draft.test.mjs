import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { load } from "cheerio";
import {
  trees,
  pages,
  galleries,
  routes,
  inventory,
  canonical,
  media,
} from "../v2/render.mjs";
const read = (file) => readFileSync(file, "utf8");
const built = (path) =>
  "dist/" + (path === "/" ? "" : canonical(path).slice(1) + "/") + "index.html";
const references = [...new Set(routes.map((r) => r.view))].map(
  (view) => routes.find((r) => r.view === view).path,
);
test("every reference view, both article paths and all gallery groups", () => {
  assert.equal(routes.length, 91);
  assert.equal(references.length, 90);
  assert.equal(inventory.length, 676);
  assert.equal(new Set(inventory.map((x) => x.source)).size, 676);
  assert.equal(galleries.length, 20);
  assert.equal(
    galleries.reduce((sum, g) => sum + g.images.length, 0),
    665,
  );
  assert.equal(
    inventory.reduce((sum, img) => sum + img.placements.length, 0),
    713,
  );
  for (const { path } of routes) assert.ok(existsSync(built(path)), path);
  const totals = JSON.parse(read("docs/capture/retrieval.json"));
  for (const { id } of inventory)
    assert.match(totals[id].sha256, /^[a-f0-9]{64}$/);
});
test("all HTML includes noindex and all local links resolve", () => {
  let htmlCount = 0;
  for (const filename of readdirSync("dist", { recursive: true }).filter((f) =>
    f.endsWith(".html"),
  )) {
    const $ = load(read("dist/" + filename));
    assert.equal($("meta[name=robots]").attr("content"), "noindex", filename);
    assert.equal(
      $(
        'form,iframe,script[src^="http"],link[href^="http"],[src*="squarespace"]',
      ).length,
      0,
    );
    for (const el of $("[src],a[href],link[href]")) {
      const url = $(el).attr("href") || $(el).attr("src");
      if (!url?.startsWith("/")) continue;
      const target = url.split("#")[0];
      assert.ok(
        existsSync(
          "dist" + target + (target.endsWith("/") ? "index.html" : ""),
        ),
        filename + " " + url,
      );
    }
    htmlCount++;
  }
  assert.equal(htmlCount, Object.keys(trees).length);
  assert.equal(read("dist/robots.txt").trim(), "User-agent: *\nAllow: /");
  assert.match(
    read("netlify.toml"),
    /\[\[headers\]\]\s+for = "\/\*"\s+\[headers.values\]\s+X-Robots-Tag = "noindex"/,
  );
});
test("all placements and reference gallery sequences match the source", () => {
  for (const path of Object.keys(trees)) {
    const $ = load(read(built(path)));
    const ids = (nodes) =>
      nodes.map((i, node) => $(node).attr("data-image-id")).get();
    const found = ids($("[data-image-id]"));
    assert.deepEqual(
      found,
      pages[path].images.map((i) => i.source),
      path,
    );
    if (!references.includes(path)) continue;
    const fromInventory = inventory
      .flatMap((i) =>
        i.placements
          .filter((p) => p.page === path)
          .map((p) => [p.position, i.id]),
      )
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1]);
    assert.deepEqual(found, fromInventory, path);
    const groups = galleries.filter((g) => g.page === path);
    assert.equal($(".sqs-gallery").length, groups.length, path);
    for (const g of groups) {
      const gallery = $(".sqs-gallery").eq(g.gallery - 1);
      assert.ok(
        gallery
          .parent()
          .hasClass(
            g.presentation === "stacked"
              ? "sqs-gallery-block-stacked"
              : "sqs-gallery-thumbnails-per-row-" + g.columns,
          ),
      );
      assert.equal(
        gallery.find(".js-gallery-lightbox-opener").length,
        g.lightbox ? g.images.length : 0,
      );
      assert.deepEqual(ids(gallery.find("[data-image-id]")), g.images, path);
    }
  }
});
test("web media uses local files and no experimental V1 assets", () => {
  assert.ok(!existsSync("dist/frame.webp") && !existsSync("dist/mark.svg"));
  for (const data of Object.values(media))
    for (const v of data.variants) assert.ok(existsSync("dist" + v.file));
  const approved = inventory
    .filter((x) => x.rights === "portfolio-approved")
    .map((x) => x.id);
  for (const id of Object.keys(media)) assert.ok(approved.includes(id));
  assert.deepEqual(Object.keys(media).sort(), approved.sort());
});

test("every responsive copy matches its checksum, size and dimensions without source metadata", async () => {
  const { default: sharp } = await import("sharp");
  const { createHash } = await import("node:crypto");
  const output = new Set(
    readdirSync("dist/media").filter((name) => name !== "index.json"),
  );
  const references = new Set();
  for (const [id, entry] of Object.entries(media)) {
    assert.equal(entry.rights, "portfolio-approved");
    for (const v of entry.variants) {
      assert.equal(v.file, "/media/" + id + "-" + v.width + ".webp");
      references.add(v.file.slice("/media/".length));
      const bytes = readFileSync("dist" + v.file);
      assert.equal(bytes.length, v.bytes);
      assert.equal(createHash("sha256").update(bytes).digest("hex"), v.sha256);
      const m = await sharp(bytes).metadata();
      assert.equal(m.width, v.width);
      assert.equal(m.height, v.height);
      assert.ok(!m.exif && !m.xmp && !m.iptc && !m.icc);
    }
  }
  assert.deepEqual(output, references);
});

test("recovered video references remain reachable without third-party embeds", () => {
  const extra = JSON.parse(read("docs/capture/legacy-video.json"));
  for (const path of Object.keys(trees)) {
    const links = [...pages[path].embeds, ...(extra[path]?.links || [])];
    if (!links.length) continue;
    const $ = load(read(built(path)));
    const targets = $("a")
      .map((_, n) => $(n).attr("href"))
      .get();
    for (const link of links)
      assert.ok(targets.includes(link), path + " " + link);
  }
});
