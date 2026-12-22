import { chromium } from "playwright-core";
import sharp from "sharp";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
});
const out = ".migration/review";
mkdirSync(out, { recursive: true });
const reference = JSON.parse(
  readFileSync("docs/reference/measurements.json"),
).observed;
const comparisons = [];
try {
  for (const width of [1440, 1280, 1024, 768, 390, 375]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 500 ? 844 : 1000 },
    });
    await page.goto("http://localhost:4321/");
    await page.evaluate(() => document.fonts.ready);
    const selectors = [
      ".logo a",
      ".sqs-html-content h1",
      ".sqs-html-content p",
      ".image-slide-anchor",
    ];
    const rects = await page.evaluate(
      (selectors) =>
        selectors.map((selector) => {
          const r = document.querySelector(selector).getBoundingClientRect();
          return ["x", "y", "width", "height"].map((key) => Math.round(r[key]));
        }),
      selectors,
    );
    const live = reference["/@" + width];
    comparisons.push({
      width,
      differences: selectors.map((selector, i) => ({
        selector,
        live: live[selector].rect,
        copy: rects[i],
      })),
    });
    if ([1440, 390].includes(width)) {
      const ref = readFileSync("docs/reference/home-" + width + ".webp");
      const { height } = await sharp(ref).metadata();
      const copy = await page.screenshot({
        clip: { x: 0, y: 0, width, height },
      });
      await sharp({
        create: {
          width: 2 * width + 3,
          height,
          channels: 3,
          background: "#bbb",
        },
      })
        .composite([
          { input: ref, left: 0, top: 0 },
          { input: copy, left: width + 3, top: 0 },
        ])
        .png()
        .toFile(out + "/comparison-" + width + ".png");
      await page.goto("http://localhost:4321/framing/");
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() =>
        window.scrollTo(
          0,
          document.querySelector(".slide").getBoundingClientRect().y +
            scrollY -
            40,
        ),
      );
      await page.waitForFunction(() =>
        [...document.querySelectorAll(".slide img")]
          .filter((i) => i.getBoundingClientRect().top < innerHeight)
          .every((i) => i.naturalWidth),
      );
      const gallery = await page.screenshot();
      const source = readFileSync("docs/reference/framing-" + width + ".webp");
      await sharp({
        create: {
          width: 2 * width + 3,
          height: width < 500 ? 844 : 1000,
          channels: 3,
          background: "#bbb",
        },
      })
        .composite([
          { input: source, left: 0, top: 0 },
          { input: gallery, left: width + 3, top: 0 },
        ])
        .png()
        .toFile(out + "/framing-" + width + ".png");
    }
    await page.close();
  }
  writeFileSync(
    out + "/differences.json",
    JSON.stringify(comparisons, null, 2),
  );
  console.log(
    comparisons.map((c) => [
      c.width,
      ...c.differences.map((d) => d.copy[1] - d.live[1]),
    ]),
  );
} finally {
  await browser.close();
}
