// Verify the public site after a Git-based Netlify deployment.
import { readdirSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";

const base = new URL(
  process.argv[2] || "https://trufabricator-website.netlify.app",
);
assert.ok(base.protocol === "https:" && base.hostname.endsWith(".netlify.app"));
const expected = process.env.EXPECTED_COMMIT;
const revision = (html) =>
  html.match(/<meta name="build-revision" content="([a-f0-9]{40})"/i)?.[1];
const paths = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((file) => file.isFile())
  .map((file) =>
    (file.parentPath + "/" + file.name)
      .replace(/^dist\//, "/")
      .replace(/\/index\.html$/, "/"),
  );

function report(message, level = "notice") {
  console.log(
    process.env.GITHUB_ACTIONS ? "::" + level + "::" + message : message,
  );
}

async function request(path) {
  const url = new URL(path, base);
  const response = await fetch(url, {
    headers: { "Cache-Control": "no-cache" },
    signal: AbortSignal.timeout(15000),
  });
  const final = new URL(response.url);
  assert.equal(final.origin, base.origin, "Unexpected origin for " + path);
  // Netlify can canonicalize the static error document to /404.
  if (path !== "/404.html" || !/^\/404\/?$/.test(final.pathname)) {
    assert.equal(final.pathname, path, "Unexpected redirect for " + path);
  }
  return response;
}

async function inspect(commit) {
  let headers = 0,
    pages = 0,
    meta = 0,
    crawl = false;
  const failures = [];
  for (const path of paths) {
    const htmlPage = path.endsWith("/") || path.endsWith(".html");
    if (htmlPage) pages++;
    try {
      const response = await request(path);
      if (response.status !== 200) {
        failures.push(path + " HTTP " + response.status);
        continue;
      }
      if (
        /(?:^|,)\s*noindex\s*(?:,|$)/i.test(
          response.headers.get("x-robots-tag") || "",
        )
      ) {
        headers++;
      } else failures.push(path + " missing noindex header");
      if (htmlPage) {
        const html = await response.text();
        if (
          response.headers.get("content-type")?.includes("text/html") &&
          /<meta name="robots" content="noindex"/i.test(html)
        ) {
          meta++;
        } else failures.push(path + " missing noindex meta");
        if (commit && revision(html) !== commit)
          failures.push(path + " wrong revision");
      } else if (path === "/robots.txt") {
        crawl = (await response.text()).trim() === "User-agent: *\nAllow: /";
        if (!crawl) failures.push("Unexpected robots.txt");
      } else if (!(await response.arrayBuffer()).byteLength) {
        failures.push(path + " empty asset");
      }
    } catch (error) {
      console.error(error);
      failures.push(path + " request failed");
    }
  }
  const result = [
    commit || "Current site (revision unchecked)",
    "noindex headers " + headers + "/" + paths.length,
    "noindex meta tags " + meta + "/" + pages,
    "crawl allowed " + crawl,
    ...failures,
  ];
  report(result.join(" | "), failures.length ? "warning" : "notice");
  return pages > 0 && crawl && !failures.length;
}

if (expected) {
  assert.match(expected, /^[a-f0-9]{40}$/);
  const start = Date.now();
  let diagnosed = false;
  while (true) {
    const response = await request("/");
    const current = revision(await response.text());
    if (current === expected) break;
    // Keep indexing evidence available even when a deployment is delayed.
    if (!diagnosed && Date.now() - start >= 60_000) {
      report(
        "Waiting for " +
          expected +
          ". Homepage HTTP " +
          response.status +
          ", revision " +
          (current || "unavailable"),
      );
      await inspect();
      diagnosed = true;
    }
    assert.ok(Date.now() - start < 300_000, "Did not see commit " + expected);
    await sleep(10000);
  }
}
assert.ok(await inspect(expected), "Live deployment verification failed");
