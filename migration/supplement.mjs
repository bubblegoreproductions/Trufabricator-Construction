// Inspect legacy video providers on short posts with no accessible embed link.
import {readFileSync,writeFileSync} from 'node:fs';
import {load} from 'cheerio';
import {setTimeout as sleep} from 'node:timers/promises';
const read=name=>JSON.parse(readFileSync('docs/capture/'+name+'.json'));
const trees=read('structure'),pages=read('pages'),out={};
for(const path of Object.keys(trees)){
 if(!/^\/links\/\d+\//.test(path)||JSON.stringify(trees[path]).length>=4000||pages[path].embeds.length)continue;
 try{
 const res=await fetch('https://www.trufabricator.com'+path,{redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!res.ok){out[path]={status:res.status};continue}
 const $=load(await res.text());
 const article=$('article').first(),providers=new Set(),links=new Set();
 const targets=article.find('iframe, [data-html], [data-url], [data-provider-name], [data-video-url], object, embed');
 const search=raw=>{
  const decoded=raw.replaceAll('&amp;','&').replaceAll('\\/','/');
  for(const [text] of decoded.matchAll(/https?:\/\/[^"'<>\s\\]+/gi)){
   try{
    const u=new URL(text),host=u.hostname.replace(/^(www|m|player|web)\./,'');
    providers.add(host);
    if(host==='facebook.com'){
     const nested=u.searchParams.get('href');
     if(nested&&nested.startsWith('https://www.facebook.com/')){const n=new URL(nested);if(n.pathname.includes('/videos/')||n.pathname.includes('/reel/'))links.add(n.origin+n.pathname)}
     if(/^\/(?:[\w.-]+\/videos\/|reel\/|watch\/)[\w/-]+/.test(u.pathname))links.add('https://www.facebook.com'+u.pathname);
    }
    if(host==='instagram.com'&&/^\/(p|reel|tv)\/[\w-]+/.test(u.pathname))links.add('https://www.instagram.com/'+u.pathname.split('/').slice(1,3).join('/')+'/');
    const youtube=text.match(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/);
    if(youtube)links.add('https://www.youtube.com/watch?v='+youtube[1]);
    if((host==='vimeo.com')&&/^\/(video\/)?\d+/.test(u.pathname))links.add('https://vimeo.com/'+u.pathname.match(/\d+/)[0]);
   }catch{}
  }
 };
 const raw=article.html()||'';
 search(raw);targets.each((_,node)=>Object.values(node.attribs).forEach(value=>{search(value);try{search(decodeURIComponent(value))}catch{}}));
 out[path]={status:res.status,providers:[...providers],links:[...links],elements:targets.length};
 }catch{out[path]={status:'unconfirmed'}}
 await sleep(300);
}
writeFileSync('docs/capture/legacy-video.json',JSON.stringify(out,null,2)+'\n');
