import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { canonical, trees, media } from "../v2/render.mjs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const base = "http://localhost:4321";
const errors = [];
try {
  for (const width of [1440, 1280, 1024, 768, 390, 375]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 600 ? 844 : 1000 },
    });
    page.setDefaultTimeout(8000);
    page.on("response", (res) => {
      if (res.status() >= 400) errors.push(res.url());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text() + e.location().url);
    });
    page.on("request", (r) => {
      if (r.method() !== "GET" || !r.url().startsWith(base + "/"))
        errors.push(r.url());
    });
    const sample = [
      "/",
      "/framing",
      "/gallery",
      "/contact-1",
      "/links",
      "/jobs",
      "/magazine-1",
      "/links//ai-consulting-construction",
      "/links/ai-consulting-construction",
      "/links?offset=1669440147692",
    ];
    for (const path of width === 1440
      ? [...new Set([...sample, ...Object.keys(trees)])]
      : sample) {
      const address = path.includes("?")
        ? path.replace("?", "/?")
        : path === "/"
          ? path
          : path + "/";
      const response = await page.goto(base + address);
      assert.ok(response.ok(), path + " " + response.status());
      if (path.includes("?"))
        await page.waitForURL(base + canonical(path) + "/");
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        await page.locator("meta[name=robots]").getAttribute("content"),
        "noindex",
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        width + path,
      );
      if (
        width === 1440 &&
        [
          "/",
          "/framing",
          "/residential",
          "/jobs",
          "/tilt-up",
          "/gallery",
          "/about",
        ].includes(path)
      ) {
        const results = await page.evaluate(async () => {
          const photos = [...document.querySelectorAll("img[data-image-id]")];
          for (const image of photos) image.loading = "eager";
          await Promise.all(photos.map((image) => image.decode()));
          return photos.every((image) => image.naturalWidth > 0);
        });
        assert.ok(results, path);
      }
      if (path === "/framing") {
        const first = page.locator(".js-gallery-lightbox-opener").first();
        await first.click();
        await page.keyboard.press("ArrowRight");
        assert.match(await page.innerText("dialog figcaption"), /^2 \/ 96/);
        await page.waitForFunction(
          () => document.querySelector("dialog img").naturalWidth > 0,
        );
        await page.keyboard.press("ArrowLeft");
        await page.keyboard.press("ArrowLeft");
        assert.match(await page.innerText("dialog figcaption"), /^96 \/ 96/);
        await page.keyboard.press("Escape");
        assert.ok(await page.locator("dialog").isHidden());
      }
      if (path === "/" && width < 500) {
        await page.locator("#mobileMenuLink button").click();
        assert.ok(await page.locator("#mobileNav").isVisible());
        await page.keyboard.press("Escape");
        assert.ok(await page.locator("#mobileNav").isHidden());
      }
    }
    console.log(width, "passed");
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
