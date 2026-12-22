import { writeFileSync } from "node:fs";
import {
  pages,
  content,
  inventory,
  canonical,
  localHref,
  media,
  routes,
  trees,
} from "../v2/render.mjs";
import { load } from "cheerio";
const $ = load(content("/"));
const nav = $("#topNav a")
  .map(
    (_, a) =>
      "[" +
      $(a).text() +
      "](https://www.trufabricator.com" +
      $(a).attr("href") +
      ")",
  )
  .get();
const doc = [
  "# Public site map",
  "",
  "Regenerate with `node migration/map.mjs`. The first 91 rows are the supplied routes in order. Additional rows come from sitemap and link discovery. See [page records](capture/pages.json) for the link graph, SEO, providers, dimensions and focal points. Counts include reuse across overlapping archive views.",
  "",
  "## Main navigation",
  "",
  nav.join(" · "),
  "",
  "The original “about” link opens the homepage. The separate /about view is preserved. Internal links to the older built-in Squarespace host now point to the matching local route. The two article spellings share a local canonical path. Offset URLs map to independent static archive views.",
  "",
  "## Routes",
  "",
  "| Source | HTTP | V2 destination | Images included / found | Galleries |",
  "|---|---:|---|---:|---:|",
];
const all = [...new Set([...routes.map((r) => r.path), ...Object.keys(pages)])];
for (const path of all) {
  const page = pages[path];
  if (!page) throw Error("Missing path " + path);
  const included = page.images?.filter((img) => media[img.source]).length || 0;
  const dest = localHref(path);
  const built = Object.keys(trees).some((k) => canonical(k) + "/" === dest);
  doc.push(
    "| [" +
      path +
      "](https://www.trufabricator.com" +
      path +
      ") | " +
      (page.status || page.error) +
      " | " +
      (built || path === "/" ? dest : "Unresolved") +
      " | " +
      included +
      " / " +
      (page.images?.length || 0) +
      " | " +
      (page.galleries?.length || 0) +
      " |",
  );
}
writeFileSync("docs/SITE-MAP.md", doc.join("\n") + "\n");

const pending = inventory.filter((item) => item.rights === "review");
const grouped = Map.groupBy(pending, (item) => item.placements[0].page);
const report = [
  "# Images pending publication review",
  "",
  "These " +
    pending.length +
    " public source URLs were retrieved. No image bytes from these records are included in the V2 site. Links open the original web sources. Grouping uses the first recorded placement. The full image manifest retains all other appearances.",
  "",
  "The design page contains concept work. Keep third-party posts, publication covers, plans and legacy generated artwork distinct from original jobsite photography. A filename alone does not establish attribution or permission.",
  "",
  "| First appearance | Unique sources |",
  "|---|---:|",
];
for (const [path, items] of grouped)
  report.push("| " + path + " | " + items.length + " |");
for (const [path, items] of grouped) {
  report.push(
    "",
    "## " + path,
    "",
    "| Position | Public source | Image ID |",
    "|---:|---|---|",
  );
  for (const item of items) {
    const label = item.filename.replace(
      /[\[\]|\\]/g,
      (letter) => "\\" + letter,
    );
    report.push(
      "| " +
        item.placements[0].position +
        " | [" +
        label +
        "](<" +
        item.source +
        ">) | `" +
        item.id +
        "` |",
    );
  }
}
writeFileSync("docs/PENDING-ASSETS.md", report.join("\n") + "\n");
