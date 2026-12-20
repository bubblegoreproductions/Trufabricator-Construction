// Verify the public site after a Git-based Netlify deployment.
import { readdirSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";

const base = new URL(process.argv[2] || "https://trufabricator-website.netlify.app");
assert.ok(base.protocol === "https:" && base.hostname.endsWith(".netlify.app"));
const expected = process.env.EXPECTED_COMMIT;
const revision = (html) =>
  html.match(/<meta name="build-revision" content="([a-f0-9]+)"/i)?.[1];

async function request(path) {
  const url = new URL(path, base);
  const response = await fetch(url, {
    headers: { "Cache-Control": "no-cache" },
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(response.url, url.href, "Unexpected redirect for " + path);
  return response;
}

if (expected) {
  assert.match(expected, /^[a-f0-9]{40}$/);
  const deadline = Date.now() + 5 * 60_000;
  while (true) {
    const response = await request("/");
    const current = revision(await response.text());
    if (current === expected) break;
    assert.ok(Date.now() < deadline, "Did not see commit " + expected);
    console.log("Waiting for Netlify to publish", expected, response.status, current);
    await sleep(10000);
  }
}

const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((file) => file.isFile());
let pages = 0;
for (const file of files) {
  const path = (file.parentPath + "/" + file.name)
    .replace(/^dist\//, "/")
    .replace(/\/index\.html$/, "/");
  const response = await request(path);
  assert.equal(response.status, 200, path);
  const robots = response.headers.get("x-robots-tag");
  assert.match(robots || "", /(?:^|,)\s*noindex\s*(?:,|$)/i, path);
  if (file.name.endsWith(".html")) {
    assert.match(response.headers.get("content-type"), /text\/html/);
    const html = await response.text();
    assert.match(html, /<meta name="robots" content="noindex"/i, path);
    if (expected) assert.equal(revision(html), expected, path);
    pages++;
  } else if (path === "/robots.txt") {
    assert.equal((await response.text()).trim(), "User-agent: *\nAllow: /");
  } else {
    assert.ok((await response.arrayBuffer()).byteLength > 0, path);
  }
  console.log(response.status, robots, path);
}
assert.ok(pages > 0);
console.log("Verified", pages, "HTML pages and", files.length, "total responses at", base.origin);
