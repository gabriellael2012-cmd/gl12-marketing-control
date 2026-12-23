import {THREE,W,H,clamp,mix,E,P,spring,wob,arc,rnd,criarNucleo,M,malha,grupo,Peca,fRet,fCirc,fBalao,lerpF,pintar,letra} from './nucleo.js';
import {legendas} from './legendas.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';

const j=u=>fetch(u).then(r=>r.json());
const [fala,gpts]=await Promise.all([j('public/fala.json'),j('public/g.json')]);
{const w=fala.linhas[11].words;w[7]={w:'GL12',s:w[7].s,e:w[8].e};w.splice(8,1)}
await Promise.all(['400 40px Inter','900 40px Inter'].map(f=>document.fonts.load(f)));
const F9=new FontLoader().parse(await j('public/letras.json'));
const L=(l,i)=>fala.linhas[l].words[i].s, Le=(l,i)=>fala.linhas[l].words[i].e;
const R=criarNucleo(),{scene,cam,key,bgU}=R;

/* ===== tempos-chave (o som lê os mesmos números) ===== */
const T={
  toque:L(0,2)+.06,p2:L(0,5)+.22,p3:L(0,7)+.12,pv:L(0,10)+.16, olha:L(0,9)-.1, vira1:Le(0,10)-.34,             // celular -> cronômetro
  n1:L(1,1)+.04,n2:L(1,2),n3:L(1,3),viraCliente:L(1,4)-.05,foge:L(1,5)-.02,
  loja:L(2,0)-.38,volta:L(2,3),emp1:L(2,5)+.02,emp2:L(2,7)+.02,emp3:L(2,7)+.42,
  pula:L(3,4)-.42,entra:L(3,7)+.12,branco:L(4,0)-.10,
  caixa:L(4,0)-.02,fita:L(4,3),laco:L(4,8)+.02,giro:L(5,0),abre:L(5,6)+.02,vazia:L(5,8)-.05,escuro:Le(5,8)-.08,
  pilha:L(6,0)-.12,separa:L(6,4)-.02,um:L(7,0)-.22,pronto:L(7,2)+.02,dois:L(8,0)-.32,digita:L(8,3),bolo:L(8,4)+.02,
  tres:L(9,0)-.32,cresce:L(9,5),clique:L(10,5)+.10,balao:L(10,7)-.02,resp:L(10,8)+.05,junta:L(10,11)-.05,venda:L(10,12)+.02,
  logo:L(11,0)+.05,brilho:L(11,7),cta:L(12,0)-.25,site:L(12,1)-.02,seta:L(12,3),card:L(12,4)+.25,
};
T.digitaA=T.card+.25;T.seguir=T.digitaA+1.0;const FIM=Math.max(fala.fim+2.0,T.seguir+1.7);

/* ===== apoio ===== */
const txt3=(s,size,depth,mat,bev=.02)=>{const g=new TextGeometry(s,{font:F9,size,depth,curveSegments:10,bevelEnabled:bev>0,bevelSize:bev*.7,bevelThickness:bev,bevelSegments:4});g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.max.x+b.min.x)/2,-(b.max.y+b.min.y)/2,-(b.max.z+b.min.z)/2);const m=malha(g,mat);m.userData.w=b.max.x-b.min.x;return m};
const caixaR=(w,h,d,r,mat)=>malha(new RoundedBoxGeometry(w,h,d,5,r),mat);
const vis=(o,v)=>{o.visible=v;return v};
const cena=()=>{const g=new THREE.Group();scene.add(g);return g};
const esc=(o,k)=>{const s=Math.max(.0001,k);o.scale.setScalar(s);o.visible=k>.001};

/* chão: some na distância (sem linha de horizonte) */
const chaoTx=pintar(512,512,(x)=>{const g=x.createRadialGradient(256,256,20,256,256,256);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,512,512)}).material.map;
const chao=new THREE.Mesh(new THREE.PlaneGeometry(26,20),new THREE.MeshStandardMaterial({color:0x181818,roughness:.6,transparent:true,alphaMap:chaoTx,map:null,depthWrite:false,envMapIntensity:.35}));chao.material.alphaMap=pintar(512,512,(x)=>{x.fillStyle='#000';x.fillRect(0,0,512,512);const g=x.createRadialGradient(256,256,10,256,256,256);g.addColorStop(0,'#fff');g.addColorStop(.18,'#a8a8a8');g.addColorStop(.36,'#3c3c3c');g.addColorStop(.55,'#0e0e0e');g.addColorStop(.75,'#000');x.fillStyle=g;x.fillRect(0,0,512,512)}).material.map;
chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;chao.renderOrder=-900;scene.add(chao);
const chaoB=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.34}));chaoB.rotation.x=-Math.PI/2;chaoB.receiveShadow=true;chaoB.renderOrder=-899;scene.add(chaoB);

/* ===== o cliente ===== */
function boneco(){
  const g=new THREE.Group(),corpo=new THREE.Group(),mat=new THREE.MeshPhysicalMaterial({color:0xd6d6d6,roughness:.42,clearcoat:.4,clearcoatRoughness:.3}),pt=new THREE.MeshPhysicalMaterial({color:0x080808,roughness:.2,clearcoat:1});
  const perfil=[];for(let i=0;i<=40;i++){const a=i/40;const y=a*1.02;const r=.31*Math.pow(Math.sin(Math.PI*clamp(.06+a*.94)),.42)*(1-.16*a);perfil.push(new THREE.Vector2(i===40?0:Math.max(.001,r),y+.1))}
  corpo.add(malha(new THREE.LatheGeometry(perfil,48),mat));
  const olhos=new THREE.Group();for(const s of [-1,1]){const o=malha(new THREE.SphereGeometry(.052,20,16),pt,false);o.position.set(s*.105,.79,.262);o.scale.set(.85,1.35,.5);olhos.add(o);const b=malha(new THREE.SphereGeometry(.015,8,8),M.luz(1.2),false);b.position.set(s*.105+.018,.825,.292);olhos.add(b)}corpo.add(olhos);
  const br=[-1,1].map(s=>{const a=new THREE.Group();const m=malha(new THREE.CapsuleGeometry(.052,.2,6,14),mat);m.position.y=-.13;a.add(m);a.position.set(s*.285,.56,.02);corpo.add(a);return a});
  const pes=[-1,1].map(s=>{const p=malha(new THREE.SphereGeometry(.105,20,14),pt);p.scale.set(.9,.62,1.25);p.position.set(s*.13,.065,.04);g.add(p);return p});
  g.add(corpo);scene.add(g);
  g.userData.pose=({x=0,y=0,z=0,r=0,sq=0,tilt=0,frente=0,pisca=0,olho=0,bra=0,brb=0,passo=0,e=1})=>{g.visible=true;g.position.set(x,y,z);g.rotation.set(0,r,0);g.scale.setScalar(e);
    corpo.scale.set(1+sq*.45,1-sq,1+sq*.45);corpo.rotation.set(frente,0,tilt);corpo.position.y=Math.abs(passo)*.03;olhos.scale.y=1;olhos.children.forEach((o,i)=>{if(i%2===0)o.scale.y=1.35*(1-.92*pisca);else o.visible=pisca<.4});olhos.position.y=olho*.05;
    br[0].rotation.set(0,0,-.28-bra);br[1].rotation.set(0,0,.28+brb);pes[0].position.y=.065+Math.max(0,passo)*.1;pes[1].position.y=.065+Math.max(0,-passo)*.1};
  return g}
const cli=boneco(),pose=cli.userData.pose;
const pisca=t=>{const c=(t*.43)%1;return c>.955?1:0};
// pulo com antecipação, voo e amassada na chegada
const pulo=(t,a,b,h)=>{if(t<a-.14||t>b+.45)return{y:0,sq:0};if(t<a)return{y:0,sq:.2*E.io((t-a+.14)/.14)};if(t<b){const k=(t-a)/(b-a);return{y:h*4*k*(1-k),sq:-.14*Math.sin(Math.PI*k)+.2*(1-clamp(k*6))}};return{y:0,sq:.24*Math.exp(-9*(t-b))*Math.cos(20*(t-b))}};
/* poeira */
const poMat=[...Array(14)].map(()=>new THREE.MeshStandardMaterial({color:0xd8d8d8,roughness:1,transparent:true,depthWrite:false}));const po=poMat.map(m=>{const x=new THREE.Mesh(new THREE.IcosahedronGeometry(.13,2),m);scene.add(x);return x});
function poeira(t,t0,x,z,dir=0,n=14,y=0){const k=(t-t0)/.65;po.forEach((p,i)=>{const on=k>0&&k<1&&i<n;p.visible=on;if(!on)return;const a=rnd(i)*6.28,s=E.out(k);p.position.set(x+(Math.cos(a)*.7*rnd(i+9)-dir*1.1*rnd(i+3))*s,y+.1+.5*rnd(i+5)*s,z+Math.sin(a)*.4*s);p.scale.setScalar((.4+1.3*rnd(i+7))*(.3+s)*(1-k*.35));poMat[i].opacity=.55*(1-k)*(1-k)})}

/* ===== 1+2. celular que vira cronômetro ===== */
const G1=cena();const aparelho=new Peca(M.metal(0x6f6f6f,.22));const tela=new Peca(M.preto(.15),M.luz(.98));aparelho.obj.add(tela.obj);G1.add(aparelho.obj);
const F_cel=fRet(2.06,4.2,.34),F_tel=fRet(1.9,4.04,.27),F_rel=fCirc(1.5),F_cara=fCirc(1.34);
const ilha=caixaR(.5,.14,.02,.07,M.preto(.1));ilha.position.set(0,1.78,.17);aparelho.obj.add(ilha);
const barra=pintar(380,70,(x,w,h)=>{x.fillStyle='#e4e4e4';x.beginPath();x.roundRect(4,8,w-8,h-16,27);x.fill();letra(x,400,27,'#444');x.fillText('seusite.com.br',w/2,h/2+2)},.86);barra.position.set(0,1.42,.171);aparelho.obj.add(barra);
const cartao=pintar(360,250,(x,w,h)=>{x.fillStyle='#111';x.beginPath();x.roundRect(6,6,w-12,h-12,34);x.fill();letra(x,900,50,'#fff');x.fillText('Seu Site',w/2,82);x.fillStyle='#fff';x.beginPath();x.roundRect(60,136,w-120,72,36);x.fill();letra(x,900,34,'#111');x.fillText('entrar',w/2,174)},.88);cartao.position.set(0,.28,.172);aparelho.obj.add(cartao);
const linhas=[0,1,2].map(i=>{const m=caixaR([1.45,1.25,.85][i],.1,.012,.05,M.luz(.8));m.castShadow=false;m.position.set([0,-.1,-.3][i],-.6-i*.2,.168);aparelho.obj.add(m);return m});
const pct=pintar(300,170,(x,w,h,n=1,p=0)=>{letra(x,900,84,'#111');x.fillText(n+'%',w/2,54);letra(x,400,30,'#777','left');x.fillText('carregando'+'.'.repeat(p),70,130)},.86);aparelho.obj.add(pct);
const matAro=new THREE.MeshPhysicalMaterial({color:0x0d0d0d,roughness:.25,clearcoat:1,metalness:.3});
const aro=(arcF,r,tb)=>new THREE.TorusGeometry(r,tb,20,140,arcF*Math.PI*2);
const anel=malha(aro(.72,.42,.055),matAro);anel.position.set(0,.28,.2);aparelho.obj.add(anel);let anelK='';
const pts=[...Array(60)].map((_,i)=>{const g=i%5===0,m=malha(new THREE.BoxGeometry(g?.04:.018,g?.17:.09,.02),M.preto(.4),false);const a=i/60*Math.PI*2;m.userData.a=a;m.userData.r=g?1.13:1.17;aparelho.obj.add(m);return m});
const setor=new THREE.Mesh(new THREE.CircleGeometry(1.03,8),M.luz(.62));setor.position.z=.166;aparelho.obj.add(setor);let setK=-1;
const pont=grupo(malha(new THREE.BoxGeometry(.034,1.06,.03),M.preto(.3)));pont.children[0].position.y=.5;pont.position.z=.21;aparelho.obj.add(pont);
const coroa=grupo(malha(new THREE.CylinderGeometry(.13,.13,.24,28),M.metal(0x777777,.25)),malha(new THREE.CylinderGeometry(.27,.27,.22,36),M.metal(0x9a9a9a,.2)));coroa.children[1].position.y=.21;aparelho.obj.add(coroa);
const dig=['1','2','3'].map(s=>{const m=txt3(s,.92,.14,M.preto(.25),.03);m.position.z=.3;aparelho.obj.add(m);return m});

function cenaCelular(t){
  if(!vis(G1,t<T.volta+3.2+6&&t<T.branco))return;
  const k=P(t,T.vira1,T.vira1+.5,E.io),kb=spring(t-T.vira1-.12,1.9,.5)*(t>T.vira1+.12?1:0);const m=mix(k,kb,.35*clamp(k));
  aparelho.forma(lerpF(F_cel,F_rel,clamp(m,0,1.06)),mix(.26,.42,k),mix(.1,.13,k));tela.forma(lerpF(F_tel,F_cara,clamp(m,0,1.04)),.05,.012);const dz=mix(.13,.21,k);tela.obj.position.z=dz-.005;
  const zf=dz+.022;
  const ini=spring(t+.08,1.5,.5);
  const lj=P(t,T.loja,T.loja+.75);const o=aparelho.obj;const tic=[T.n1,T.n2,T.n3].reduce((a,n)=>a+wob(t-n,6,8),0);
  o.position.set(0,mix(mix(2.42,2.12,k)+.03*Math.sin(t*1.7),4.0,lj),mix(0,.3,lj));o.scale.setScalar(mix(1,.4,lj)*(1+tic*.03));
  o.rotation.set(.02*Math.sin(t*1.1),mix(mix(-1.05,-.2,ini)+P(t,.6,3.2)*.16,0,k)+Math.PI*2*P(t,T.loja,T.loja+.75)*0+tic*.05,tic*-.03);
  // tela: cartão -> toque -> anel girando
  const tq=t-T.toque;cartao.scale.setScalar(tq<0?1:Math.max(.0001,(1-P(tq,.05,.24,E.in))*(1-.12*arc(tq,0,.1))));cartao.visible=tq<.24;
  linhas.forEach((l,i)=>{const s=1-P(tq,.04+i*.03,.2+i*.03,E.in);l.scale.set(Math.max(.001,s),1,1);l.visible=s>.01});
  ilha.visible=barra.visible=k<.35;ilha.scale.setScalar(Math.max(.001,1-k*2.8));barra.scale.setScalar(Math.max(.001,1-k*2.8));barra.position.z=ilha.position.z=zf+.004;cartao.position.z=zf+.01;
  const as=spring(tq-.14,2.2,.5);anel.visible=tq>.14;const ar=mix(.42,1.42,clamp(m,0,1.05)),tb=mix(.055,.1,k),af=mix(.72+.1*Math.sin(t*4),1,P(t,T.vira1,T.vira1+.4));const q=[af.toFixed(3),ar.toFixed(3),tb.toFixed(3)].join();if(q!==anelK&&anel.visible){anelK=q;anel.geometry.dispose();anel.geometry=aro(Math.min(.9999,af),ar,tb)}
  anel.scale.setScalar(Math.max(.001,as));anel.position.set(0,mix(.28,0,k),zf+.03);anel.rotation.z=-(t-T.toque)*5.2*(1-k*.0);
  pts.forEach((p,i)=>{const s=spring(t-T.vira1-.3-i*.004,2.6,.5);p.visible=s>.01;p.position.set(Math.sin(p.userData.a)*p.userData.r,Math.cos(p.userData.a)*p.userData.r,zf+.012);p.rotation.z=-p.userData.a;p.scale.set(1,Math.max(.01,s),1)});
  const cs=spring(t-T.vira1-.34,2.4,.4);coroa.visible=cs>.01;const ap=arc(t,T.n1-.12,T.n1+.12)*.07;coroa.position.set(0,1.5+.05-.3*(1-cs)-ap,0);coroa.scale.setScalar(Math.max(.01,cs));
  const pk=spring(tq-.32,2.4,.45)*(1-P(t,T.vira1-.02,T.vira1+.16,E.in));esc(pct,pk);pct.position.set(0,-.62,zf+.01);if(pct.visible){const es=[T.toque+.32,T.p2,T.p3,T.pv],i=es.filter(e=>t>=e).length;pct.userData.pinta([1,1,2,3,2][i],Math.floor(t*3.2)%4);const u=es.reduce((a,e)=>a+wob(t-e,5,9),0);pct.scale.multiplyScalar(1+.12*u);pct.position.x=t>T.pv?.09*wob(t-T.pv,9,7):0}
  // ponteiro: uma volta por número, com ritmo de tique
  const v=t<T.n1?0:t<T.n2?P(t,T.n1,T.n2,E.lin):t<T.n3?P(t,T.n2,T.n3,E.lin):P(t,T.n3,T.foge,E.lin);const tk=Math.floor(v*12)+spring((v*12%1)*.32,4,.55);const f=v===0?0:Math.min(1,tk/12);
  pont.visible=setor.visible=k>.6;pont.scale.setScalar(Math.max(.01,P(k,.6,1)));pont.rotation.z=-f*Math.PI*2;pont.position.z=zf+.03;const sk=Math.round(f*360);if(sk!==setK){setK=sk;setor.geometry.dispose();setor.geometry=new THREE.CircleGeometry(1.03,90,Math.PI/2-f*Math.PI*2,Math.max(.0001,f*Math.PI*2))}setor.position.z=zf+.006;setor.visible=setor.visible&&f>.002&&t<T.loja+.3;
  dig.forEach((d,i)=>{const a=[T.n1,T.n2,T.n3][i],b=[T.n2,T.n3,T.loja+.1][i];const s=spring(t-a,2.6,.42)*(1-P(t,b-.12,b,E.in));esc(d,s);d.position.z=zf+.13;d.rotation.set(0,(1-clamp(s))*-1.2,0)});
}

/* ===== 3. lojas ===== */
const G2=cena();
function loja(claro,nome){const g=new THREE.Group(),c=claro?0xb4b4b4:0x474747;const wall=new THREE.Group();const S=(w,h,x,y)=>{const m=caixaR(w,h,.5,.03,M.cinza(c,.7));m.position.set(x,y,0);wall.add(m)};
  {const s=new THREE.Shape();s.moveTo(-1.64,0);s.lineTo(-.62,0);s.lineTo(-.62,2.32);s.lineTo(.62,2.32);s.lineTo(.62,0);s.lineTo(1.64,0);s.lineTo(1.64,3.5);s.lineTo(-1.64,3.5);const m=malha(new THREE.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false}),M.cinza(c,.7));m.position.z=-.25;wall.add(m)}const corn=caixaR(3.5,.16,.72,.04,M.cinza(claro?0xcfcfcf:0x6a6a6a,.5));corn.position.set(0,3.55,.03);wall.add(corn);if(!claro){const fr=malha(new THREE.CylinderGeometry(.74,.74,.3,60,1,false,-Math.PI/2,Math.PI),M.cinza(0x565656,.6));fr.rotation.x=-Math.PI/2;fr.position.set(0,3.95,-.02);wall.add(fr);const b=caixaR(1.48,.4,.3,.02,M.cinza(0x565656,.6));b.position.set(0,3.78,-.02);wall.add(b)}g.add(wall);
  const base=caixaR(3.5,.09,1.0,.03,M.cinza(claro?0xbbbbbb:0x333333,.6));base.position.set(0,.045,.18);g.add(base);
  // janelas
  for(const s of [-1,1]){const j=caixaR(.66,1.15,.04,.03,claro?M.luz(1):new THREE.MeshPhysicalMaterial({color:0x0c0c0c,roughness:.08,clearcoat:1}));j.position.set(s*1.13,1.35,.25);wall.add(j);const mo=caixaR(.76,1.25,.03,.03,M.cinza(claro?0x222222:0x8a8a8a,.4));mo.position.set(s*1.13,1.35,.238);wall.add(mo)}
  // toldo listrado
  const toldo=new THREE.Group();for(let i=0;i<9;i++){const w=3.3/9;const pr=new THREE.Shape();pr.moveTo(0,0);pr.quadraticCurveTo(.5,-.08,.78,-.52);pr.lineTo(.78,-.68);pr.lineTo(.74,-.68);pr.lineTo(.74,-.5);pr.quadraticCurveTo(.46,-.12,0,-.05);const m=malha(new THREE.ExtrudeGeometry(pr,{depth:w*.995,bevelEnabled:false,curveSegments:12}),M.cinza(i%2?0x090909:0xc4c4c4,.75));m.rotation.y=-Math.PI/2;m.position.x=-1.65+(i+1)*w;toldo.add(m)}toldo.position.set(0,2.72,.25);g.add(toldo);
  const placa=txt3(nome,.36,.1,M.branco(.35),.02);placa.material=claro?M.preto(.3):M.branco(.3);placa.position.set(0,3.1,.33);const ms=Math.min(1,2.9/placa.userData.w);placa.scale.setScalar(ms);g.add(placa);
  const piv=new THREE.Group(),porta=caixaR(1.18,2.24,.1,.03,M.cinza(claro?0x222222:0xcfcfcf,.45));porta.position.set(.59,1.18,0);piv.add(porta);const vi=caixaR(.7,.72,.03,.03,new THREE.MeshPhysicalMaterial({color:0x101010,roughness:.06,clearcoat:1}));vi.position.set(.59,1.68,.05);piv.add(vi);const ma=malha(new THREE.SphereGeometry(.075,24,18),M.metal(0x555555,.15));ma.position.set(1.05,1.1,.13);piv.add(ma);const av=pintar(180,70,(x,w,h)=>{x.fillStyle='#111';x.beginPath();x.roundRect(2,2,w-4,h-4,14);x.fill();letra(x,900,34,'#fff');x.fillText(claro?'aberto':'aberto',w/2,h/2+2)},.62);av.position.set(.59,1.7,.075);piv.add(av);piv.position.set(-.59,0,.12);g.add(piv);
  G2.add(g);return{g,wall,toldo,placa,piv,ma,av,base}}
const A=loja(false,'SEU SITE'),B=loja(true,'VIZINHO');const BX=5.0;B.g.position.x=BX;
const luzB=new THREE.Mesh(new THREE.PlaneGeometry(1.24,2.3),M.luz(1.6));luzB.position.set(BX,1.2,-.05);G2.add(luzB);const feixe=pintar(256,256,(x)=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(84,0);x.lineTo(172,0);x.lineTo(250,256);x.lineTo(6,256);x.fill()},2.9);feixe.rotation.x=-Math.PI/2;feixe.position.set(BX,.015,2.45);G2.add(feixe);
function cenaLoja(t){if(!vis(G2,t>T.loja-.02&&t<T.branco))return;const u=t-T.loja;
  const sy=(o,a)=>{const s=spring(u-a,1.7,.55);o.scale.y=Math.max(.001,s);o.visible=s>.005};sy(A.wall,.0);sy(A.base,.0);A.piv.scale.y=Math.max(.001,spring(u-.1,1.8,.55));
  const tl=spring(u-.34,2,.42);A.toldo.scale.set(1,Math.max(.001,tl),Math.max(.001,tl));A.toldo.visible=tl>.01;const ps=spring(u-.5,2.4,.42);A.placa.scale.setScalar(Math.max(.001,ps*Math.min(1,2.9/A.placa.userData.w)));A.placa.visible=ps>.01;
  const b=[T.emp1,T.emp2,T.emp3].reduce((a,e)=>a+wob(t-e,9,9),0);A.piv.rotation.y=-.09*b;A.g.rotation.z=.012*b;A.av.rotation.z=.5*b;A.toldo.rotation.x=.12*b;{const q=t-T.emp3-.12;if(q<=0){A.ma.position.set(1.05,1.1-.04*Math.abs(b),.13);A.ma.rotation.set(0,0,b*2)}else{const t1=.47;const y=q<t1?1.1-4.62*q*q:Math.max(.12,.12+.42*4*clamp((q-t1)/.36)*(1-clamp((q-t1)/.36)));A.ma.position.set(1.05-.62*Math.min(q,1.15),y,.13+1.15*Math.min(q,1));A.ma.rotation.set(q*7,0,-q*5)}}
  A.g.visible=true;B.g.visible=luzB.visible=feixe.visible=t>T.pula-.6;B.piv.rotation.y=-1.95-.06*Math.sin(t*2);feixe.material.opacity=.9}

/* ===== 4. caixa de presente ===== */
const G3=cena();const cx=new THREE.Group();G3.add(cx);const mCx=new THREE.MeshPhysicalMaterial({color:0x101010,roughness:.34,clearcoat:.5,clearcoatRoughness:.25}),mFi=new THREE.MeshPhysicalMaterial({color:0xf4f4f4,roughness:.3,sheen:1}),mIn=new THREE.MeshBasicMaterial({color:0x020202});const S0=2.2;
for(const [w,d,x,z] of [[S0,.08,0,S0/2-.04],[S0,.08,0,-S0/2+.04],[.08,S0,S0/2-.04,0],[.08,S0,-S0/2+.04,0]]){const m=caixaR(w,S0,d,.03,mCx);m.position.set(x,S0/2,z);cx.add(m)}
const fundoCx=malha(new THREE.BoxGeometry(S0-.1,.05,S0-.1),mIn,false);fundoCx.position.y=.05;cx.add(fundoCx);for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(S0-.16,S0*.94),mIn);p.position.set(Math.sin(i*Math.PI/2)*-(S0/2-.09),S0*.47,Math.cos(i*Math.PI/2)*-(S0/2-.09));p.rotation.y=i*Math.PI/2;cx.add(p)}
const fitas=[0,1,2,3].map(i=>{const g=new THREE.Group(),m=caixaR(.34,S0+.01,.03,.01,mFi);m.position.set(0,-S0/2,S0/2+.012);g.add(m);g.position.y=S0;g.rotation.y=i*Math.PI/2;cx.add(g);return g});
const tampa=new THREE.Group();cx.add(tampa);{const m=caixaR(S0+.18,.42,S0+.18,.05,mCx);m.position.y=.14;tampa.add(m);const a=caixaR(.34,.44,S0+.21,.03,mFi),b=caixaR(S0+.21,.44,.34,.03,mFi);a.position.y=b.position.y=.145;tampa.add(a,b);tampa.userData.f=[a,b]}
const laco=new THREE.Group();laco.position.y=.36;tampa.add(laco);{const fita=(pontos,larg)=>{const c=new THREE.CatmullRomCurve3(pontos.map(p=>new THREE.Vector3(...p)));const n=60,pos=[],ix=[];for(let i=0;i<=n;i++){const p=c.getPoint(i/n);const w=larg*(.55+.45*Math.sin(Math.PI*clamp(i/n,.0,1)));pos.push(p.x,p.y,p.z-w/2,p.x,p.y,p.z+w/2);if(i<n){const a=i*2;ix.push(a,a+1,a+3,a,a+3,a+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const m=mFi.clone();m.side=2;return malha(g,m)};
  for(const s of [-1,1]){laco.add(fita([[0,.05,0],[s*.42,.42,0],[s*.86,.5,0],[s*.95,.24,0],[s*.6,.05,0],[0,.04,0]],.46));laco.add(fita([[0,.06,.02],[s*.3,.12,.24],[s*.62,.03,.5],[s*.86,.07,.74]],.3))}
  for(const s of [-1,1]){const q=fita([[0,.05,0],[s*.3,.5,0],[s*.62,.62,0],[s*.68,.34,0],[s*.4,.1,0],[0,.04,0]],.38);q.rotation.y=Math.PI/2;laco.add(q)}
  const no=malha(new THREE.SphereGeometry(.17,24,18),mFi);no.scale.set(1.1,.8,1);no.position.y=.1;laco.add(no)}
const brilhos=[...Array(8)].map((_,i)=>{const s=new THREE.Shape();for(let k=0;k<8;k++){const r=k%2?.045:.2,a=k*Math.PI/4+Math.PI/2;s[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const m=malha(new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.008,bevelThickness:.01,bevelSegments:2}),M.preto(.3));G3.add(m);return m});
const mariposa=new THREE.Group();G3.add(mariposa);{const mm=new THREE.MeshStandardMaterial({color:0x9b9b9b,side:2,roughness:.8});const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.12,.3,.5,.36,.46,.12);s.bezierCurveTo(.44,.0,.3,-.02,.24,-.04);s.bezierCurveTo(.4,-.1,.34,-.34,.16,-.26);s.bezierCurveTo(.06,-.2,.02,-.1,0,0);for(const d of [-1,1]){const p=new THREE.Group(),w=malha(new THREE.ShapeGeometry(s,16),mm);w.rotation.x=-Math.PI/2;w.scale.x=d;p.add(w);mariposa.add(p)}const c=malha(new THREE.CapsuleGeometry(.03,.26,6,10),M.preto(.5));c.rotation.x=Math.PI/2;mariposa.add(c)}
const topoCx=()=>S0;
function cenaCaixa(t){if(!vis(G3,t>=T.branco&&t<T.pilha))return;
  const q=t-T.caixa,cai=clamp(q/.34),pouso=T.caixa+.34;const y=q<.34?mix(7,0,cai*cai):Math.max(0,.34*arc(t,pouso+.02,pouso+.28));const am=wob(t-pouso+.02,4.4,8)*.16*(t>pouso?1:0);
  const g=P(t,T.giro,T.giro+1.05,E.io);cx.position.set(0,y,0);cx.rotation.y=.42+(1-P(t,T.caixa,pouso,E.lin))*1.1+g*Math.PI*2;const tr=P(t,T.abre-.42,T.abre-.05,E.in)*(t<T.abre?1:0);cx.rotation.z=tr*.03*Math.sin(t*75);const aj=arc(t,T.giro+.95,T.giro+1.3)*.04;cx.scale.set(1+am*.6+aj,1-am-aj,1+am*.6+aj);
  fitas.forEach((f,i)=>{const s=P(t,T.fita+i%2*.12,T.fita+.32+i%2*.12,E.out)*(1-P(t,T.abre-.05,T.abre+.2,E.in));f.visible=s>.005;f.scale.set(1,Math.max(.001,s),1)});tampa.userData.f.forEach((f,i)=>{const s=P(t,T.fita-.12+i*.12,T.fita+.1+i*.12,E.out);f.visible=s>.01;f.scale.set(i?Math.max(.01,s):1,1,i?1:Math.max(.01,s))});
  const ls=spring(t-T.laco,2.1,.36);laco.scale.set(Math.max(.001,ls),Math.max(.001,spring(t-T.laco-.04,2.3,.34)),Math.max(.001,ls));laco.visible=ls>.01;
  const ab=t-T.abre,vo=Math.max(0,ab);tampa.position.set(-vo*3.4,S0-.02+vo*9.5-vo*vo*7.5,-vo*2.2);tampa.rotation.set(vo*-2.2,vo*.9,vo*3.1);tampa.visible=ab<1.1;
  brilhos.forEach((b,i)=>{const a=T.laco+.03+i*.035,k=(t-a)/.75;const on=k>0&&k<1;b.visible=on;if(!on)return;const an=i/8*6.28+.4,r=1.1+.45*E.out(k)+rnd(i)*.2;b.position.set(Math.cos(an)*r,2.45+Math.sin(an)*r*.72,1.2);b.rotation.z=k*1.6;b.scale.setScalar((.75+rnd(i+2)*.9)*Math.sin(Math.PI*Math.sqrt(k)))});
  const mk=(t-T.vazia+.25);mariposa.visible=mk>0&&t<T.escuro+.35;if(mariposa.visible){mariposa.position.set(.5*Math.sin(mk*5),.5+mk*2.6,.35*Math.cos(mk*4.2)-.1);mariposa.rotation.set(.3,mk*2.2,0);const fl=Math.sin(mk*52)*.95;mariposa.children[0].rotation.z=fl;mariposa.children[1].rotation.z=-fl;mariposa.scale.setScalar(1.15)}
}

/* ===== 5. o site que se separa em três camadas ===== */
const G4=cena();const LW=2.7,LH=1.72,ld=[0,1,2].map(()=>{const p=new Peca(M.cinza(0x1c1c1c,.35),new THREE.MeshPhysicalMaterial({color:0xbdbdbd,roughness:.5,clearcoat:.3}));const g=new THREE.Group();g.add(p.obj);G4.add(g);p.forma(fRet(LW,LH,.17),.16,.045);return{p,g}});
const nums=['1','2','3'].map((s,i)=>{const m=txt3(s,.62,.16,M.branco(.3),.03);ld[i].g.add(m);m.position.set(-LW/2+.02,LH/2+.12,.3);return m});
// camada 1: topo do site + anel que fecha na hora
const topo=pintar(520,60,(x,w,h)=>{x.fillStyle='#1a1a1a';for(let i=0;i<3;i++){x.beginPath();x.arc(24+i*30,30,9,0,7);x.fill()}x.fillStyle='#d2d2d2';x.beginPath();x.roundRect(130,8,w-150,44,22);x.fill();letra(x,400,25,'#444');x.fillText('seusite.com.br',w/2+60,32)});topo.position.set(0,.66,.085);ld[0].g.add(topo);
const anel2=malha(aro(.72,.38,.06),matAro);anel2.position.set(0,-.13,.13);ld[0].g.add(anel2);let a2k='';
const chk=(()=>{const s=new THREE.Shape();[[-.26,.02],[-.17,.11],[-.06,0],[.2,.27],[.29,.18],[-.06,-.18]].forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));const m=malha(new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.018,bevelThickness:.02,bevelSegments:4}),M.preto(.2));ld[0].g.add(m);m.position.set(0,-.15,.1);return m})();
const blocos=[[-.95,-.05,.5,.75],[.95,.17,.5,.32],[.95,-.27,.5,.32]].map(([x,y,w,h])=>{const m=caixaR(w,h,.09,.04,M.cinza(0x2a2a2a,.4));m.position.set(x,y-.08,.12);ld[0].g.add(m);return m});
// camada 2: a frase + o bolo
const FR='Bolo caseiro, entregue hoje.';const frase=pintar(360,300,(x,w,h,n=0,cur=0)=>{letra(x,900,54,'#0c0c0c','left');const s=FR.slice(0,n),ln=['Bolo','caseiro,','entregue','hoje.'];let r=n;ln.forEach((l,i)=>{const u=l.slice(0,Math.max(0,r));r-=l.length+1;x.fillText(u,8,42+i*62);if(cur&&r<0&&r>=-(l.length+1)){const xx=8+x.measureText(u).width+6;x.fillRect(xx,42+i*62-26,5,50)}})});frase.position.set(-.36,-.02,.085);ld[1].g.add(frase);
const exe=pintar(150,40,(x,w,h)=>{letra(x,400,24,'#777');x.fillText('exemplo',w/2,h/2)},.9);exe.position.set(1.0,.7,.085);ld[1].g.add(exe);
const bolo=new THREE.Group();{const b1=malha(new THREE.CylinderGeometry(.4,.4,.3,56),M.cinza(0x1d1d1d,.6));b1.position.y=.15;const co=[];for(let i=0;i<=24;i++)co.push(0);const cob=malha(new THREE.CylinderGeometry(.42,.42,.1,56),M.branco(.35));cob.position.y=.32;bolo.add(b1,cob);for(let i=0;i<12;i++){const a=i/12*6.283,m=malha(new THREE.CapsuleGeometry(.05,.05+.1*rnd(i),6,12),M.branco(.35));m.position.set(Math.cos(a)*.395,.26-.05*rnd(i),Math.sin(a)*.395);bolo.add(m)}
  for(let i=0;i<8;i++){const a=i/8*6.283,m=malha(new THREE.SphereGeometry(.055,18,14),M.preto(.15));m.position.set(Math.cos(a)*.31,.41,Math.sin(a)*.31);bolo.add(m)}const pr=malha(new THREE.CylinderGeometry(.56,.5,.05,56),M.metal(0x9a9a9a,.25));pr.position.y=-.02;bolo.add(pr);const v=malha(new THREE.CylinderGeometry(.025,.025,.26,14),M.branco(.4));v.position.y=.5;const fg=malha(new THREE.SphereGeometry(.05,16,14),M.luz(3),false);fg.scale.set(.75,1.6,.75);fg.position.y=.69;bolo.add(v,fg);bolo.userData.fg=fg}
ld[1].g.add(bolo);
// camada 3: o botão -> balão -> moeda
const RB=.62;const basB=malha(new THREE.CylinderGeometry(RB+.13,RB+.18,.12,64),M.metal(0x4a4a4a,.3));basB.rotation.x=Math.PI/2;basB.position.z=.12;ld[2].g.add(basB);
const lados=[-1,1].map(s=>{const m=caixaR(.34,.12,.05,.05,M.cinza(0xb5b5b5,.5));m.position.set(s*1.08,-.02,.1);ld[2].g.add(m);return m});
const G5=cena();const mCap=new THREE.MeshPhysicalMaterial({color:0x0e0e0e,roughness:.28,clearcoat:.8}),cap=new Peca(mCap);G5.add(cap.obj);const lblB=txt3('PEDIR',.23,.05,M.branco(.3),.012);cap.obj.add(lblB);
const tx1=pintar(520,150,(x,w,h)=>{letra(x,900,54,'#0c0c0c');x.fillText('Oi! Tem pra hoje?',w/2,h/2)});cap.obj.add(tx1);
const pont3=[-1,0,1].map(i=>{const m=malha(new THREE.SphereGeometry(.085,20,16),M.preto(.2));m.position.x=i*.28;cap.obj.add(m);return m});
const cap2=new Peca(M.preto(.3));G5.add(cap2.obj);const tx2=pintar(420,150,(x,w,h)=>{letra(x,900,60,'#fff');x.fillText('Tem sim!',w/2,h/2)});cap2.obj.add(tx2);const aro2=new Peca(M.metal(0xbcbcbc,.25));G5.add(aro2.obj);
const RC=1.32,aroM=malha(new THREE.TorusGeometry(RC-.09,.055,18,140),M.metal(0xd8d8d8,.18));cap.obj.add(aroM);const aroM2=aroM.clone();cap.obj.add(aroM2);const cif=txt3('R$',.95,.12,M.branco(.28),.03);cap.obj.add(cif);
const gS=new THREE.Shape(gpts.map(p=>new THREE.Vector2(p[0]*1.62,p[1]*1.62)));const gM=malha(new THREE.ExtrudeGeometry(gS,{depth:.12,bevelEnabled:true,bevelSize:.012,bevelThickness:.022,bevelSegments:4}),M.branco(.28));const gG=grupo(gM);cap.obj.add(gG);
const serr=[...Array(90)].map((_,i)=>{const a=i/90*6.2832;return[Math.cos(a),Math.sin(a),a]});const serrM=new THREE.InstancedMesh(new THREE.BoxGeometry(.03,.02,.2),M.metal(0xcccccc,.2),90);{const o=new THREE.Object3D();serr.forEach(([x,y,a],i)=>{o.position.set(x*RC,y*RC,0);o.rotation.z=a;o.updateMatrix();serrM.setMatrixAt(i,o.matrix)})}cap.obj.add(serrM);
const onda=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.02,10,90),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true}));G5.add(m);return m});
const FB=fCirc(RB),FBG=fCirc(RB*1.32),F_bal=fBalao(2.75,1.0,.42,-1),F_bal2=fBalao(1.75,.86,.4,1),F_moe=fCirc(RC),F_pt=fCirc(.12);
const Y1=6.4,Y2=1.9,Y3=-2.9,CC=[0,-1.1,1.2]; // alturas das camadas; centro do balão/moeda
const ladoCli=T.clique;
function cenaCamadas(t){const on=vis(G4,t>=T.pilha&&t<T.balao+.9);if(!on)return;
  const ent=spring(t-T.pilha,1.15,.6),s=P(t,T.separa,T.separa+.8);const ys=[Y1,Y2,Y3];
  ld.forEach((l,i)=>{const yj=2.15+(1-i)*(LH+.0);const q=P(t,T.separa+i*.04,T.separa+.75+i*.04);const y0=yj-(1-ent)*7;l.g.position.set(0,mix(y0,mix(2.15+(1-i)*2.12,ys[i],P(t,T.um-.25,T.um+.45)),q),mix(0,[-.4,0,.5][i],q));
    const op=t-[T.um,T.dois,T.tres][i];l.g.rotation.set(mix(0,-.42,q)+(i===2?-1.0*P(t,T.tres-.15,T.tres+.5):.24*P(op,-.2,.5)),mix((1-ent)*1.4+.0,.42,q)-(i<2?.62*P(op,-.2,1.6):.42*P(t,T.tres-.15,T.tres+.5)),(1-ent)*.25);
    const ns=spring(t-T.separa-.32-i*.09,2.4,.42);esc(nums[i],ns*(i===2?1-P(t,T.balao-.25,T.balao,E.in):1));nums[i].rotation.y=(1-clamp(ns))*2;if(i===2){const k=P(t,T.tres-.15,T.tres+.5);nums[i].rotation.x=1.15*k;nums[i].position.set(-LW/2+.12*k,LH/2+.12-.12*k,.3+.12*k)}});
  // 1: abre na hora
  const pr=t-T.pronto,af=pr<0?.3+.12*Math.sin(t*5):Math.min(.9999,mix(.35,1,P(pr,0,.12,E.out)));const q=af.toFixed(3);if(q!==a2k){a2k=q;anel2.geometry.dispose();anel2.geometry=aro(af,.38,.06)}anel2.rotation.z=pr<0?-t*6:-T.pronto*6-E.out(clamp(pr/.4))*2;anel2.scale.setScalar(1+.18*wob(pr,3.4,6));esc(chk,spring(pr-.05,2.8,.4));chk.rotation.z=(1-clamp(spring(pr-.05,2.8,.4)))*-.8;
  blocos.forEach((b,i)=>{const k=spring(pr-.03-i*.045,2.8,.42);esc(b,k);b.position.z=.12+.25*(1-clamp(k))});
  // 2: uma frase
  const n=Math.floor(P(t,T.digita-.35,T.digita+.62,E.lin)*FR.length);frase.userData.pinta(n,t>T.digita-.5&&t<T.tres&&(n<FR.length||Math.floor(t*3)%2)?1:0);const bs=spring(t-T.bolo,2,.42);esc(bolo,bs*1.0);bolo.position.set(.84,-.34,.42);bolo.rotation.set(.35,t*.9,0);bolo.userData.fg.scale.set(.75,1.6+.25*Math.sin(t*23),.75);
  const c2=P(t,T.balao-.2,T.balao+.35,E.in);ld[2].g.position.y-=c2*5;basB.scale.set(1+.0,1,1);const gr=1+.32*spring(t-T.cresce,2.2,.36);basB.scale.set(gr,1,gr);lados.forEach((m,i)=>{esc(m,1-P(t,T.cresce-.05,T.cresce+.12))});
}
const v3=new THREE.Vector3(),q3=new THREE.Quaternion(),q0=new THREE.Quaternion(),e3=new THREE.Euler();
function cenaMoeda(t){if(!vis(G5,t>=T.pilha))return;const o=cap.obj;const gr=1+.32*spring(t-T.cresce,2.2,.36);
  const aperta=t<T.clique?0:t<T.clique+.3?1-.0*0:0;const pz=.12*P(t,T.clique-.02,T.clique+.05,E.out)*(1-spring(t-T.clique-.24,3,.35));
  ld[2].g.updateMatrixWorld();v3.set(0,0,.30-pz).applyMatrix4(ld[2].g.matrixWorld);ld[2].g.getWorldQuaternion(q3);
  const s=P(t,T.balao-.32,T.balao+.22,E.io),b=spring(t-T.balao+.12,2,.5),m=P(t,T.junta,T.junta+.45);
  const mb=clamp(mix(P(t,T.balao-.3,T.balao+.15),b,.4*(t>T.balao?1:0)),0,1.08);
  let pt=lerpF(lerpF(FB,FBG,(gr-1)/.32),F_bal,mb);pt=lerpF(pt,F_moe,m);cap.forma(pt,mix(mix(.3,.22,mb),.2,m),mix(.09,.07,m));
  const yB=mix(CC[1]+.62,CC[1]+.1,m);const base=v3.clone();if(t>T.balao-.32)base.y+=0;
  // CTA: a moeda sobe e vira o avatar
  const c=P(t,T.cta,T.cta+.6);const x=mix(mix(base.x,mix(-.12,0,m),s),0,c),y=mix(mix(base.y,yB+.05*Math.sin(t*2),s),CC[1]+1.95,c),z=mix(mix(base.z,CC[2],s),CC[2],c);o.position.set(x,y,z);
  const giro=t<T.venda-.2?m*Math.PI*2:Math.PI*2;const vi=E.io(clamp((t-T.logo)/.6)),bal=(t>T.logo+.6?wob(t-T.logo-.6,1.1,2.6)*.25:0);e3.set(mix(.0,-.03,s)+.05*Math.sin(t*1.3)*m,(giro+vi*Math.PI)+bal+.12*Math.sin(t*1.1)*m*(1-c)+c*(1-c)*4*0+E.io(c)*Math.PI*2,0);q0.setFromEuler(e3);o.quaternion.copy(q3).slerp(q0,s);
  o.scale.setScalar(mix(1,.36,c)*(1+.07*wob(t-T.venda,3,5)));
  mCap.color.setScalar(mix(mix(.0045,.62,P(t,T.balao-.22,T.balao+.06)),.018,m));mCap.roughness=mix(.28,.3,m);
  lblB.visible=t<T.balao;lblB.position.z=.17;lblB.scale.setScalar(Math.max(.001,gr*(1-P(t,T.balao-.26,T.balao-.08,E.in))));
  const tb=t-T.balao;pont3.forEach((p,i)=>{const k=spring(tb-.02-i*.05,3,.45)*(1-P(tb,.36,.46,E.in));esc(p,k);p.position.z=.13;p.position.y=.07*Math.sin((t-i*.12)*13)});tx1.visible=tb>.44&&m<.5;tx1.scale.setScalar(Math.max(.001,spring(tb-.44,2.8,.5)*(1-P(t,T.junta-.02,T.junta+.14,E.in))));tx1.position.set(0,0,.125);
  const r2=spring(t-T.resp,2.1,.48),jn=P(t,T.junta-.05,T.junta+.32,E.in);cap2.obj.visible=aro2.obj.visible=r2>.01&&jn<.99;if(cap2.obj.visible){cap2.forma(F_bal2,.2,.07);aro2.forma(fBalao(1.83,.94,.44,1),.16,.05);const X=mix(.62,0,jn),Y=mix(CC[1]-.72,yB,jn);for(const p of [cap2.obj,aro2.obj]){p.position.set(X,Y+.03*Math.sin(t*2.3+1),CC[2]+.25*(1-jn));p.rotation.set(0,(1-clamp(r2))*1.3-.06,0);p.scale.setScalar(Math.max(.001,r2*(1-jn*.8)))}aro2.obj.position.z-=.035}tx2.position.z=.105;tx2.visible=true;
  const mo=P(t,T.junta+.22,T.junta+.5,E.out);[aroM,aroM2].forEach((a,i)=>{a.visible=mo>.02;a.scale.setScalar(Math.max(.01,mo));a.position.z=(i?-1:1)*.1});serrM.visible=mo>.9;esc(cif,mo);cif.position.z=.13;gG.visible=mo>.5;gG.rotation.y=Math.PI;gG.position.z=-.10;
  onda.forEach((w,i)=>{const k=(t-T.clique-i*.09)/.6;w.visible=k>0&&k<1;if(w.visible){w.position.copy(v3);w.quaternion.copy(q3);w.scale.setScalar(.8+E.out(k)*1.25);w.material.opacity=(1-k)*.8}});
}

/* ===== 6. chamada final ===== */
const G6=cena();const SL=[...'SITE'].map(ch=>{const m=txt3(ch,1.0,.34,new THREE.MeshPhysicalMaterial({color:0xc2c2c2,roughness:.34,clearcoat:.5}),.05);G6.add(m);return m});{let x=0;const gap=.13;const tot=SL.reduce((a,m)=>a+m.userData.w,0)+gap*3;x=-tot/2;SL.forEach(m=>{m.userData.x=x+m.userData.w/2;x+=m.userData.w+gap})}
const seta=(()=>{const s=new THREE.Shape();[[-.11,.34],[.11,.34],[.11,0],[.3,0],[0,-.34],[-.3,0],[-.11,0]].forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));const m=malha(new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:4}),M.branco(.3));G6.add(m);return m})();
const card=new Peca(M.metal(0x555555,.3),M.cinza(0x141414,.4)),cardG=grupo(card.obj);G6.add(cardG);const FC=fRet(3.3,.72,.36);card.forma(FC,.14,.045);
const HD='@gl12studios.tec';const hdl=pintar(430,80,(x,w,h,n=0,c=0)=>{letra(x,400,46,'#fff','left');const s=HD.slice(0,n);x.fillText(s,6,h/2+2);if(c)x.fillRect(12+x.measureText(s).width,16,4,48)},.92);hdl.position.set(-.5,0,.08);cardG.add(hdl);
const bot=new Peca(M.cinza(0xf2f2f2,.35)),botG=grupo(bot.obj);cardG.add(botG);const FS=fRet(1.0,.46,.225);const btx=pintar(230,80,(x,w,h,s=0)=>{letra(x,900,s?39:44,s?'#fff':'#0b0b0b');x.fillText(s?'Seguindo':'Seguir',w/2,h/2+2)},.82);botG.add(btx);botG.position.set(1.07,0,.11);
const nome=(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9*65/695),new THREE.MeshBasicMaterial({map:new THREE.TextureLoader().load('public/nome.png'),transparent:true,depthWrite:false}));G5.add(m);return m})();
function cenaCTA(t){const nk=P(t,T.brilho-.05,T.brilho+.3,E.out)*(1-P(t,T.cta-.1,T.cta+.12,E.in));nome.visible=nk>.01;nome.position.set(0,CC[1]-1.62-.2*(1-nk),CC[2]);nome.material.opacity=nk;
  if(!vis(G6,t>=T.cta))return;const cy=CC[1]+.72,z=CC[2];
  SL.forEach((m,i)=>{const a=T.site+i*.07,k=clamp((t-a)/.22);const q=t-a-.22;m.visible=k>0;const cl=wob(t-(T.site+.62),5,8)*.05;m.position.set(m.userData.x,mix(4.2,0,k*k)+cy+(q>0?.16*arc(q,0,.2):0)-cl,z);const s=q>0?wob(q+.02,4.4,8)*.2:-.12*k;m.scale.set(1+s*.6,1-s,1);m.rotation.set(0,-.18+.1*Math.sin(t*1.4+i*.35)+(1-k)*1.2,(1-k)*.4)});
  const ss=spring(t-T.seta+.05,2.4,.42)*(1-P(t,T.card-.12,T.card+.1,E.in));esc(seta,ss);seta.position.set(0,cy-1.12-.13*Math.abs(Math.sin((t-T.seta)*7)),z+.1);seta.rotation.y=Math.sin((t-T.seta)*3.5)*.5;
  const c=spring(t-T.card,1.5,.55);cardG.visible=c>.01;cardG.position.set(0,cy-1.22-(1-c)*1.6,z+.1);cardG.rotation.set((1-c)*-1.2+.03*Math.sin(t*1.7),.06*Math.sin(t*1.2),0);cardG.scale.setScalar(Math.max(.01,clamp(c*1.0,0,1.1)));
  const n=Math.floor(P(t,T.digitaA,T.digitaA+.75,E.lin)*HD.length);hdl.userData.pinta(n,t<T.seguir&&Math.floor(t*4)%2?1:0);
  const p=t-T.seguir,s=p>.06;const ap=arc(t,T.seguir-.05,T.seguir+.16);bot.forma(FS,.12*(1-ap*.6)+.02,.045);bot.lado.material.color.setScalar(s?.045:.88);btx.userData.pinta(s?1:0);btx.position.z=.09-ap*.04;botG.scale.setScalar(1+.1*wob(p-.06,3.6,6)-ap*.08);
}

/* ===== o cliente em cada cena ===== */
function atua(t){cli.visible=false;const b=pisca(t);
  if(t<T.loja+.2){ // olha o celular, conta os segundos, vai embora
    const x0=1.02,z0=1.35;const tq=pulo(t,T.toque-.2,T.toque+.22,.62);const enc=P(t,T.olha,T.olha+.3)*(1-P(t,T.vira1+.2,T.vira1+.7));const vir=P(t,T.viraCliente,T.viraCliente+.28);
    const bat=t>T.n1&&t<T.viraCliente?Math.max(0,Math.sin((t-T.n1)*9.5)):0;const f=t-T.foge;const cor=f>0?E.in(clamp(f/.42))*7:0;const boc=arc(t,T.n3+.35,T.n3+1.2);
    const desd=wob(t-T.n2,3,4)*.05;
    pose({x:x0-.35*arc(t,T.toque-.2,T.toque+.22)+cor-(f>-.2&&f<0?.12*P(f,-.2,0):0),y:tq.y,z:z0,r:mix(mix(-1.85,-.15,enc),-1.05,P(t,T.n1-.3,T.n1)*(1-enc))+vir*(1.05+1.15)+.35*P(t,T.n3+.2,T.n3+.5)*(1-vir),sq:tq.sq+(f>-.2&&f<0?.18*P(f,-.2,0):0)-(f>0?.1:0)+boc*-.1,tilt:(enc>.4?.12*enc:0)+desd+.13*Math.sin((t-1.2)*3.2)*P(t,1.2,1.6)*(1-P(t,T.olha-.3,T.olha))-(f>0?.38:0)+boc*.08,olho:0,frente:-.12*(1-enc)*(1-P(t,T.n1,T.n1+.3))-boc*.18,pisca:Math.max(enc>.95?(arc(t,T.olha+.42,T.olha+.56)>.3?1:0):b,boc>.35?1:0),bra:boc*1.9+arc(t,T.toque-.2,T.toque+.22)*2,brb:boc*1.9,passo:bat*(t<T.viraCliente?1:0)*.9+(f>0?Math.sin(f*60):0)});
    if(f>0)poeira(t,T.foge+.02,x0,z0,1);else poeira(t,-9,0,0);if(cor>5)cli.visible=false;return}
  poeira(t,-9,0,0);
  if(t<T.branco){ // tenta abrir, vai no vizinho
    const e=E.out(P(t,T.volta-.28,T.volta+.12,E.lin));let x=mix(4.6,.95,e),z=1.0,y=0,r=-1.05,sq=e<1?-.06:.2*wob(t-T.volta-.1,4,8),ti=e<1?.25:0,fr=0,ps=e<1?Math.sin(t*55):0,ba=0;
    const pe=P(t,T.emp1-.3,T.emp1-.1)*(1-P(t,T.emp3+.3,T.emp3+.6));r=mix(r,-2.2,pe);x+=.35*pe;z+=.55*pe;for(const em of [T.emp1,T.emp2,T.emp3]){const f=em===T.emp3?1.12:1,a=t<em?E.in(clamp((t-em+.2)/.2)):1-E.out(clamp((t-em)/.24));x-=.98*a*f;z-=.82*a*f;fr+=.34*a;sq+=.3*wob(t-em+.01,4.6,8);ba=Math.max(ba,a)}
    x-=.0;const de=P(t,T.emp3+.35,T.emp3+.65);r=mix(r,.1,de);const co=P(t,L(3,2),L(3,2)+.2)*(1-P(t,T.pula-.2,T.pula));ti+=co*.14;
    if(t>T.pula-.3){r=mix(.1,1.0,P(t,T.pula-.3,T.pula-.08));const n=3,d=(T.entra-.12-T.pula)/n;for(let i=0;i<n;i++){const a=T.pula+i*d,q=pulo(t,a+.02,a+d-.03,.7);if(t>=a-.14&&t<a+d){y=q.y;sq=q.sq}const k=P(t,a+.02,a+d-.03,E.lin);x+=k*(BX-.95)/n}ti-=.12*Math.sin(Math.PI*clamp((t-T.pula)/(T.entra-T.pula)));
      const en=P(t,T.entra-.08,T.entra+.3,E.in);r=mix(r,Math.PI,P(t,T.entra-.16,T.entra+.05));z=mix(z,-.6,en);y+=.3*arc(t,T.entra-.08,T.entra+.3)}
    pose({x,y,z,r,sq,tilt:ti,frente:fr,pisca:b,passo:ps,bra:ba*1.3,brb:0});if(t>T.entra+.3)cli.visible=false;poeira(t,T.pula,.95,1,1,8);return}
  if(t<T.pilha){ // espia dentro da caixa
    const a=T.giro+1.0;if(t<a)return;const p1=pulo(t,a,a+.34,.9),p2=pulo(t,a+.42,a+.74,.6);const x=mix(3.4,1.75,(P(t,a,a+.34,E.lin)+P(t,a+.42,a+.74,E.lin))/2);const ol=P(t,T.abre+.25,T.abre+.6);const sus=arc(t,T.abre-.02,T.abre+.4);
    pose({x:x-.0*ol,y:p1.y+p2.y+sus*.4+ol*1.05,z:.9,r:mix(-.7,-2.0,P(t,a+.5,a+.8)),sq:p1.sq+p2.sq-ol*.05,tilt:0,frente:.45*ol,pisca:b,bra:sus*1.6+ol*.9,brb:sus*1.6+ol*.9});return}
  if(t>T.clique-.75&&t<T.clique+.6){ // pula no botão = o clique
    const a=T.clique-.62,m=T.clique-.33;const h1=pulo(t,a,m-.02,.55),h2=pulo(t,m+.03,T.clique,1.35);const k1=P(t,a,m-.02,E.lin),k2=P(t,m+.03,T.clique,E.lin);
    ld[2].g.updateMatrixWorld();const alvo=new THREE.Vector3(0,0,.44).applyMatrix4(ld[2].g.matrixWorld),lado=new THREE.Vector3(1.22,-.1,.1).applyMatrix4(ld[2].g.matrixWorld);const ini=lado.clone().add(new THREE.Vector3(2.2,0,.2));
    const p=ini.lerp(lado,k1).lerp(alvo,k2);const f=t-T.clique;const la=f>.24?(f-.24):0;p.y+=h1.y+h2.y-(f>0&&f<.3?.1*(1-spring(f-.2,3,.4)):0)+la*27;pose({x:p.x,y:p.y,z:p.z,r:-1.2*(1-k2)+la*9,sq:h1.sq+h2.sq+(f>0&&f<.24?.28*P(f,0,.06,E.out):0)-(la>0?.16:0),tilt:.1*(1-k2),pisca:f>0?0:b,bra:la>0?2.2:h2.y*.9,brb:la>0?2.2:h2.y*.9,e:.92});return}
  if(t>T.site+.4){ // cai em cima do SITE, depois aperta Seguir
    const a=T.site+.4,p0=CC[1]+.72+.56;const cai=clamp((t-a)/.24);const ps=T.seguir;const xs=SL[0].userData.x-.04,xb=1.07;const d=P(t,ps-.42,ps,E.lin),h=pulo(t,ps-.42,ps,1.35);const yb=CC[1]+.72-1.22+.24;const q=t-a-.24;
    const f=t-ps;const vo=P(t,ps+.3,ps+.72,E.lin),hv=pulo(t,ps+.3,ps+.72,.9);const xx=mix(mix(xs,xb,d),SL[3].userData.x+.05,vo),yy=mix(mix(p0,yb,d*d),p0,Math.sqrt(vo));const fe=t>ps+.8?Math.abs(Math.sin((t-ps-.8)*7)):0;
    pose({x:xx,y:yy+(1-cai*cai)*4+h.y*(d>0&&d<1?1:0)+hv.y*(vo>0&&vo<1?1:0)+fe*.12,z:CC[2]+mix(0,.35,d)*(1-vo)+.75*arc(t,ps+.25,ps+.72)+.5*arc(t,ps-.42,ps),r:-.12+.2*Math.sin(t*1.5)+vo*Math.PI*2,sq:(q>0?.26*Math.exp(-8*q)*Math.cos(19*q):-.12)+h.sq+hv.sq,tilt:.05*Math.sin(t*4),pisca:b,bra:.3+fe*1.4+h.y*.9,brb:.3+fe*1.4+h.y*.9,e:.62});return}
}

/* ===== câmera ===== */
// [tempo, posição, alvo]; o olhar vai de chave em chave sem parar seco
const CK=[
 [-.2,[3.4,2.4,11.0],[.1,1.75,0]],[.95,[1.2,2.0,15.0],[.1,1.2,0]],[2.25,[4.6,1.0,12.4],[.32,1.3,0]],[T.vira1-.15,[-.7,1.6,14.4],[.1,1.2,0]],[T.n1+.35,[.6,1.9,14.6],[.15,1.12,0]],[T.n3+.4,[-.5,1.5,13.6],[.15,1.2,0]],[T.loja,[-.2,1.5,13.8],[.15,1.2,0]],
 [T.loja+.85,[-1.2,2.3,17.2],[.1,1.45,0]],[T.emp1-.05,[-1.9,1.9,12.9],[.2,1.05,0]],[T.emp3+.35,[-1.0,1.6,11.6],[.4,.95,0]],[T.pula-.1,[.7,1.8,14.4],[.5,1.2,0]],[T.pula+.75,[4.2,1.9,15.6],[4.3,1.3,0]],[T.entra-.05,[BX+.2,1.7,14.2],[BX,1.2,0]],[T.branco,[BX,1.25,1.25],[BX,1.22,-2]]];
const CB=[[T.branco,[0,2.4,17.4],[0,1.1,0]],[T.laco,[1.3,2.9,16.2],[0,1.15,0]],[T.giro+.5,[-.6,3.0,15.4],[0,1.1,0]],[T.abre-.1,[.3,2.8,15.0],[.15,1.1,0]],[T.abre+.62,[.25,11.8,8.0],[.25,.55,.35]],[T.escuro-.05,[.15,11.2,6.6],[.2,.7,.2]],[T.pilha,[0,1.6,.35],[0,0,0]]];
const yq=Y3-.95;
const CD=[[T.pilha,[0,1.9,20],[0,.75,0]],[T.separa,[1.0,2.2,20.4],[0,.95,0]],[T.um-.2,[2.4,3.6,21.6],[0,.95,0]],[T.um+.42,[1.7,Y1+.9,11.9],[-.1,Y1-.92,0]],[T.dois-.1,[.6,Y1+.5,11.4],[-.1,Y1-.9,0]],[T.dois+.5,[-1.6,Y2+.8,12.2],[-.08,Y2-.92,0]],[T.tres-.1,[-.4,Y2+.5,11.6],[-.08,Y2-.9,0]],
 [T.tres+.6,[.9,Y3+4.6,11.4],[.05,Y3-.75,0]],[T.clique-.05,[.2,Y3+4.4,10.8],[.05,Y3-.62,0]],[T.balao+.35,[-.9,CC[1]+.7,13.4],[0,CC[1]-1.15,1]],[T.junta,[.7,CC[1]+.3,12.8],[0,CC[1]-1.1,1]],[T.logo+.6,[-.7,CC[1]+.2,12.0],[0,CC[1]-1.0,1]],[T.cta-.12,[.4,CC[1]+.1,11.6],[0,CC[1]-.95,1]],[T.cta+.45,[-.4,CC[1]+.5,14.4],[0,CC[1]-.06,1]],[FIM,[.5,CC[1]+.4,13.7],[0,CC[1]-.06,1]]];
function hermite(K,t){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h);const f=(g,x)=>{const m=(p,q,r)=>{if(!p||!r)return 0;const s1=(q[g][x]-p[g][x])/(q[0]-p[0]),s2=(r[g][x]-q[g][x])/(r[0]-q[0]);return s1*s2<=0?0:2*s1*s2/(s1+s2)};const m0=m(K[i-1],a,b),m1=m(a,b,K[i+2]);const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[g][x]+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*b[g][x]+(u3-u2)*h*m1};return[[0,1,2].map(x=>f(1,x)),[0,1,2].map(x=>f(2,x))]}
function camera(t){const K=t<T.branco?CK:t<T.pilha?CB:CD;const[p,q]=hermite(K,t);let bate=0;for(const [a,f] of [[T.caixa+.34,.05],[T.clique,.07],[T.emp1,.05],[T.emp2,.06],[T.emp3,.09],[T.venda,.03]])bate+=f*wob(t-a,8,10);
  cam.position.set(p[0]+.03*Math.sin(t*.9),p[1]+.03*Math.sin(t*1.3+1)+bate,p[2]);cam.up.set(0,1,0);cam.lookAt(q[0],q[1]-.24+bate,q[2]);cam.updateProjectionMatrix();
  // luz acompanha o assunto
  key.position.set(q[0]-4.5,q[1]+10,9.5);key.target.position.set(q[0],q[1]+.8,0);key.intensity=t<T.branco?760:t<T.pilha?600:680;R.rim.position.set(q[0]+6,q[1]+5,-7);R.rim.target.position.set(q[0],q[1],0);
}

const LG=legendas(fala,[
 [0,0,2,[['seu cliente',400],['clicou',900]]],[0,3,5,[['no seu',400],['site',900]]],[0,6,10,[['e ficou olhando',400],['pra isso',900]]],
 [1,0,1,[['um',400],['segundo',900]]],[1,2,2,[['dois',900]]],[1,3,3,[['três...',900]]],[1,4,5,[['foi',400],['embora',900]]],
 [2,0,3,[['site lento é',400],['loja',900]]],[2,4,7,[['com a porta',400],['emperrada',900]]],[3,0,3,[['o cliente',400],['nem bate',900]]],[3,4,7,[['ele vai no',400],['vizinho',900]]],
 [4,0,2,[['aí você fala:',400]]],[4,3,8,[['ah, mas o meu é',400],['bonito!',900]]],[5,0,4,[['caixa de presente',900],['também é',400]]],[5,5,6,[['agora',400],['abre...',900]]],[5,7,8,[['tá',400],['vazia',900]]],
 [6,0,2,[['site que',400],['vende',900]]],[6,3,6,[['tem',400],['três coisas',900],['dentro',400]],1310],[7,0,2,[['abre',400],['na hora',900]]],[8,0,4,[['diz o que você',400],['vende',900]]],[8,5,7,[['em',400],['uma frase',900]]],
 [9,0,3,[['e tem um',400],['botão',900]]],[9,4,6,[['que ninguém',400],['erra',900]]],[10,0,5,[['porque é aí que',400],['o clique',900]]],[10,6,7,[['vira',400],['conversa',900]]],[10,8,12,[['e a conversa vira',400],['venda',900]]],
 [11,0,5,[['é isso que',400],['a gente faz',900]]],[11,6,8,[['na',400],['GL12 Studios',900]]],[12,0,1,[['comenta',400]],1360],[12,2,3,[['aqui',400],['embaixo',900]]],[12,4,9,[['que eu te chamo',400],['no direct',900]]],
]);

function cenaEm(t){t=Math.max(0,t);
  const br=t>=T.branco&&t<T.pilha;bgU.branco.value=br?1:0;bgU.ganho.value=t>T.logo?1.5:1;bgU.borda.value=P(t,T.branco,T.branco+.5);bgU.base.value=t<T.branco?1-P(t,T.entra+.18,T.entra+.44):P(t,T.pilha-.1,T.pilha);if(t<1)bgU.base.value=P(t,.15,.8);chao.visible=t<T.branco;chao.position.x=t>T.pula?mix(0,BX,P(t,T.pula,T.entra)):0;chaoB.visible=br;scene.environmentIntensity=br?1.15:.85;R.hemi.intensity=br?1.1:.3;
  cenaCelular(t);cenaLoja(t);cenaCaixa(t);cenaCamadas(t);cenaMoeda(t);cenaCTA(t);atua(t);camera(t);
}
const escuroEm=t=>t>=T.branco-.12&&t<T.escuro-.02;
function desenha(t,dt,n,i){LG(R.cv,t,escuroEm(t));R.quadro(cenaEm,t,dt,n,i)}
R.cortes=[T.branco,T.pilha];window.duracao=FIM;window.tempos={...T,FIM};
window.foto=(t,n)=>{desenha(t,1/60,n,Math.round(t*60));return R.r.domElement.toDataURL('image/jpeg',.93)};
// quanto mais rápido o movimento na tela, mais instantes por quadro (rastro liso, sem 'fantasmas')
const seguidos=[cli,aparelho.obj,A.g,B.g,cx,tampa,...ld.map(l=>l.g),cap.obj,cap2.obj,...SL,cardG,bolo];
const ondeEsta=t=>{cenaEm(t);scene.updateMatrixWorld();cam.updateMatrixWorld();return seguidos.map(o=>{let v=o;while(v){if(!v.visible)return null;v=v.parent}return[[0,0,0],[1,0,0],[0,1,0]].map(p=>{const q=new THREE.Vector3(...p).applyMatrix4(o.matrixWorld).project(cam);return[q.x*540,q.y*960,q.z]})})};
function instantes(t,dt){const s=R.cortes.reduce((a,c)=>t>=c?c:a,0);const a=ondeEsta(Math.max(s,t-dt/2)),b=ondeEsta(t+dt/2);let m=0;a.forEach((p,i)=>{if(p&&b[i])p.forEach((q,k)=>{const r=b[i][k];if(Math.abs(q[2])<1&&Math.abs(r[2])<1&&Math.abs(q[0])<1100&&Math.abs(q[1])<1500)m=Math.max(m,Math.hypot(q[0]-r[0],q[1]-r[1]))})});return Math.min(16,Math.max(4,Math.ceil(m/5)))}
window.instantes=instantes;
window.quadro=(f,fps,n)=>{desenha(f/fps,1/fps,n||instantes(f/fps,1/fps),f);return R.r.domElement.toDataURL('image/jpeg',.97)};
window.pronto=true;
