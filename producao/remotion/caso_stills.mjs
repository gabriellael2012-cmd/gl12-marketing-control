// CH=<chrome> node caso_stills.mjs <Id> <saida> <t1,t2,...|auto> [escala] -> quadros de conferência + folha de contato (ffmpeg)
import {bundle} from '@remotion/bundler';import {openBrowser,renderStill,selectComposition} from '@remotion/renderer';import fs from 'fs';
const root=new URL('.',import.meta.url).pathname;const [ids,out,ts,esc]=process.argv.slice(2);const browserExecutable=process.env.CH;fs.mkdirSync(out,{recursive:true});
const serveUrl=await bundle({entryPoint:root+'src/index.ts',publicDir:root+'public'});
for(const id of ids.split(',')){const times=ts!=='auto'?ts.split(',').map(Number):JSON.parse(fs.readFileSync(root+`src/${id.toLowerCase()}.json`)).lines.flatMap(l=>[l.start+l.dur*.4,l.start+l.dur*.9]);const fila=times.map((s,i)=>[i,s]);
await Promise.all([0,1,2].map(async()=>{const b=await openBrowser('chrome',{browserExecutable});const composition=await selectComposition({serveUrl,id,puppeteerInstance:b});let q;while((q=fila.shift()))await renderStill({composition,serveUrl,puppeteerInstance:b,output:`${out}/${id}_${String(q[0]).padStart(3,'0')}.jpg`,frame:Math.min(composition.durationInFrames-1,Math.round(q[1]*60)),imageFormat:'jpeg',jpegQuality:82,scale:Number(esc||.34),overwrite:true});await b.close({silent:true})}));console.log(id,times.length)}
process.exit(0)
