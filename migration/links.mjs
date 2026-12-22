import { readFileSync, writeFileSync } from "node:fs";
const pages = JSON.parse(readFileSync("docs/capture/pages.json"));
const links = new Set(Object.values(pages).flatMap((p) => p.links || []));
if (process.argv.includes("--legacy"))
  for (const item of Object.values(
    JSON.parse(readFileSync("docs/capture/legacy-video.json")),
  ))
    for (const url of item.links || []) links.add(url);
const allowed = new Set(
  "secure.lni.wa.gov vollark.no jamesturrell.com www.instagram.com www.demilked.com news.harvard.edu www.youtube.com www.researchgate.net www.penguinrandomhouse.com www.yalejreg.com itif.org www.purduegloballawschool.edu en.wikipedia.org www.cambridge.org www.agc.org app.leg.wa.gov www.blurb.com www.amazon.com vimeo.com".split(
    " ",
  ),
);
const report = {};
for (const link of links) {
  if (!link.startsWith("https://") || !allowed.has(new URL(link).hostname))
    continue;
  try {
    const r = await fetch(link, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    report[link] = r.status;
  } catch {
    report[link] = "unconfirmed";
  }
}
writeFileSync(
  "docs/capture/outbound.json",
  JSON.stringify(report, null, 2) + "\n",
);
