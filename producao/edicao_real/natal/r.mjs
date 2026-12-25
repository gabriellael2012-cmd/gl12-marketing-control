// node r.mjs <pasta> <F0> <feliz> q 0.5,1 pasta | v A B saida.mp4   (tempos/quadros contados a partir de F0)
import{createRequire}from'module';import fs from'fs';import{spawn}from'child_process';const{chromium}=createRequire('/')('playwright');
const[,,K,F0,FE,modo,A,B,O]=process.argv,Z=Math.round(F0*60);const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1920}});pg.on('pageerror',e=>console.log('ERRO',e.message));await pg.goto(`http://localhost:8486/natal.html?v=${K}&f0=${F0}&feliz=${FE}`);await pg.evaluate(()=>pronto);
if(modo=='q'){let i=0;for(const t of A.split(','))fs.writeFileSync(`${B}/${String(i++).padStart(2,'0')}.jpg`,Buffer.from(await pg.evaluate(n=>jpg(n),Z+Math.round(t*60)),'base64'))}
else{const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','60','-i','-','-c:v','libx264','-preset','veryfast','-threads','2','-crf','13','-pix_fmt','yuv420p',O],{stdio:['pipe','inherit','inherit']});for(let n=+A;n<+B;n++){const d=Buffer.from(await pg.evaluate(n=>jpg(n),Z+n),'base64');if(!f.stdin.write(d))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r))}
await b.close();
