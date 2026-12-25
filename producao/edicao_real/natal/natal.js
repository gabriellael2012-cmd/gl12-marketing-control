// Final da SurgiLar (o mesmo dos vídeos da ProDiet) em cima dos vídeos de Natal, com "Feliz Natal" escrito em dourado.
const Q=new URLSearchParams(location.search),FF=+Q.get('f0'),FT=+Q.get('feliz'),K=Q.get('v');var VID={F0:FF,pasta:'v1',LEG:[]};
const QUA={};const qf=n=>QUA[n]??=new Promise((r,e)=>{const i=new Image;i.onload=()=>r(i);i.onerror=e;i.src=`${K}/${String(n).padStart(3,'0')}.jpg`});
window.depois=()=>{real=async(k,t)=>{const n=Math.max(1,Math.min(56,Math.round((t-FF)*60)+1));k.drawImage(await qf(n),0,0,1080,1920)};
 const F_=final_;final_=(k,t)=>{const l=t<1.2?t:1.2+(t-1.2)*1.35;F_(k,l);const a=FT;if(t<a)return;
  escrita(k,'Feliz Natal',548,352,'196px Vib','#B9801F',t,a,.85,{rot:-.035});
  const st=(x,y,r,d)=>{const u=p(t,a+d,.4);if(u<=0)return;const e=back(u,1.6)*(1+.10*Math.sin(t*3+x));k.save();k.translate(x,y);k.rotate(.3*Math.sin(t*.8+y));k.scale(e,e);k.fillStyle=OUROL;k.globalAlpha=cl(u*3);k.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,R=i%2?r*.26:r;k.lineTo(Math.cos(q)*R,Math.sin(q)*R)}k.fill();k.restore()};
  st(196,236,30,.35);st(884,196,38,.6);st(905,392,20,.8);st(168,384,18,.7)}};
