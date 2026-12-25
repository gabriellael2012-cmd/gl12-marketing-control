// node natal_stills.mjs <Id> <json> <saida> [tempos] -> quadros de teste
import {bundle} from '@remotion/bundler';import {openBrowser,renderStill,selectComposition} from '@remotion/renderer';import fs from 'fs';
const root=new URL('.',import.meta.url).pathname;const [ids,out,ts]=process.argv.slice(2);const browserExecutable=process.env.CH;fs.mkdirSync(out,{recursive:true});
const serveUrl=await bundle({entryPoint:root+'src/index.ts',publicDir:root+'public'});
await Promise.all(ids.split(',').map(async id=>{const tl=JSON.parse(fs.readFileSync(root+`src/${id.toLowerCase()}.json`));const b=await openBrowser('chrome',{browserExecutable});const composition=await selectComposition({serveUrl,id,puppeteerInstance:b});
 const times=ts?ts.split(',').map(Number):tl.lines.flatMap(l=>[l.start+l.dur*.45,l.start+l.dur*.92]);let i=0;for(const s of times)await renderStill({composition,serveUrl,puppeteerInstance:b,output:`${out}/${id}_${String(i++).padStart(2,'0')}.jpg`,frame:Math.min(composition.durationInFrames-1,Math.round(s*60)),imageFormat:'jpeg',jpegQuality:80,scale:.32,overwrite:true});console.log(id,i);await b.close({silent:true})}));process.exit(0)
