import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const files = readdirSync("dist", { recursive: true }).filter((f) =>
  f.endsWith(".html"),
);
test("build contains all primary routes and permits crawling", () => {
  for (const page of [
    "",
    "contact-1/",
    "services/",
    "framing/",
    "jobs/",
    "jobs/residential-beam-setting/",
    "for-contractors/",
    "about/",
    "business-credentials/",
  ]) {
    assert.ok(files.includes(page + "index.html"), page);
  }
  assert.equal(read("dist/robots.txt").trim(), "User-agent: *\nAllow: /");
  assert.match(
    read("netlify.toml"),
    /\[\[headers\]\]\s+for = "\/\*"\s+\[headers.values\]\s+X-Robots-Tag = "noindex"/,
  );
});
for (const file of files) {
  test(
    file + " has noindex, one heading and resolvable internal resources",
    () => {
      const html = read("dist/" + file);
      assert.match(html, /<meta name="robots" content="noindex"/);
      assert.equal(html.match(/<h1[ >]/g)?.length, 1);
      for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
        const { pathname, hash } = new URL(url, "https://draft.local/" + file);
        const target =
          "dist" + pathname + (pathname.endsWith("/") ? "index.html" : "");
        assert.ok(existsSync(target), url);
        if (hash)
          assert.ok(read(target).includes('id="' + hash.slice(1) + '"'), url);
      }
    },
  );
}
