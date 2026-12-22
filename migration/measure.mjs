import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
const src = "https://www.trufabricator.com";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/google-chrome",
});
const out = "docs/reference";
mkdirSync(out, { recursive: true });
const observed = {},
  hosts = new Set(),
  blocked = new Set();
const selectors = [
  "body",
  "#canvas",
  "#logo",
  ".logo a",
  ".logo-subtitle",
  "#header",
  "#topNav",
  ".main-nav li",
  "#topNav a",
  "#mobileMenuLink a",
  "#page",
  "#mainContent",
  ".sqs-block",
  ".sqs-html-content h1",
  ".sqs-html-content h2",
  ".sqs-html-content h3",
  ".sqs-html-content p",
  "strong",
  ".sqs-html-content a",
  ".sqs-gallery",
  ".slide",
  ".margin-wrapper",
  ".image-slide-anchor",
  ".entry-title a",
  ".entry-info",
  ".excerpt-thumb",
  ".entry-content",
];
try {
  const context = await browser.newContext({ serviceWorkers: "block" });
  await context.route("**/*", (route) => {
    const u = new URL(route.request().url());
    const ok = [
      "www.trufabricator.com",
      "images.squarespace-cdn.com",
      "use.typekit.net",
      "fonts.googleapis.com",
      "fonts.gstatic.com",
      "static1.squarespace.com",
      "static.squarespace.com",
      "assets.squarespace.com",
      "definitions.sqspcdn.com",
      "static1.squarespace-cdn.com",
      "assets.squarespace-cdn.com",
      "use.typekit.com",
    ].includes(u.hostname);
    if (
      !ok ||
      route.request().method() !== "GET" ||
      /analytics|tracking|\/api\/|pixel/i.test(u.pathname)
    ) {
      blocked.add(u.hostname);
      return route.abort();
    }
    hosts.add(u.hostname);
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  for (const path of [
    "/",
    "/framing",
    "/links",
    "/gallery",
    "/jobs",
    "/residential",
    "/tilt-up",
  ]) {
    await page.goto(src + path, {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    await page.evaluate(() => document.fonts.ready);
    for (const width of path === "/"
      ? [1440, 1280, 1024, 768, 390, 375]
      : [1440, 390]) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.setViewportSize({ width, height: width < 500 ? 844 : 1000 });
      await page.waitForTimeout(800);
      const data = await page.evaluate((selectors) => {
        const result = {
          height: document.body.scrollHeight,
          fonts: [...document.fonts]
            .filter((f) => f.status === "loaded")
            .map((f) => f.family),
        };
        for (const sel of selectors) {
          let el = document.querySelector(sel);
          if (!el) continue;
          const c = getComputedStyle(el),
            rect = el.getBoundingClientRect();
          result[sel] = {
            rect: ["x", "y", "width", "height"].map((k) => Math.round(rect[k])),
            ...Object.fromEntries(
              [
                "fontFamily",
                "fontSize",
                "fontWeight",
                "letterSpacing",
                "lineHeight",
                "color",
                "textTransform",
                "backgroundColor",
                "margin",
                "padding",
                "display",
                "textAlign",
                "maxWidth",
                "float",
              ].map((k) => [k, c[k]]),
            ),
          };
        }
        return result;
      }, selectors);
      observed[path + "@" + width] = data;
      if (path === "/framing") {
        await page.evaluate(() =>
          window.scrollTo(
            0,
            document.querySelector(".slide").getBoundingClientRect().y +
              scrollY -
              40,
          ),
        );
        await page.waitForTimeout(1800);
        const shot = await page.screenshot();
        await sharp(shot)
          .webp({ quality: 83 })
          .toFile(out + "/framing-" + width + ".webp");
      }
      if (path === "/" && [1440, 390].includes(width)) {
        // Limit the public reference to header, navigation and introduction.
        const h = await page.evaluate(() =>
          Math.min(
            innerHeight,
            ...Array.from(document.images, (i) => i.getBoundingClientRect())
              .filter((r) => r.width && r.height)
              .map((r) => r.y),
          ),
        );
        if (h > 50) {
          const shot = await page.screenshot({
            clip: { x: 0, y: 0, width, height: Math.floor(h) },
          });
          await sharp(shot)
            .webp({ quality: 84 })
            .toFile(out + "/home-" + width + ".webp");
        }
      }
    }
    if (path === "/framing") {
      const first = page.locator(".image-slide-anchor").first();
      await first.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      if (await first.isVisible()) {
        observed.clicked = await first.click({ timeout: 5000 }).then(
          () => true,
          () => false,
        );
        await page.waitForTimeout(1200);
        observed.lightbox = await page.evaluate(() =>
          [...document.querySelectorAll('[class*="lightbox"]')]
            .filter(
              (e) =>
                e.getBoundingClientRect().height > 0 &&
                !e.classList.contains("js-gallery-lightbox-opener"),
            )
            .slice(-20)
            .map((e) => e.className),
        );
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("Escape");
      }
    }
  }
} finally {
  await browser.close();
  writeFileSync(
    out + "/measurements.json",
    JSON.stringify(
      { observed, hosts: [...hosts], blocked: [...blocked] },
      null,
      1,
    ) + "\n",
  );
  console.log("::notice::Measured " + Object.keys(observed).length + " states");
}
