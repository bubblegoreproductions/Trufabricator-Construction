// Create local web copies from privately stored source bytes. Never copy EXIF.
import sharp from "sharp";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
const read = (file) => JSON.parse(readFileSync(file));
const records = read("docs/IMAGE-MANIFEST.json");
const retrieved = read("docs/capture/retrieval.json");
const dest = "v2/static/media";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
mkdirSync(dest, { recursive: true });
const files = {};
let next = 0;
sharp.concurrency(1);
async function worker() {
  while (next < records.length) {
    const { id, rights } = records[next++];
    if (rights !== "portfolio-approved") continue;
    if (!/^[0-9a-f]{18}$/.test(id)) throw Error("Unexpected asset ID");
    const master = ".migration/masters/" + id;
    if (!existsSync(master)) throw Error("No source " + id);
    const source = readFileSync(master);
    if (sha(source) !== retrieved[id]?.sha256)
      throw Error("Review changed source " + id);
    const variants = [];
    const info = await sharp(source).metadata();
    const w = info.autoOrient?.width || info.width;
    for (const width of new Set([Math.min(480, w), Math.min(1600, w)])) {
      const name = id + "-" + width + ".webp";
      const data = await sharp(source)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 87, effort: 3 })
        .toBuffer();
      const meta = await sharp(data).metadata();
      if (meta.exif || meta.xmp || meta.iptc) throw Error("Metadata present");
      writeFileSync(dest + "/" + name, data);
      variants.push({
        file: "/media/" + name,
        width: meta.width,
        height: meta.height,
        bytes: data.length,
        sha256: sha(data),
      });
    }
    files[id] = { rights, variants };
  }
}
await Promise.all([worker(), worker(), worker()]);
writeFileSync(
  dest + "/index.json",
  JSON.stringify(Object.fromEntries(Object.entries(files).sort()), null, 1) +
    "\n",
);
console.log("Prepared", Object.keys(files).length, "responsive sets");
