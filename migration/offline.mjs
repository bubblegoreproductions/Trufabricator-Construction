// Single-file, local review of the tested build. Use the smaller web variants.
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { load } from "cheerio";
import { media, trees, canonical } from "../v2/render.mjs";
const read = (path) => readFileSync("dist/" + path, "utf8");
const assets = readdirSync("dist/_astro");
const css = read("_astro/" + assets.find((x) => x.endsWith(".css"))).replace(
  /url\((["']?)(\/_astro\/[^)"']+\.woff2)\1\)/g,
  (_, q, path) =>
    "url(data:font/woff2;base64," + readFileSync("dist" + path, "base64") + ")",
);
const html = {},
  images = {};
for (const [key, value] of Object.entries(media)) {
  if (value.rights !== "portfolio-approved")
    throw Error("Check publication rights");
  images[key] = readFileSync("dist" + value.variants[0].file, "base64");
}
if (!Object.keys(images).length)
  throw Error("Build approved images before offline review");
for (const source in trees) {
  const path = canonical(source).replace(/\/$/, "") + "/";
  const $ = load(read(path + "index.html"));
  $("script,link[rel=stylesheet]").remove();
  $("img[data-image-id]")
    .removeAttr("srcset")
    .removeAttr("src")
    .removeAttr("sizes");
  $('a[href^="/"]').each((_, el) =>
    $(el).attr("href", "#" + $(el).attr("href")),
  );
  $('a[href^="https:"],a[href^="http:"]')
    .attr("target", "_blank")
    .attr("rel", "noopener noreferrer");
  html[path] = {
    title: $("title").text(),
    body: $("body").html(),
    cls: $("body").attr("class") || "",
  };
}
mkdirSync(".migration/review", { recursive: true });
const js = readFileSync("v2/controls.js", "utf8");
const text = gzipSync(JSON.stringify(html)).toString("base64");
writeFileSync(
  ".migration/review/Trufabricator-V2.html",
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Trufabricator · Local review</title>
<!-- ${readFileSync("v2/static/Jost-LICENSE.txt", "utf8").replaceAll("--", "—")} -->
<style>${css}</style></head><body>
<p>Opening the offline V2 review… Use a current browser with JavaScript enabled.</p>
<script>
(async()=>{
const images=${JSON.stringify(images)};
const packed=Uint8Array.from(atob("${text}"),ch=>ch.charCodeAt(0));
const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
const html=await new Response(stream).json();
function render(){
 const path=location.hash.slice(1).split('#')[0]||'/';
 const data=html[path]||html['/'];
 document.title=data.title;
 const body=document.createElement('body');
 body.className=data.cls;body.innerHTML=data.body;
 for(const pic of body.querySelectorAll('[data-image-id]'))if(pic.tagName==='IMG')pic.src='data:image/webp;base64,'+images[pic.dataset.imageId];
 document.body.replaceWith(body);
 window.scrollTo(0,0);
 ${js}
}
addEventListener('hashchange',render);
render();
})();
</script></body></html>`,
);
