// Abertura em 3D: o G da GL12 com os trabalhos flutuando em volta. A rolagem leva a câmera por dentro do G.
import * as T from 'three';
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,tela=document.getElementById('cena'),raiz=document.documentElement;
try{
const G=await fetch('marca/g.json').then(r=>r.json());
const R=new T.WebGLRenderer({canvas:tela,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NoToneMapping;
const cena=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,80),lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,sai=x=>1-Math.pow(1-x,4),suave=x=>x*x*(3-2*x);
/* fundo: azul da marca com feixes de luz; escurece no mergulho */
const fundo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:0},k:{value:0},a:{value:1},c:{value:new T.Vector2(.5,.6)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
fragmentShader:`varying vec2 v;uniform float t,k,a;uniform vec2 c;float r(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 d=(v-c)*vec2(a,1.);float g=length(d);vec3 A=vec3(.20,.42,1.),B=vec3(.043,.29,.992),C=vec3(.015,.13,.62);vec3 q=mix(A,B,smoothstep(0.,.55,g));q=mix(q,C,smoothstep(.55,1.25,g+(1.-v.y)*.25));
float s=v.x*a+v.y*.55;for(int i=0;i<4;i++){float f=float(i);float x=fract(s*.42+f*.27+t*(.008+.004*f));q+=vec3(.30,.42,.6)*.12*smoothstep(.0,.09,x)*smoothstep(.2,.09,x);}
vec3 I=vec3(.0275,.043,.094);q=mix(q,I,smoothstep(0.,1.,k*1.5-(1.-g)*.35));gl_FragColor=vec4(q+(r(gl_FragCoord.xy)-.5)/160.,1.);}`}));fundo.frustumCulled=false;fundo.renderOrder=-10;cena.add(fundo);
/* reflexos de estúdio, sem arquivo externo */
{const e=new T.Scene();e.background=new T.Color('#6f98ff');const cx=(c,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};cx(new T.Color(2.2,2.2,2.2),-5,5,4,5,3);cx(new T.Color(1.4,1.7,2.6),6,2,3,2,7);cx('#0632c8',0,-6,0,14,14);const p=new T.PMREMGenerator(R);cena.environment=p.fromScene(e,.05).texture}
const sol=new T.DirectionalLight('#fff',1.15);sol.position.set(-6,6,5);cena.add(sol,new T.AmbientLight('#e6edff',1.35));
/* o G */
const f=new T.Shape(G.map(([a,b])=>new T.Vector2(a,b))),geo=new T.ExtrudeGeometry(f,{depth:.17,bevelEnabled:true,bevelThickness:.018,bevelSize:.012,bevelSegments:4,curveSegments:4});geo.translate(0,0,-.085);
const g=new T.Mesh(geo,[new T.MeshPhysicalMaterial({color:'#f7f9ff',roughness:.4,clearcoat:.35,clearcoatRoughness:.25,envMapIntensity:.16,emissive:'#ffe9d8',emissiveIntensity:.22}),new T.MeshPhysicalMaterial({color:'#3f74ff',roughness:.25,metalness:.2,envMapIntensity:.8})]);
const conj=new T.Group();conj.add(g);cena.add(conj);
/* cartões */
const placa=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const o=new T.ShapeGeometry(s,8),p=o.attributes.position,u=o.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-x)/w,(p.getY(i)-y)/h);return o};
const pe=placa(.9,1.6,.09),la=placa(1.76,1.1,.08),carga=new T.TextureLoader(),movel=innerWidth<=860;
const LEVE=!!window.GL12?.leve,LISTA=[['puff-trend',-2.0,1.15,-1.5,1],['site-deluxe',2.05,1.45,-1.9,0,1],['ponto',2.15,-.75,.15,1],['site-lento',-1.55,-1.15,-.6,1],['site-essencial',-3.2,1.0,-3.6,0,1],['puff-por-dentro',.15,2.15,-3.0,0],['site-extra',.9,-2.0,-2.4,0,1],['caso-aberto',3.65,.25,-3.4,0],['truques',.1,-2.75,-3.8,0],['entrega-prodiet',-3.0,2.5,-4.6,0]];
const vids=[],cart=LISTA.filter(l=>!(window.GL12?.sem||[]).includes(l[0])).slice(0,LEVE?(movel?5:7):movel?8:10).map(([id,x,y,z,mv,deitado],i)=>{const tx=carga.load(`midia/${id}.webp`);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const m=new T.Mesh(deitado?la:pe,new T.MeshBasicMaterial({map:tx,transparent:true,side:T.DoubleSide}));m.userData={x,y,z,i};
 if(mv&&!calmo&&(!movel||i<3)&&!(LEVE&&movel)){const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none'});v.src=`midia/${id}-previa.mp4`;vids.push(v);v.addEventListener('playing',()=>{const w=new T.VideoTexture(v);w.colorSpace=T.SRGBColorSpace;m.material.map=w;m.material.needsUpdate=true},{once:true})}conj.add(m);return m});
let W=0,H=0,ex=0,mx=0,my=0,px=0,py=0;
function mede(){const w=tela.clientWidth,h=tela.clientHeight;if(w===W&&h===H)return;W=w;H=h;R.setPixelRatio(Math.min(devicePixelRatio,LEVE?1.5:w<=860?1.5:2));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();fundo.material.uniforms.a.value=w/h}
addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}},{passive:true});
const t0=performance.now();let vis=true;new IntersectionObserver(e=>{vis=e[0].isIntersecting;vids.forEach(v=>vis?v.play().catch(()=>{}):v.pause())}).observe(document.getElementById('topo'));
function pinta(agora){requestAnimationFrame(pinta);if(!vis||document.hidden)return;mede();const t=calmo?9:(agora-t0)/1000,p=calmo?0:(window.pTopo||0),n=sai(lim((t-.15)/1.5)),em=W<=860,d=suave(lim((p-.04)/.86));
 px+=(mx-px)*.05;py+=(my-py)*.05;
 // onde o conjunto fica: à direita no computador, no alto no celular
 const bx=em?0:lim(W/H*.72,.5,1.45)+(LEVE?.45:0),by=em?1.02:.28,esc=em?lim(W/H*2.75,1.15,2.1):2.35;
 conj.position.set(mix(bx,0,d),mix(by,0,d),0);
 g.scale.setScalar(esc*mix(.3,1,n));g.rotation.set(mix(.1,0,d)+py*.09,mix(-2.7,-.42,n)*(1-d)+px*.22*(1-d)+Math.sin(t*.6)*.07*(1-d),mix(.35,0,n));
 // o vão do G fica perto do centro: a câmera entra por ele
 const vx=-.055*esc,vy=.015*esc;cam.position.set(mix(px*.25,vx,d),mix(-py*.18,vy,d),mix(8.4,.12,Math.pow(d,1.25)));cam.lookAt(cam.position.x*(1-d*.0)*mix(.4,1,d),cam.position.y*mix(.4,1,d),-6);
 const k=em?.62:1;cart.forEach(m=>{const{x,y,z,i}=m.userData,c=sai(lim((t-.3-i*.07)/1.5)),ab=1+d*1.25;m.position.set(x*k*ab*mix(.25,1,c)+px*(z+2)*.06,(y*k*(em?1.02:1)*mix(.25,1,c)+Math.sin(t*.7+i*1.9)*.07)*ab,mix(-14,z,c)+d*(5.5+z*.3));m.rotation.set(Math.sin(t*.5+i)*.06-py*.1,-x*.13+px*.16+Math.sin(t*.4+i*2)*.05,Math.sin(i*2.4)*.09);m.scale.setScalar(k);m.material.opacity=c*(1-lim((d-.45)/.4))});
 const u=fundo.material.uniforms;u.t.value=t;u.k.value=suave(lim((p-.5)/.42));u.c.value.set(mix(em?.5:.66,.5,d),mix(em?.7:.58,.5,d));R.render(cena,cam)}
window.heroi={R,cart,g};requestAnimationFrame(pinta);
}catch(e){console.warn('Abertura 3D indisponível:',e);raiz.classList.add('sem3d')}
