import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const base = "http://localhost:4321";
const pages = readdirSync("dist", { recursive: true })
  .filter((f) => f.endsWith(".html"))
  .map((f) => "/" + f.replace(/index\.html$/, ""));
try {
  for (const width of [1440, 390, 320, 768, 1024]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.setDefaultTimeout(4000);
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (req) => {
      if (req.method() !== "GET" || req.url().includes("example.com"))
        errors.push(req.url());
    });
    for (const path of pages) {
      await page.goto(base + path);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        await page.locator("meta[name=robots]").getAttribute("content"),
        "noindex",
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + path,
      );
    }
    if (width === 1440 || width === 390) {
      await page.goto(base);
      const click = (selector) => page.locator(selector).first().click();
      await page.getByRole("button", { name: "Next drawing" }).focus();
      await page.keyboard.press("Enter");
      assert.ok(await page.locator('img[src="/pergola.webp"]').isVisible());
      await click(".controls button");
      assert.ok(
        await page.locator('.board img[src="/frame.webp"]').isVisible(),
      );
      if (width === 390) {
        await click("#toggle");
        await page.keyboard.press("Escape");
        assert.ok(await page.locator("nav").isHidden());
        await click("#toggle");
      }
      await click('nav a[href="/services/"]');
      await click('a[href="/framing/"]');
      await click('.item[href^="/jobs/"]');
      await page.waitForURL("**/jobs/residential-beam-setting/");
      await click('main a[href="/framing/"]');
      await click("main .btn");
      for (const mode of ["scope", "quote"]) {
        if (mode === "quote") {
          await click(".brand");
          await click(".sub a");
        }
        await page.waitForURL("**/?type=" + mode);
        assert.equal(
          await page.locator("[aria-pressed=true]").getAttribute("data-type"),
          mode,
        );
        await page.fill("#reply", "wrong");
        await click("form button");
        assert.ok(await page.locator("#review").isHidden());
        await page.fill("#reply", "test@example.com");
        await page.fill("#town", "Kent");
        if (mode === "quote") await page.selectOption("#kind", "Deck");
        await page.fill("#details", "   ");
        await page.fill("#when", "July");
        await click("form button");
        assert.ok(await page.locator("#details:invalid").isVisible());
        await page.fill("#details", "Sample <scope>");
        await click("form button");
        await page.waitForSelector("#review:visible");
        assert.match(await page.innerText("dl"), /Sample <scope>/);
        await click("#edit");
        assert.equal(await page.inputValue("#town"), "Kent");
        await page.fill("#town", "Renton");
        await click("form button");
        assert.match(await page.innerText("dl"), /Renton/);
        await click("[aria-pressed=false]");
        assert.equal(await page.inputValue("#town"), "");
      }
    }
    assert.deepEqual(errors, []);
    console.log(width + "px passed");
    await page.close();
  }
} finally {
  await browser.close();
}
