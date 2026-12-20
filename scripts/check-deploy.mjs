// Read-only checks against an explicitly supplied Netlify deployment.
import { readdirSync } from "node:fs";
import assert from "node:assert/strict";
const base = new URL(process.argv[2]);
assert.ok(base.protocol === "https:" && base.hostname.endsWith(".netlify.app"));
const files = readdirSync("dist", {
  recursive: true,
  withFileTypes: true,
}).filter((f) => f.isFile());
for (const file of files) {
  const path = (file.parentPath + "/" + file.name)
    .replace(/^dist\//, "")
    .replace(/index\.html$/, "");
  const response = await fetch(new URL("/" + path, base), {
    headers: { "User-Agent": "Googlebot" },
  });
  assert.equal(new URL(response.url).origin, base.origin, path);
  assert.equal(response.status, 200, path);
  const robots = response.headers.get("x-robots-tag");
  assert.match(robots || "", /\bnoindex\b/i, path);
  if (file.name.endsWith(".html")) {
    assert.match(response.headers.get("content-type"), /text\/html/);
    assert.match(
      await response.text(),
      /<meta name="robots" content="noindex"/i,
      path,
    );
  } else if (path === "robots.txt") {
    assert.equal((await response.text()).trim(), "User-agent: *\nAllow: /");
  } else {
    assert.ok((await response.arrayBuffer()).byteLength > 0, path);
  }
  console.log(response.status, robots, "/" + path);
}
