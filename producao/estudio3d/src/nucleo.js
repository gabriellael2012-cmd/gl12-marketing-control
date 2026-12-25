// Núcleo do estúdio 3D: tempo -> imagem, sempre igual (nada depende do relógio do computador).
import * as THREE from 'three';
export {THREE};
export const W=1080,H=1920;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const mix=(a,b,k)=>a+(b-a)*k;
export const E={
  io:x=>x*x*x*(x*(6*x-15)+10), out:x=>1-Math.pow(1-x,4), in:x=>x*x*x, lin:x=>x,
  back:x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},
};
export const P=(t,a,b,e=E.io)=>e(clamp((t-a)/(b-a)));
// mola amortecida: 0 -> 1 com balanço natural
export const spring=(t,f=2.6,z=.42)=>{if(t<=0)return 0;const w=2*Math.PI*f,d=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))};
// tremidinha que morre: usada em batidas
export const wob=(t,f=5,k=6)=>t<=0?0:Math.sin(2*Math.PI*f*t)*Math.exp(-k*t);
export const arc=(t,a,b)=>{const x=clamp((t-a)/(b-a));return 4*x*(1-x)};
export const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};

export function criarNucleo(){
  const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  r.setPixelRatio(1); r.setSize(W,H); document.body.appendChild(r.domElement);
  r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFShadowMap; r.toneMapping=THREE.NoToneMapping; r.autoClear=false;
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(30,W/H,.05,200);
  // estúdio: caixas de luz que aparecem refletidas nos objetos
  const es=new THREE.Scene(); es.background=new THREE.Color(0x050505);
  const soft=(w,h,x,y,z,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i,i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
  soft(8,4,0,9,3,5); soft(2.2,9,-9,2,3,7); soft(1.2,9,9,3,1,6); soft(7,1.2,0,-1,-9,2); soft(5,3,3,4,9,1.1); soft(14,14,0,-9,0,.12);
  const pm=new THREE.PMREMGenerator(r); const env=pm.fromScene(es,.025).texture; scene.environment=env;
  const key=new THREE.SpotLight(0xffffff,900,60,.5,.7,2); key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-.0004; key.shadow.normalBias=.03; key.shadow.radius=4; key.shadow.camera.near=4; key.shadow.camera.far=40;
  const rim=new THREE.DirectionalLight(0xffffff,1.6); rim.position.set(6,5,-7); rim.name='rim';
  const hemi=new THREE.HemisphereLight(0xffffff,0x222222,.35);
  scene.add(key,key.target,rim,rim.target,hemi);
  // fundo: foco de luz suave no escuro ou no claro
  const bgU={branco:{value:0},foco:{value:.5},ganho:{value:1},borda:{value:1},base:{value:1},cor:{value:0},tinta:{value:new THREE.Vector3(1,1,1)}}; // cor=1 liga as cores (padrão: preto e branco)
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:bgU,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:`varying vec2 u;uniform float branco,foco,ganho,borda;uniform vec3 tinta;void main(){vec2 p=(u-vec2(.5,.62))*vec2(1.,1.35);float d=length(p);
      float e=mix(.0035,.034*ganho,exp(-d*d*7.));float c=mix(1.,mix(.99,.70,smoothstep(.25,.95,d)),borda);gl_FragColor=vec4(vec3(mix(e,c,branco))*tinta,1.);}`}));
  bg.frustumCulled=false; bg.renderOrder=-1000; scene.add(bg);

  const opt={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
  const rt=new THREE.WebGLRenderTarget(W,H,{...opt,depthBuffer:true}), acc=new THREE.WebGLRenderTarget(W,H,{...opt,type:THREE.FloatType,depthBuffer:false});
  const qcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1), quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); quad.frustumCulled=false; const qs=new THREE.Scene(); qs.add(quad);
  const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const addM=new THREE.ShaderMaterial({uniforms:{a:{value:rt.texture},k:{value:1}},vertexShader:VS,fragmentShader:'varying vec2 u;uniform sampler2D a;uniform float k;void main(){vec3 c=min(texture2D(a,u).rgb,vec3(3.));gl_FragColor=vec4(c*k,1.);}',
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation,depthTest:false,depthWrite:false,transparent:true});
  const bw=270,bh=480,b1=new THREE.WebGLRenderTarget(bw,bh,opt),b2=new THREE.WebGLRenderTarget(bw,bh,opt);
  const brM=new THREE.ShaderMaterial({uniforms:{a:{value:acc.texture}},vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:'varying vec2 u;uniform sampler2D a;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=max(texture2D(a,u+(vec2(float(i),float(j))-1.5)/vec2(1080.,1920.)).rgb-.82,0.);gl_FragColor=vec4(c/16.,1.);}'});
  const blM=new THREE.ShaderMaterial({uniforms:{a:{value:null},d:{value:new THREE.Vector2()}},vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:'varying vec2 u;uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-14;i<=14;i++){float w=exp(-float(i*i)/70.);c+=texture2D(a,u+d*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}'});
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const leg=new THREE.CanvasTexture(cv); leg.generateMipmaps=false; leg.minFilter=THREE.LinearFilter; leg.colorSpace=THREE.NoColorSpace;
  const fim=new THREE.ShaderMaterial({uniforms:{a:{value:acc.texture},g:{value:b1.texture},l:{value:leg},s:{value:0},b:bgU.branco,ba:bgU.base,cor:bgU.cor},vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:`
    varying vec2 u;uniform sampler2D a,l,g;uniform float s,b,ba,cor;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+s*.731)*43758.5453);}
    vec3 px(vec2 p){return texture2D(a,p).rgb;}
    void main(){vec3 c=px(u);
      c+=texture2D(g,u).rgb*.34*(1.-b);
      if(cor>.5){vec3 q=c;q=mix(q,.72+.28*(1.-exp(-(q-.72)/.28)),step(.72,q));q=mix(1.055*pow(max(q,0.),vec3(1./2.4))-.055,q*12.92,step(q,vec3(.0031308)));q=mix(q,smoothstep(0.,1.,q),.20*(1.-b));q*=1.-.86*ba*(1.-b)*smoothstep(.37,.25,u.y);
        vec4 e=texture2D(l,u);q=mix(q,e.rgb,e.a);q+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(q,1.);return;}
      float y=dot(c,vec3(.2126,.7152,.0722));            // preto e branco de verdade
      y=y<.72?y:.72+.28*(1.-exp(-(y-.72)/.28));           // brilho sem estourar
      y=y<=.0031308?y*12.92:1.055*pow(y,1./2.4)-.055;
      y=mix(y,smoothstep(0.,1.,y),.22*(1.-b));             // contraste
      y*=1.-.93*ba*(1.-b)*smoothstep(.40,.265,u.y);     // o pé da tela escurece para a legenda respirar
      vec4 t=texture2D(l,u);y=mix(y,t.a>0.?t.r:0.,t.a);
      y+=(h(gl_FragCoord.xy)-.5)*.014;                     // grão fino: evita faixas no degradê
      gl_FragColor=vec4(vec3(y),1.);}`});
  leg.premultiplyAlpha=false;
  return {r,scene,cam,key,rim,hemi,bgU,cv,leg,
    cortes:[],quadro(render,t,dt,n,idx){ const ca=Math.max(-1,...this.cortes.filter(c=>c<=t)),cb=Math.min(1e9,...this.cortes.filter(c=>c>t))-1e-4; // n instantes por quadro = desfoque de movimento + bordas lisas + sombra macia
      r.setRenderTarget(acc); r.setClearColor(0,1); r.clear();
      for(let i=0;i<n;i++){const o=(i+.5)/n-.5; render(Math.min(cb,Math.max(ca,t+o*dt)));
        const jx=(i+.5)/n-.5, jy=((i*0.618034)%1)-.5; cam.setViewOffset(W,H,jx,jy,W,H);
        const la=i*2.4,lr=.32*Math.sqrt((i+.5)/n); key.position.x+=Math.cos(la)*lr; key.position.y+=Math.sin(la)*lr;
        r.setRenderTarget(rt); r.clear(); r.render(scene,cam);
        addM.uniforms.k.value=1/n; quad.material=addM; r.setRenderTarget(acc); r.render(qs,qcam);}
      quad.material=brM; r.setRenderTarget(b1); r.render(qs,qcam); quad.material=blM;
      for(const e of [1,2.4]){blM.uniforms.a.value=b1.texture;blM.uniforms.d.value.set(e/bw,0);r.setRenderTarget(b2);r.render(qs,qcam);blM.uniforms.a.value=b2.texture;blM.uniforms.d.value.set(0,e/bh);r.setRenderTarget(b1);r.render(qs,qcam);}
      leg.needsUpdate=true; fim.uniforms.s.value=idx%997; quad.material=fim; r.setRenderTarget(null); r.render(qs,qcam);
    }};
}

/* ---------- materiais ---------- */
export const M={
  metal:(c=0x8a8a8a,ro=.24)=>new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:ro}),
  preto:(ro=.32)=>new THREE.MeshPhysicalMaterial({color:0x0b0b0b,roughness:ro,clearcoat:.6,clearcoatRoughness:.2}),
  cinza:(c=0x3a3a3a,ro=.55)=>new THREE.MeshStandardMaterial({color:c,roughness:ro}),
  branco:(ro=.45)=>new THREE.MeshStandardMaterial({color:0xcdcdcd,roughness:ro}),
  luz:(i=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(i,i,i)}),
};
export const malha=(g,m,s=true)=>{const x=new THREE.Mesh(g,m);x.castShadow=s;x.receiveShadow=s;return x};
export const grupo=(...f)=>{const g=new THREE.Group();f.forEach(x=>g.add(x));return g};

/* ---------- formas que se transformam ---------- */
const N=320,K=7;
export function contorno(path){const p=path.getSpacedPoints(N).slice(0,N);return p.map(v=>[v.x,v.y])}
export const fRet=(w,h,r)=>{const s=new THREE.Path(),a=w/2,b=h/2;s.moveTo(a,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,1.5*Math.PI,2*Math.PI);s.lineTo(a,0);return contorno(s)};
export const fCirc=r=>{const s=new THREE.Path();s.absarc(0,0,r,0,2*Math.PI);return contorno(s)};
export const fBalao=(w,h,r,lado=-1)=>{const s=new THREE.Path(),a=w/2,b=h/2;s.moveTo(a,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);
  if(lado<0){s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b-.02,-a-.05,-b-.36);s.quadraticCurveTo(-a+.38,-b-.28,-a+.62,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,1.5*Math.PI,2*Math.PI);}
  else{s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI);s.lineTo(a-.62,-b);s.quadraticCurveTo(a-.38,-b-.28,a+.05,-b-.36);s.quadraticCurveTo(a,-b-.02,a,-b+r);}
  s.lineTo(a,0);return contorno(s)};
export const lerpF=(a,b,k)=>a.map((p,i)=>[mix(p[0],b[i][0],k),mix(p[1],b[i][1],k)]);
export class Peca{ // placa 3D com quina arredondada cujo contorno pode mudar a cada quadro
  constructor(mat,frente){
    const R=2*K,vn=R*N;this.pos=new Float32Array(vn*3);this.nor=new Float32Array(vn*3);const ix=[];
    for(let k=0;k<R-1;k++)for(let i=0;i<N;i++){const j=(i+1)%N,a=k*N+i,b=k*N+j,c=(k+1)*N+i,d=(k+1)*N+j;ix.push(a,b,d,a,d,c)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(this.nor,3));g.setIndex(ix);
    const cap=(s)=>{const p=new Float32Array((N+1)*3),n=new Float32Array((N+1)*3),x=[];for(let i=0;i<=N;i++)n[i*3+2]=s;for(let i=0;i<N;i++){const j=(i+1)%N;s>0?x.push(N,i,j):x.push(N,j,i)}
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setAttribute('normal',new THREE.BufferAttribute(n,3));q.setIndex(x);return q};
    this.g=g;this.cf=cap(1);this.cb=cap(-1);this.lado=malha(g,mat);this.f=malha(this.cf,frente||mat);this.b=malha(this.cb,mat);
    this.obj=grupo(this.lado,this.f,this.b);this.obj.traverse(o=>o.frustumCulled=false);
  }
  forma(pt,d=.2,b=.06){
    const n=[];for(let i=0;i<N;i++){const a=pt[(i+N-1)%N],c=pt[(i+1)%N];let x=c[1]-a[1],y=a[0]-c[0];const l=Math.hypot(x,y)||1;n.push([x/l,y/l])}
    b=Math.min(b,d/2-.001);
    for(let k=0;k<2*K;k++){const fr=k>=K,a=fr?(k-K)/(K-1)*Math.PI/2:(1-k/(K-1))*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a),ins=b*(1-ca),z=(fr?1:-1)*(d/2-b+b*sa);
      for(let i=0;i<N;i++){const o=(k*N+i)*3;this.pos[o]=pt[i][0]-n[i][0]*ins;this.pos[o+1]=pt[i][1]-n[i][1]*ins;this.pos[o+2]=z;this.nor[o]=n[i][0]*ca;this.nor[o+1]=n[i][1]*ca;this.nor[o+2]=(fr?1:-1)*sa;}}
    for(const [g,s] of [[this.cf,1],[this.cb,-1]]){const p=g.attributes.position.array;let cx=0,cy=0;for(let i=0;i<N;i++){p[i*3]=pt[i][0]-n[i][0]*b;p[i*3+1]=pt[i][1]-n[i][1]*b;p[i*3+2]=s*d/2;cx+=p[i*3];cy+=p[i*3+1]}
      p[N*3]=cx/N;p[N*3+1]=cy/N;p[N*3+2]=s*d/2;g.attributes.position.needsUpdate=true}
    this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true;return this;
  }
}
/* ---------- textos como etiquetas ---------- */
export function pintar(w,h,desenhar,esc=1){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const tx=new THREE.CanvasTexture(c);tx.anisotropy=8;tx.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w/200*esc,h/200*esc),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));let ult=null;
  m.userData.pinta=(...a)=>{const k=JSON.stringify(a);if(k===ult)return;ult=k;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);desenhar(x,w,h,...a);tx.needsUpdate=true};m.userData.pinta();return m}
export const letra=(x,p,s,cor='#fff',al='center')=>{x.font=`${p} ${s}px Inter`;x.letterSpacing=`${-.045*s}px`;x.fillStyle=cor;x.textAlign=al;x.textBaseline='middle'};
