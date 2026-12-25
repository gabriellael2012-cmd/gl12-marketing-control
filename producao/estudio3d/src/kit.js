// Kit comum dos vídeos 3D: peças, personagem, câmera, chamada final e saída dos quadros.
import {THREE,W,H,clamp,mix,E,P,spring,wob,arc,rnd,criarNucleo,M,malha,grupo,Peca,fRet,fCirc,fBalao,lerpF,pintar,letra} from './nucleo.js';
import {legendas} from './legendas.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
export * from './nucleo.js';
const j=u=>fetch(u).then(r=>r.json());
export const V=new URLSearchParams(location.search).get('v');
export const fala=await j(`public/${V}/fala.json`),gpts=await j('public/g.json');
fala.linhas.forEach(l=>{const w=l.words,i=w.findIndex(x=>x.w==='GL');if(i>=0){w[i]={w:'GL12',s:w[i].s,e:w[i+1].e};w.splice(i+1,1)}});
await Promise.all(['400 40px Inter','900 40px Inter'].map(f=>document.fonts.load(f)));
const F9=new FontLoader().parse(await j('public/letras.json'));
export const L=(l,i)=>fala.linhas[l].words[i].s, Le=(l,i)=>fala.linhas[l].words[i].e;
export const R=criarNucleo(),{scene,cam,key,bgU}=R;
export const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);

/* apoio */
export const txt3=(s,size,depth,mat,bev=.02)=>{const g=new TextGeometry(s,{font:F9,size,depth,curveSegments:10,bevelEnabled:bev>0,bevelSize:bev*.7,bevelThickness:bev,bevelSegments:4});g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.max.x+b.min.x)/2,-(b.max.y+b.min.y)/2,-(b.max.z+b.min.z)/2);const m=malha(g,mat);m.userData.w=b.max.x-b.min.x;m.userData.h=b.max.y-b.min.y;return m};
export const caixaR=(w,h,d,r,mat)=>malha(new RoundedBoxGeometry(w,h,d,5,r),mat);
export const vis=(o,v)=>{o.visible=v;return v};
export const cena=()=>{const g=new THREE.Group();scene.add(g);return g};
export const esc=(o,k)=>{o.scale.setScalar(Math.max(.0001,k));o.visible=k>.001};
export const aro=(f,r,tb)=>new THREE.TorusGeometry(r,tb,20,140,f*Math.PI*2);
export const cil=(r1,r2,h,mat,n=56)=>malha(new THREE.CylinderGeometry(r1,r2,h,n),mat);
export const bola=(r,mat,s=true)=>malha(new THREE.SphereGeometry(r,32,24),mat,s);
export const caps=(r,h,mat)=>malha(new THREE.CapsuleGeometry(r,h,8,22),mat);
export const extr=(pts,d,mat,bev=.02)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:4});g.translate(0,0,-d/2);return malha(g,mat)};
const m1=v3(0,1,0),d0=v3();
export const ligar=(m,a,b)=>{d0.subVectors(b,a);const l=d0.length();m.position.copy(a).addScaledVector(d0,.5);m.quaternion.setFromUnitVectors(m1,d0.normalize());return l};
/* chão */
export const chao=new THREE.Mesh(new THREE.PlaneGeometry(26,20),new THREE.MeshStandardMaterial({color:0x181818,roughness:.6,transparent:true,depthWrite:false,envMapIntensity:.35}));
chao.material.alphaMap=pintar(512,512,x=>{x.fillStyle='#000';x.fillRect(0,0,512,512);const g=x.createRadialGradient(256,256,10,256,256,256);[[0,'#fff'],[.18,'#a8a8a8'],[.36,'#3c3c3c'],[.55,'#0e0e0e'],[.75,'#000']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,512,512)}).material.map;
chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;chao.renderOrder=-900;scene.add(chao);
export const chaoB=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.34}));chaoB.rotation.x=-Math.PI/2;chaoB.receiveShadow=true;chaoB.renderOrder=-899;scene.add(chaoB);
export function fundo(claro,{base=1,borda=1,ganho=1,piso=true}={}){bgU.branco.value=claro?1:0;bgU.base.value=claro?0:base;bgU.borda.value=borda;bgU.ganho.value=ganho;chao.visible=!claro&&piso;chaoB.visible=claro&&piso;scene.environmentIntensity=claro?1.15:.85;R.hemi.intensity=claro?1.1:.3}

/* pulo com antecipação, voo e amassada na chegada */
export const pulo=(t,a,b,h)=>{if(t<a-.14||t>b+.45)return{y:0,sq:0};if(t<a)return{y:0,sq:.2*E.io((t-a+.14)/.14)};if(t<b){const k=(t-a)/(b-a);return{y:h*4*k*(1-k),sq:-.14*Math.sin(Math.PI*k)+.2*(1-clamp(k*6))}};return{y:0,sq:.24*Math.exp(-9*(t-b))*Math.cos(20*(t-b))}};
export const pisca=t=>((t*.43)%1)>.955?1:0;
const poMat=[...Array(18)].map(()=>new THREE.MeshStandardMaterial({color:0xd8d8d8,roughness:1,transparent:true,depthWrite:false}));const po=poMat.map(m=>{const x=new THREE.Mesh(new THREE.IcosahedronGeometry(.13,2),m);scene.add(x);return x});
export function poeira(t,t0,x=0,z=0,{dir=0,n=18,y=0,esp=.7,dur=.7}={}){const k=(t-t0)/dur;po.forEach((p,i)=>{const on=k>0&&k<1&&i<n;p.visible=on;if(!on)return;const a=rnd(i)*6.28,s=E.out(k);p.position.set(x+(Math.cos(a)*esp*(.5+rnd(i+9))-dir*1.1*rnd(i+3))*s,y+.1+.5*rnd(i+5)*s,z+Math.sin(a)*esp*.7*s);p.scale.setScalar((.4+1.3*rnd(i+7))*(.3+s)*(1-k*.35));poMat[i].opacity=.55*(1-k)*(1-k)})}

/* personagem da GL12 Studios (só aparece nos vídeos da Studios) */
export function boneco(){
  const g=new THREE.Group(),corpo=new THREE.Group(),mat=new THREE.MeshPhysicalMaterial({color:0xd6d6d6,roughness:.42,clearcoat:.4,clearcoatRoughness:.3}),pt=new THREE.MeshPhysicalMaterial({color:0x080808,roughness:.2,clearcoat:1});
  const perfil=[];for(let i=0;i<=40;i++){const a=i/40;const y=a*1.02;const r=.31*Math.pow(Math.sin(Math.PI*clamp(.06+a*.94)),.42)*(1-.16*a);perfil.push(new THREE.Vector2(i===40?0:Math.max(.001,r),y+.1))}
  corpo.add(malha(new THREE.LatheGeometry(perfil,48),mat));
  const olhos=new THREE.Group();for(const s of [-1,1]){const o=malha(new THREE.SphereGeometry(.052,20,16),pt,false);o.position.set(s*.105,.79,.262);o.scale.set(.85,1.35,.5);olhos.add(o);const b=malha(new THREE.SphereGeometry(.015,8,8),M.luz(1.2),false);b.position.set(s*.105+.018,.825,.292);olhos.add(b)}corpo.add(olhos);
  const br=[-1,1].map(s=>{const a=new THREE.Group();const m=malha(new THREE.CapsuleGeometry(.052,.2,6,14),mat);m.position.y=-.13;a.add(m);a.position.set(s*.285,.56,.02);corpo.add(a);return a});
  const pes=[-1,1].map(s=>{const p=malha(new THREE.SphereGeometry(.105,20,14),pt);p.scale.set(.9,.62,1.25);p.position.set(s*.13,.065,.04);g.add(p);return p});
  g.add(corpo);scene.add(g);
  g.userData.pose=({x=0,y=0,z=0,r=0,rz=0,sq=0,tilt=0,frente=0,pisca=0,olho=0,bra=0,brb=0,passo=0,e=1})=>{g.visible=true;g.position.set(x,y,z);g.rotation.set(0,r,rz);g.scale.setScalar(e);
    corpo.scale.set(1+sq*.45,1-sq,1+sq*.45);corpo.rotation.set(frente,0,tilt);corpo.position.y=Math.abs(passo)*.03;olhos.children.forEach((o,i)=>{if(i%2===0)o.scale.y=1.35*(1-.92*pisca);else o.visible=pisca<.4});olhos.position.y=olho*.05;
    br[0].rotation.set(0,0,-.28-bra);br[1].rotation.set(0,0,.28+brb);pes[0].position.y=.065+Math.max(0,passo)*.1;pes[1].position.y=.065+Math.max(0,-passo)*.1};
  return g}

/* moeda/medalha com o G; anel com ponto = Consulting */
export function gLogo(esc,mat){const s=new THREE.Shape(gpts.map(p=>new THREE.Vector2(p[0]*esc,p[1]*esc)));return malha(new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.012,bevelThickness:.022,bevelSegments:4}),mat)}

/* chamada final: palavra em 3D, seta, cartão com o @ e Seguir -> Seguindo */
export function chamada({palavra,HD,larg=3.0,alt=1.0,claro=false,cor=0,cy=0,z=0,T}){
  const G=cena(),n0=palavra.length;const SL=[...palavra].map(ch=>{const m=txt3(ch,1,.34,claro?new THREE.MeshPhysicalMaterial({color:0x101010,roughness:.32,clearcoat:.6}):new THREE.MeshPhysicalMaterial({color:0xc2c2c2,roughness:.34,clearcoat:.5}),.05);const g=grupo(m);g.userData.w=m.userData.w;m.position.y=(m.userData.h-.76)/2*(/[ÇQ]/.test(ch)?-1:/[ÃÊÉÕ]/.test(ch)?1:0);G.add(g);return g});
  const gap=.13;let tot=SL.reduce((a,m)=>a+m.userData.w,0)+gap*(n0-1);const k0=Math.min(alt,larg/tot);let x=-tot/2;SL.forEach(m=>{m.userData.x=(x+m.userData.w/2)*k0;x+=m.userData.w+gap});
  const seta=extr([[-.11,.34],[.11,.34],[.11,0],[.3,0],[0,-.34],[-.3,0],[-.11,0]],.1,claro?M.preto(.3):M.branco(.3),.03);G.add(seta);
  const card=new Peca(M.metal(0x555555,.3),M.cinza(0x141414,.4)),cardG=grupo(card.obj);G.add(cardG);card.forma(fRet(3.3,.72,.36),.14,.045);
  const hdl=pintar(430,80,(x,w,h,n=0,c=0)=>{letra(x,400,46,'#fff','left');const s=HD.slice(0,n);x.fillText(s,6,h/2+2);if(c)x.fillRect(12+x.measureText(s).width,16,4,48)},.92);hdl.position.set(-.5,0,.08);cardG.add(hdl);
  const bot=new Peca(M.cinza(0xf2f2f2,.35)),botG=grupo(bot.obj);cardG.add(botG);const FS=fRet(1.0,.46,.225);const btx=pintar(230,80,(x,w,h,s=0)=>{letra(x,900,s?39:44,s||cor?'#fff':'#0b0b0b');x.fillText(s?'Seguindo':'Seguir',w/2,h/2+2)},.82);botG.add(btx);botG.position.set(1.07,0,.11);
  const o={G,SL,cardG,k0,yCard:cy-1.22,yTopo:cy+.36*k0,upd(t){if(!vis(G,t>=T.cta))return;
    SL.forEach((m,i)=>{const a=T.site+i*T.dl,k=clamp((t-a)/.22),q=t-a-.22;m.visible=k>0;const cl=(o.batida?wob(t-o.batida,5,8)*.05:0);m.position.set(m.userData.x,mix(4.2,0,k*k)+cy+(q>0?.16*arc(q,0,.2)*k0:0)-cl,z);const s=q>0?wob(q+.02,4.4,8)*.2:-.12*k;m.scale.set((1+s*.6)*k0,(1-s)*k0,k0);m.rotation.set(0,-.18+.1*Math.sin(t*1.4+i*.35)+(1-k)*1.2,(1-k)*.4)});
    const ss=spring(t-T.seta+.05,2.4,.42)*(1-P(t,T.card-.12,T.card+.1,E.in));esc(seta,ss);seta.position.set(0,cy-1.0-.13*Math.abs(Math.sin((t-T.seta)*7)),z+.1);seta.rotation.y=Math.sin((t-T.seta)*3.5)*.5;
    const c=spring(t-T.card,1.5,.55);cardG.visible=c>.01;const ap=arc(t,T.seguir-.05,T.seguir+.16);cardG.position.set(0,cy-1.22-(1-c)*1.6-.05*ap,z+.1);cardG.rotation.set((1-c)*-1.2+.03*Math.sin(t*1.7),.06*Math.sin(t*1.2),-.03*ap);cardG.scale.setScalar(Math.max(.01,c));
    const n=Math.floor(P(t,T.digitaA,T.digitaA+.75,E.lin)*HD.length);hdl.userData.pinta(n,t<T.seguir&&Math.floor(t*4)%2?1:0);
    const p=t-T.seguir,s=p>.06;bot.forma(FS,.12*(1-ap*.6)+.02,.045);if(cor&&!s)bot.lado.material.color.set(cor);else bot.lado.material.color.setScalar(s?.045:.88);btx.userData.pinta(s?1:0);btx.position.z=.09-ap*.04;botG.scale.setScalar(1+.1*wob(p-.06,3.6,6)-ap*.08)}};
  return o}

/* câmera: curva suave que passa por chaves [tempo, posição, alvo] */
export function hermite(K,t){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h);const f=(g,x)=>{const m=(p,q,r)=>{if(!p||!r)return 0;const s1=(q[g][x]-p[g][x])/(q[0]-p[0]),s2=(r[g][x]-q[g][x])/(r[0]-q[0]);return s1*s2<=0?0:2*s1*s2/(s1+s2)};const m0=m(K[i-1],a,b),m1=m(a,b,K[i+2]);const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[g][x]+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*b[g][x]+(u3-u2)*h*m1};return[[0,1,2].map(x=>f(1,x)),[0,1,2].map(x=>f(2,x))]}
export function camera(t,trechos,batidas=[],luz=680){let K=trechos[0];for(const k of trechos)if(t>=k[0][0])K=k;const[p,q]=hermite(K,t);let b=0;for(const [a,f] of batidas)b+=f*wob(t-a,8,10);
  cam.position.set(p[0]+.03*Math.sin(t*.9),p[1]+.03*Math.sin(t*1.3+1)+b,p[2]);cam.up.set(0,1,0);cam.lookAt(q[0],q[1]-.24+b,q[2]);cam.updateProjectionMatrix();
  key.position.set(q[0]-4.5,q[1]+10,9.5);key.target.position.set(q[0],q[1]+.8,0);key.intensity=luz;R.rim.position.set(q[0]+6,q[1]+5,-7);R.rim.target.position.set(q[0],q[1],0)}

/* saída */
export function publicar({T,FIM,cenaEm,leg,cortes=[],escuro=()=>false,seguidos=[]}){
  const LG=legendas(fala,leg);R.cortes=cortes;window.duracao=FIM;window.tempos={...T,FIM};
  const desenha=(t,dt,n,i)=>{LG(R.cv,t,escuro(t));R.quadro(x=>cenaEm(Math.max(0,x)),t,dt,n,i)};
  window.foto=(t,n)=>{desenha(t,1/60,n,Math.round(t*60));return R.r.domElement.toDataURL('image/jpeg',.93)};
  const onde=t=>{cenaEm(Math.max(0,t));scene.updateMatrixWorld();cam.updateMatrixWorld();return seguidos.map(o=>{let v=o;while(v){if(!v.visible)return null;v=v.parent}return[[0,0,0],[1,0,0],[0,1,0]].map(p=>{const q=v3(...p).applyMatrix4(o.matrixWorld).project(cam);return[q.x*540,q.y*960,q.z]})})};
  const inst=(t,dt)=>{const s=cortes.reduce((a,c)=>t>=c?c:a,0),a=onde(Math.max(s,t-dt/2)),b=onde(t+dt/2);let m=0;a.forEach((p,i)=>{if(p&&b[i])p.forEach((q,k)=>{const r=b[i][k];if(Math.abs(q[2])<1&&Math.abs(r[2])<1&&Math.abs(q[0])<1100&&Math.abs(q[1])<1500)m=Math.max(m,Math.hypot(q[0]-r[0],q[1]-r[1]))})});return Math.min(16,Math.max(4,Math.ceil(m/5)))};
  window.instantes=inst;window.quadro=(f,fps,n)=>{desenha(f/fps,1/fps,n||inst(f/fps,1/fps),f);return R.r.domElement.toDataURL('image/jpeg',.97)};window.pronto=true}
