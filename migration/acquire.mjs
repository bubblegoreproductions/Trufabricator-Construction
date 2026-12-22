import { readFileSync } from "node:fs";
const images = JSON.parse(readFileSync("docs/IMAGE-MANIFEST.json"));
for (const url of ["https://www.trufabricator.com/","https://www.trufabricator.com/robots.txt","https://www.trufabricator.com/sitemap.xml",images[1].source,"https://trufabricator-website.netlify.app/"]) {
  const res = await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(30000)});
  const bytes = Buffer.from(await res.arrayBuffer());
  const html = bytes.toString();
  const revision = html.match(/name="build-revision" content="([a-f0-9]{40})"/)?.[1];
  const info = {host:new URL(url).hostname, status:res.status, bytes:bytes.length, images:html.match(/<img /g)?.length, galleries:html.match(/sqs-gallery-block/g)?.length, layout:html.match(/sqs-layout/g)?.length, grid:html.match(/gallery-grid/g)?.length, robots:res.headers.get("x-robots-tag")==="noindex", meta:html.includes('name="robots" content="noindex"'),revision};
  console.log("::notice::"+JSON.stringify(info));
}
