const W=1080,H=1920,c=document.getElementById('c'),g=c.getContext('2d',{willReadFrequently:true}),mk=(w=W,h=H)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return k.getContext('2d')};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),p=(t,a,d)=>cl((t-a)/d),lerp=(a,b,u)=>a+(b-a)*u;
const out=x=>1-(1-x)**4,exo=x=>x>=1?1:1-2**(-11*x),io=x=>x<.5?8*x**4:1-(-2*x+2)**4/2,back=(x,s=1.5)=>1+(s+1)*(x-1)**3+s*(x-1)**2;
const CAFE='#2A2220',OURO='#C9942B',OUROL='#F6C65B',CREME='#F6F0E4';
const F0=VID.F0,DUR=F0+6.75,PASTA=VID.pasta;
let D,LT=[],IMG={};const img=s=>new Promise((r,e)=>{const i=new Image;i.onload=()=>r(i);i.onerror=e;i.src=s});
async function carrega(){D=await(await fetch(PASTA+'/dados.json')).json();for(let i=1;i<=10;i++)LT.push(await img(`logo/l${i}.png`));
 LB=LT.map((im,i)=>{const k=mk(im.width,im.height);k.drawImage(im,0,0);k.globalCompositeOperation='source-in';k.fillStyle=i<5?'#fff':OUROL;k.fillRect(0,0,9999,9999);return k.canvas});
 for(const f of['600 40px Out','500 40px Out','700 40px Out','italic 800 40px Pla','900 40px Pla','italic 500 40px Pla','40px Vib','40px DMS'])await document.fonts.load(f,'aãçé');}
let LB;
// ---- texto preso no cenário
function presa(f0,f){ // leva o ponto do quadro f0 para o quadro f (coordenadas 1080)
 let M=new DOMMatrix();for(let i=f0;i<f;i++){const a=D.track[i-1];M=new DOMMatrix([a[0][0],a[1][0],a[0][1],a[1][1],a[0][2]*1.5,a[1][2]*1.5]).multiply(M)}
 for(let i=f0-1;i>=f;i--){const a=D.track[i-1];M=new DOMMatrix([a[0][0],a[1][0],a[0][1],a[1][1],a[0][2]*1.5,a[1][2]*1.5]).inverse().multiply(M)}return M}
function letras(k,s,x,y,font,cor,t,t0,o={}){ // cada letra sobe com desfoque e assenta
 k.save();k.font=font;k.textBaseline='alphabetic';k.textAlign='left';k.fillStyle=cor;const tw=k.measureText(s).width;x-=tw/2;const st=o.st??.035,d=o.d??.42;
 if(o.sh){k.shadowColor=o.sh;k.shadowBlur=o.sb??26;k.shadowOffsetY=o.sy??6}
 [...s].forEach((ch,i)=>{const u=p(t,t0+i*st,d);if(u<=0)return;const e=back(u,1.2),q=o.sai?p(t,o.sai+i*.012,.22):0;const x0=x+k.measureText(s.slice(0,i)).width,w=k.measureText(ch).width;
  k.save();k.globalAlpha=cl(u*3)*(1-q);const bl=(1-out(u))*14+q*10;if(bl>.4)k.filter=`blur(${bl}px)`;k.translate(x0+w/2,y+(1-e)*(o.sobe??70)-q*30);k.rotate((1-e)*(o.rot??.12));k.scale(lerp(.8,1,e),lerp(.8,1,e));k.fillText(ch,-w/2,0);k.restore()});k.restore()}
function escrita(k,s,x,y,font,cor,t,t0,d,o={}){ // letra cursiva se escrevendo da esquerda para a direita
 const u=p(t,t0,d);if(u<=0)return;k.save();k.font=font;k.textAlign='left';const w=k.measureText(s).width,sz=parseFloat(font.match(/(\d+)px/)[1]);const L=mk(Math.ceil(w+sz*1.4),Math.ceil(sz*2.2));L.font=font;L.fillStyle=cor;L.fillText(s,sz*.6,sz*1.4);
 L.globalCompositeOperation='destination-in';const X=lerp(-sz*.5,w+sz*1.5,1-(1-u)**1.7);const gr=L.createLinearGradient(X-sz*.5,0,X,sz*.12);gr.addColorStop(0,'#000');gr.addColorStop(1,'#0000');L.fillStyle=gr;L.fillRect(0,0,9999,9999);
 const q=o.sai?p(t,o.sai,.22):0;k.globalAlpha=1-q;if(o.sh){k.shadowColor=o.sh;k.shadowBlur=o.sb??22;k.shadowOffsetY=5}k.translate(x,y);k.rotate(o.rot??0);k.drawImage(L.canvas,-w/2-sz*.6,-sz*1.4-q*20);k.restore()}
// ---- legendas: [início, texto, quem, estilo]
const LEG=VID.LEG;
const CX=515,CY=1432,SH='rgba(12,8,6,.62)';
function pal(k,s,x,y,t,t0,font,cor,al='left'){const u=p(t,t0,.2);if(u<=0)return;const e=back(cl(u),1.6);k.save();k.font=font;k.fillStyle=cor;k.textAlign=al;k.globalAlpha=cl(u*2.4);if(u<.7)k.filter=`blur(${(1-u)*6}px)`;k.shadowColor=SH;k.shadowBlur=20;k.shadowOffsetY=4;k.translate(x,y+(1-e)*26);k.fillText(s,0,0);k.shadowBlur=5;k.shadowOffsetY=2;k.fillText(s,0,0);k.restore()}
function marca(k,x,y,s,t,t0){let x0=D.pos[1][0];for(let i=0;i<8;i++){const u=p(t,t0+i*.028,.24);if(u<=0)continue;const[a,b,w,h]=D.pos[i+1],e=back(u,1.4);k.save();k.shadowColor=SH;k.shadowBlur=18;k.shadowOffsetY=4;k.globalAlpha=cl(u*2.5);k.drawImage(LB[i],x+(a-x0)*s,y+(b-150)*s+(1-e)*26,w*s,h*s);k.restore()}}
function legenda(k,t){let i=-1;LEG.forEach((l,j)=>{if(t>=l[0])i=j});if(i<0||!LEG[i][1])return;const[t0,tx,q,es,t1,l3]=LEG[i],fim=LEG[i+1]?LEG[i+1][0]:t0+1;const cor=q?OUROL:'#fff';k.save();
 const sai=p(t,fim-.07,.07);k.globalAlpha=1-sai*.0;
 const F='600 72px Out';
 if(es=='bold'){letras(k,tx,CX,CY+24,'italic 800 128px Pla',cor,t,t0,{st:.022,d:.28,sh:SH,sobe:46})}
 else if(es=='vib'){escrita(k,tx,CX,CY+30,'172px Vib',cor,t,t0,.46,{sh:SH,rot:-.045});const u=out(p(t,t0+.34,.4));k.strokeStyle='#fff';k.lineWidth=5;k.lineCap='round';k.shadowColor=SH;k.shadowBlur=10;if(u>0){k.beginPath();k.moveTo(CX-230,CY+92);k.quadraticCurveTo(CX-230+230*u,CY+72,CX-230+470*u,CY+78-10*u);k.stroke()}}
 else if(es=='ser1')letras(k,tx,CX,CY+16,'italic 800 104px Pla',cor,t,t0,{st:.014,d:.26,sh:SH,sobe:36});
 else if(es=='ser'){const[a,b]=tx.split(' ').map(z=>z.split('|'));letras(k,a[0],CX,CY-34,'italic 800 100px Pla','#fff',t,+a[1],{st:.02,d:.28,sh:SH,sobe:36});letras(k,b[0],CX,CY+56,'italic 800 100px Pla',OUROL,t,+b[1],{st:.02,d:.28,sh:SH,sobe:36})}
 else if(es=='costura'){ // pontos de costura correndo em volta da palavra
  letras(k,tx,CX,CY+18,'italic 800 112px Pla','#fff',t,t0,{st:.018,d:.28,sh:SH,sobe:36});k.save();k.font='italic 800 112px Pla';const w=k.measureText(tx).width/2+16,u=1-(1-p(t,t0+.12,.95))**2;k.strokeStyle=OUROL;k.lineWidth=6;k.lineCap='round';k.setLineDash([24,17]);k.shadowColor=SH;k.shadowBlur=9;for(const y of[CY+66,CY+84]){k.beginPath();k.moveTo(CX-w,y);k.lineTo(CX-w+2*w*u,y);k.stroke()}k.restore()}
 else if(es=='duas'){const[a,b]=tx.split('/').map(z=>z.split('|'));letras(k,a[0],CX,CY-30,'italic 800 '+(l3||92)+'px Pla','#fff',t,+a[1],{st:.014,d:.26,sh:SH,sobe:34});escrita(k,b[0],CX+10,CY+88,'150px Vib',OUROL,t,+b[1],.42,{sh:SH,rot:-.045})}
 else if(es=='seta'){const[a,b]=tx.split('/').map(z=>z.split('|'));pal(k,a[0],CX,CY-26,t,+a[1],F,'#fff','center');letras(k,b[0],CX,CY+66,'italic 800 104px Pla',OUROL,t,+b[1],{st:.018,d:.28,sh:SH,sobe:36});const u=p(t,+b[1]+.25,.3);if(u>0){k.save();k.globalAlpha=u;k.translate(CX,CY+128+Math.abs(Math.sin((t-b[1])*6.5))*20);k.strokeStyle='#fff';k.lineWidth=10;k.lineCap='round';k.lineJoin='round';k.shadowColor=SH;k.shadowBlur=12;k.beginPath();k.moveTo(-34,-12);k.lineTo(0,20);k.lineTo(34,-12);k.stroke();k.restore()}}
 else{k.font=F;const ps=tx.match(/[^|]+\|[\d.]+/g).map(z=>{const[a,b]=z.trim().split('|');return[a,+b]});const sp=17;let w=ps.reduce((s,z)=>s+k.measureText(z[0]).width+sp,-sp),ex=0;
  if(es=='logo'){ex=470;w+=ex+22}if(es=='pin'){}if(es=='gost'){}
  let x=CX-w/2,y=es=='pin'?CY-52:es=='gost'?CY+40:CY+20;for(const z of ps){pal(k,z[0],x,y,t,z[1],F,cor);x+=k.measureText(z[0]).width+sp}
  if(es=='logo')marca(k,x+5,y+1,.8,t,t1);
  if(es=='gost')escrita(k,'gostou',CX+10,CY+170,'190px Vib',OUROL,t,t1,.4,{sh:SH,rot:-.05});
  if(es=='pin'){const u=p(t,t1,.34),e=back(u,1.8);if(u>0){k.save();k.font='700 84px Out';const w=k.measureText(l3).width;k.restore();pal(k,l3,CX-w/2+34,CY+56,t,t1+.03,'700 84px Out','#fff');k.save();k.translate(CX-w/2-26,CY+58-(1-e)*150);k.globalAlpha=cl(u*3);const s=1+.12*Math.sin(Math.PI*p(t,t1+.2,.16));k.scale(s,2-s);k.shadowColor=SH;k.shadowBlur=16;k.shadowOffsetY=4;k.fillStyle=OUROL;k.beginPath();k.moveTo(0,4);k.bezierCurveTo(-10,-14,-33,-32,-33,-54);k.arc(0,-54,33,Math.PI,0);k.bezierCurveTo(33,-32,10,-14,0,4);k.fill();k.shadowColor='transparent';k.fillStyle=CAFE;k.beginPath();k.arc(0,-54,12,0,7);k.fill();k.restore()}}}
 k.restore()}
const zoom=t=>VID.zoom(t);
async function pega(f){if(IMG.f===f)return;const n=String(f).padStart(4,'0');const[a,b]=await Promise.all([img(`${PASTA}/c/${n}.jpg`),img(`${PASTA}/m/${n}.png`)]);IMG={f,a};const k=mk(720,1280);k.drawImage(b,0,0);const d=k.getImageData(0,0,720,1280),q=d.data;for(let i=0;i<q.length;i+=4){q[i+3]=cl((q[i]-18)*1.18,0,255)}k.putImageData(d,0,0);const r=mk();r.imageSmoothingQuality='high';r.drawImage(k.canvas,0,0,W,H);r.globalCompositeOperation='source-in';r.drawImage(a,0,0,W,H);IMG.r=r.canvas}

async function cena(k,t){const f=cl(Math.floor(t*30+1e-4)+1,1,D.n);await pega(f);const[s,zx,zy]=zoom(t);k.save();k.translate(zx,zy);k.scale(s,s);k.translate(-zx,-zy);k.drawImage(IMG.a,0,0,W,H);
 const cola=(t0,fn)=>{k.save();const m=presa(Math.floor(t0*30)+1,f);k.transform(m.a,m.b,m.c,m.d,m.e,m.f);fn();k.restore()};
 VID.atras(k,t,cola);k.drawImage(IMG.r,0,0,W,H);if(VID.frente)VID.frente(k,t,cola);k.restore()}
const tb=mk();
async function real(k,t){ // troca de cena: chicote curto, com desfoque de movimento
 let c=null,ci=0;D.seg.slice(1).forEach((s,i)=>{const T=(s[0]-1)/30;if(Math.abs(t-T)<.17){c=T;ci=i}});
 if(c===null)await cena(k,t);
 else{const u=(t-c)/.17,dep=u>=0,q=dep?(1-u)**3:(1+u)**3,dir=[[-1,0],[0,-1],[1,0],[0,1]][ci%4],A=q*.62*(dep?-1:1);await cena(tb,dep?Math.max(t,c+.001):t);
  const n=14,bl=.20*q;for(let i=0;i<n;i++){const o=A+(i/(n-1)-.5)*bl;k.globalAlpha=1/(i+1);const x=dir[0]*o*W,y=dir[1]*o*H;for(const e of[-1,0,1]){const X=x+e*W*Math.abs(dir[0]),Y=y+e*H*Math.abs(dir[1]);if(e&&!(Math.abs(X)<W&&Math.abs(Y)<H))continue;k.save();k.translate(dir[0]?X+(e?W:0):0,dir[1]?Y+(e?H:0):0);if(e)k.scale(dir[0]?-1:1,dir[1]?-1:1);k.drawImage(tb.canvas,0,0);k.restore()}}k.globalAlpha=1}
 const v=k.createLinearGradient(0,1120,0,1920);v.addColorStop(0,'rgba(10,8,6,0)');v.addColorStop(.45,'rgba(10,8,6,.20)');v.addColorStop(1,'rgba(10,8,6,.42)');k.fillStyle=v;k.fillRect(0,1120,W,800);
 legenda(k,t)}
// ================= FINAL =================
const lin=(pts,u)=>{ // ponto numa curva suave
};
function curva(k,pts,u,w){const n=80,P=[];const L=pts.length-1;for(let i=0;i<=n;i++){const q=i/n*L,j=Math.min(L-1,Math.floor(q)),f=q-j,a=pts[Math.max(0,j-1)],b=pts[j],c=pts[j+1],d=pts[Math.min(L,j+2)];P.push([0,1].map(z=>.5*(2*b[z]+(c[z]-a[z])*f+(2*a[z]-5*b[z]+4*c[z]-d[z])*f*f+(3*b[z]-a[z]-3*c[z]+d[z])*f**3)))}
 const m=Math.max(1,u*n);k.lineCap='butt';k.lineJoin='round';k.lineWidth=w;k.beginPath();k.moveTo(...P[0]);for(let i=1;i<=Math.floor(m);i++)k.lineTo(...P[i]);if(m<n){const i=Math.floor(m),f=m-i;k.lineTo(lerp(P[i][0],P[i+1][0],f),lerp(P[i][1],P[i+1][1],f))}k.stroke()}
const oS=mk(1400,1900);
function simbolo(k,u,luz){ // u: {ouro,meio,roxo} 0..1 ; coordenadas 608x848 ×2 de nitidez
 for(const n of['meio','ouro','roxo']){if(u[n]<=0)continue;oS.save();oS.setTransform(1,0,0,1,0,0);oS.clearRect(0,0,1400,1900);oS.scale(2,2);oS.translate(30,30);for(const[a,d]of FITA[n].f){oS.fillStyle=a;oS.fill(new Path2D(d))}
  if(luz>0&&luz<1){oS.globalCompositeOperation='source-atop';const x=lerp(-250,950,luz),q=oS.createLinearGradient(x-90,0,x+90,60);q.addColorStop(0,'#fff0');q.addColorStop(.5,'#ffffffb0');q.addColorStop(1,'#fff0');oS.fillStyle=q;oS.fillRect(-50,-50,800,1000);oS.globalCompositeOperation='source-over'}
  if(u[n]<1){oS.globalCompositeOperation='destination-in';oS.strokeStyle='#000';curva(oS,FITA[n].c,u[n],FITA[n].w)}oS.restore();k.drawImage(oS.canvas,-30,-30,700,950)}}
const frente=(y,u)=>{ // borda curva da fita que varre a tela
 const v=y/H;return lerp(-520,W+620,u)+Math.sin(v*Math.PI*1.15+.5)*260-(v-.5)*420};
function faixa(k,u,cor){if(u<=0)return;k.fillStyle=cor;k.beginPath();k.moveTo(-900,-10);for(let y=-10;y<=H+60;y+=30)k.lineTo(frente(y,u),y);k.lineTo(-900,H+60);k.closePath();k.fill()}
function fundo(k,t){k.fillStyle=CREME;k.fillRect(0,0,W,H);let r=k.createRadialGradient(540,820,80,540,900,1250);r.addColorStop(0,'#FFFDF8');r.addColorStop(.55,'#F6F0E4');r.addColorStop(1,'#E6D9C2');k.fillStyle=r;k.fillRect(0,0,W,H);
 // luz de janela, bem de leve, andando devagar
 k.save();k.globalAlpha=.30;k.filter='blur(38px)';k.fillStyle='#fff';k.translate(540+t*16,960);k.rotate(.42);for(const[x,w]of[[-620,150],[-420,210],[330,170],[560,110]])k.fillRect(x,-1500,w,3000);k.restore()}
const LS=.98,LX=522-LS*(6+LEGW())/2,LOGOY=800;function LEGW(){return 762}
function final_(k,t){ // t local
 const w=[0,.055,.11,.18].map(d=>{const u=p(t,d,.62);return u<.5?2*u*u:1-2*(1-u)**2});
 faixa(k,w[0],'#998386');faixa(k,w[1],'#CC9931');faixa(k,w[2],'#F8CC71');
 if(w[3]>0){k.save();if(w[3]<1){k.beginPath();k.moveTo(-900,-10);for(let y=-10;y<=H+60;y+=30)k.lineTo(frente(y,w[3]),y);k.lineTo(-900,H+60);k.closePath();k.clip()}fundo(k,t);k.restore()}
 if(t<.4)return;
 k.save();k.translate(540,1000);k.scale(1.1,1.1);k.translate(-540,-1000);
 const S=io(p(t,1.28,.62)); // símbolo grande -> lugar dele no logo
 const sobe=io(p(t,3.05,.6))*-150,resp=1+.012*p(t,2,5);
 k.save();k.translate(540,LOGOY);k.scale(resp,resp);k.translate(-540,-LOGOY+sobe);
 const u={ouro:1-(1-p(t,.44,.36))**2,meio:p(t,.80,.13),roxo:1-(1-p(t,.90,.42))**2};
 const gE=1.10,gx=540-304*gE,gy=LOGOY-424*gE,pE=LS/4,px=LX+0*LS,py=LOGOY-106*LS; // 608 un = 152 px do logo
 const e=lerp(gE,pE,S),x=lerp(gx,px,S),y=lerp(gy,py,S);const as=back(p(t,.46,1.0),1.1);
 k.save();k.translate(x+304*e,y+424*e);const z=lerp(1.22,1,as);k.rotate(lerp(-.16,0,as)+Math.sin(S*Math.PI)*-.10);k.scale(e*z,e*z);k.translate(-304,-424);
 k.shadowColor='rgba(80,55,20,.22)';k.shadowBlur=lerp(46,10,S);k.shadowOffsetY=lerp(30,5,S);simbolo(k,u,p(t,2.25,.6));k.restore();
 // letras saem de trás do símbolo, uma por uma
 for(let i=0;i<8;i++){const[a,b,ww,h]=D.pos[i+1],t0=1.56+i*.068,q=p(t,t0,.5);if(q<=0)continue;const E=back(q,1.25),fx=LX+(a-6)*LS,fy=LOGOY+(b-107)*LS;k.save();
  k.beginPath();k.rect(LX+118*LS,LOGOY-150,900,150+ (155-107)*LS+3);k.clip();k.globalAlpha=cl(q*4);k.translate(fx+ww*LS/2-(1-E)*60,fy+h*LS+(1-E)*(h+30));k.rotate((1-E)*.28);k.scale(lerp(.86,1,E),lerp(.86,1,E));k.drawImage(LT[i],-ww*LS/2,-h*LS,ww*LS,h*LS);
  k.restore()}
 const rg=p(t,2.3,.4);if(rg>0){k.save();k.globalAlpha=rg;for(const i of[9,10]){const[a,b,ww,h]=D.pos[i];k.drawImage(LT[i-1],LX+(a-6)*LS,LOGOY+(b-107)*LS,ww*LS,h*LS)}k.restore()}
 const luz=p(t,2.35,.7);if(luz>0&&luz<1){const o=mk(900,140);o.save();o.translate(-LX-120,0);for(let i=0;i<8;i++){const[a,b,ww,h]=D.pos[i+1];o.drawImage(LT[i],LX+(a-6)*LS,(b-60)*LS+10,ww*LS,h*LS)}o.restore();o.globalCompositeOperation='source-in';const X=lerp(-350,1000,luz),q=o.createLinearGradient(X-70,0,X+70,40);q.addColorStop(0,'#fff0');q.addColorStop(.5,'#ffffffcc');q.addColorStop(1,'#fff0');o.fillStyle=q;o.fillRect(0,0,900,140);k.drawImage(o.canvas,LX+120,LOGOY+(60-107)*LS-10)}
 // MÓVEIS
 const m='MÓVEIS',my=LOGOY+196;k.font='500 74px Out';const sp=34,ws=[...m].map(q=>k.measureText(q).width),tw=ws.reduce((a,b)=>a+b+sp,-sp);let X=540-tw/2;
 [...m].forEach((ch,i)=>{const q=p(t,2.10+i*.06,.46);if(q>0){const E=out(q);k.save();k.globalAlpha=cl(q*2.2);if(q<.6)k.filter=`blur(${(.6-q)*12}px)`;k.fillStyle='#463F43';k.translate(X+(1-E)*46,my);k.fillText(ch,0,0);k.restore()}X+=ws[i]+sp});
 const li=exo(p(t,2.35,.7));if(li>0){k.fillStyle=OURO;const a=540-tw/2-42,b=540+tw/2+42,L=(b-LX>0?(a-LX):0);k.fillRect(a-L*li,my-29,L*li,3.5);k.fillRect(b,my-29,L*li,3.5)}
 const al=p(t,2.62,.5);if(al>0){k.save();k.globalAlpha=al;k.font='italic 500 46px Pla';k.textAlign='center';k.fillStyle='#8A6A2C';k.fillText('de alto padrão',540,my+78+(1-out(al))*18);k.restore()}
 k.restore();
 // busca + seguir
 const b=back(p(t,3.3,.5),1.2),by=1115;if(b>0){const Wd=lerp(130,800,out(p(t,3.36,.5))),clk=p(t,4.62,.26),seg=t>=4.72;k.save();k.translate(540,by);k.scale(Math.max(0,b),Math.max(0,b));k.globalAlpha=p(t,3.3,.15);k.shadowColor='rgba(80,55,20,.20)';k.shadowBlur=40;k.shadowOffsetY=16;k.fillStyle='#fff';k.beginPath();k.roundRect(-Wd/2,-62,Wd,124,62);k.fill();k.shadowColor='transparent';
  k.beginPath();k.roundRect(-Wd/2,-62,Wd,124,62);k.clip();const lx=-Wd/2+62;k.strokeStyle='#8A7F78';k.lineWidth=6;k.lineCap='round';k.beginPath();k.arc(lx-4,-4,17,0,7);k.moveTo(lx+9,9);k.lineTo(lx+21,21);k.stroke();
  const s='@surgilar',n=Math.floor(p(t,3.72,.62)*s.length+.001);k.font='500 52px Out';k.textAlign='left';k.fillStyle='#2F2826';k.fillText(s.slice(0,n),lx+48,17);if(t<4.6&&Math.floor(t*3.2)%2==0){k.fillStyle=OURO;k.fillRect(lx+52+k.measureText(s.slice(0,n)).width,-26,4,52)}
  const bw=252,bs=1-.08*Math.sin(Math.PI*clk);k.translate(Wd/2-bw/2-14,0);k.scale(bs,bs);k.fillStyle=seg?'#EDE3D0':OURO;k.beginPath();k.roundRect(-bw/2,-48,bw,96,48);k.fill();k.fillStyle=seg?'#6A5631':'#fff';k.font='600 42px Out';k.textAlign='center';k.fillText(seg?'Seguindo':'Seguir',0,15);k.restore();
  const o=p(t,4.72,.5);if(o>0&&o<1){k.save();k.strokeStyle=OURO;k.globalAlpha=(1-o)*.7;k.lineWidth=5*(1-o)+1;k.beginPath();const q=out(o)*46;k.roundRect(540+400-14-252-q,by-48-q,252+2*q,96+2*q,48+q);k.stroke();k.restore()}
  // dedo/cursor
  const cu=out(p(t,4.22,.42)),cs=p(t,4.95,.25);if(cu>0&&cs<1){k.save();k.globalAlpha=cu*(1-cs)*.9;const r=30*(1-.22*Math.sin(Math.PI*clk));k.fillStyle='rgba(42,34,32,.28)';k.strokeStyle='rgba(42,34,32,.55)';k.lineWidth=3;k.beginPath();k.arc(lerp(980,806,cu),lerp(1330,by+12,cu),r,0,7);k.fill();k.stroke();k.restore()}}
 // chame no direct
 const c0=5.02;if(t>c0){const u=p(t,c0,.4);k.save();k.globalAlpha=u;k.font='500 50px Out';k.textAlign='center';k.fillStyle='#5E5350';k.fillText('Chame no',540,1282+(1-out(u))*24);k.restore();letras(k,'direct',505,1392,'italic 800 128px Pla',OURO,t,c0+.10,{st:.04,d:.42,sobe:60});
  const a=p(t,c0+.34,.62);if(a>0){const e=out(a);k.save();k.globalAlpha=cl(a*3);k.translate(lerp(560,770,e),lerp(1460,1352,e)-Math.sin(e*Math.PI)*46);k.rotate(lerp(.7,0,e));k.fillStyle='#463F43';k.beginPath();k.moveTo(-34,-6);k.lineTo(40,-36);k.lineTo(10,38);k.lineTo(-3,9);k.closePath();k.fill();k.strokeStyle=CREME;k.lineWidth=4;k.beginPath();k.moveTo(-3,9);k.lineTo(38,-34);k.stroke();k.restore()}}
 k.restore()}
const ac=new Float32Array(W*H*3),tmp=mk();tmp.canvas.getContext('2d');
async function quadro(n){const t=n/60;const u=t-F0;
 if(u<0){await real(g,t);return}
 const rap=u<.95||(u>1.2&&u<2.0),N=rap?5:1;for(let s=0;s<N;s++){const v=u+(N>1?(s/N-.4)*.55/60:0);if(u<.9){await real(tmp,Math.min(t,D.n/30-.02))}final_(tmp,Math.max(0,v));g.globalAlpha=1/(s+1);g.drawImage(tmp.canvas,0,0);g.globalAlpha=1}}
window.pronto=carrega();window.jpg=async(n,q=.95)=>{await quadro(n);return c.toDataURL('image/jpeg',q).slice(23)};window.DUR=DUR;

function logoCor(k,x,y,s,t,t0){ // logo de verdade, colorido, na parede: S desenha e as letras saem
 const u={ouro:1-(1-p(t,t0,.28))**2,meio:p(t,t0+.24,.1),roxo:1-(1-p(t,t0+.30,.3))**2};k.save();k.translate(x,y);k.save();k.scale(s/4,s/4);simbolo(k,u,0);k.restore();
 for(let i=0;i<8;i++){const q=p(t,t0+.16+i*.04,.34);if(q<=0)continue;const[a,b,w,h]=D.pos[i+1],E=back(q,1.3);k.globalAlpha=cl(q*3);k.drawImage(LT[i],(a-6)*s,(b-1)*s+(1-E)*50,w*s,h*s)}k.restore()}
function etiqueta(k,s,px,py,lx,ly,t,t0,fim){ // etiqueta presa no produto
 const u=p(t,t0,.34),q=1-p(t,fim,.2);if(u<=0||q<=0)return;k.save();k.globalAlpha=q*cl(u*3);const e=out(u);k.strokeStyle='#fff';k.lineWidth=5;k.shadowColor='rgba(12,8,6,.5)';k.shadowBlur=12;k.beginPath();k.moveTo(px,py);k.lineTo(lerp(px,lx,e),lerp(py,ly,e));k.stroke();
 const pu=(t-t0)*1.3%1;k.save();k.globalAlpha*=1-pu;k.lineWidth=4;k.beginPath();k.arc(px,py,14+pu*34,0,7);k.stroke();k.restore();k.fillStyle='#fff';k.beginPath();k.arc(px,py,14,0,7);k.fill();
 const b=back(p(t,t0+.14,.36),1.6);if(b>0){k.translate(lx,ly);k.scale(b,b);k.font='600 54px Out';const w=k.measureText(s).width+72;k.fillStyle=CREME;k.shadowBlur=24;k.shadowOffsetY=8;k.beginPath();k.roundRect(-w/2,-46,w,92,46);k.fill();k.shadowColor='transparent';k.fillStyle=CAFE;k.textAlign='center';k.fillText(s,0,18)}k.restore()}
