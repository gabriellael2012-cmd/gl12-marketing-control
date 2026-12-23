// Puff em formato de pera (encosto alto, assento afundado, gomos com costura dupla), todo por função: dá para amassar, abrir e moldar.
import {THREE,clamp,mix,E,rnd,malha,M,v3,caixaR} from './kit.js';
const A=132,B=74,G=6; // voltas, alturas, gomos
const n3=(x,y)=>Math.sin(x*1.7+Math.sin(y*2.3)*1.4)*Math.cos(y*1.9+x*.7);
// ponto da superfície: a = ângulo (0 = frente), b = altura 0..1
export function ponto(a,b,q,o){
  const c=Math.cos(a),s=Math.sin(a),fr=Math.max(0,c);
  // base chata, barriga larga embaixo, corpo que afina devagar até a 'tampinha' do encosto
  let r,y;if(b<.08){const u=b/.08;r=.92*Math.sin(u*Math.PI/2);y=.03*u*u}
  else if(b<.30){const u=(b-.08)/.22;r=mix(.92,1.24,Math.sin(u*Math.PI/2));y=.03+.60*(1-Math.cos(u*Math.PI/2))*.75+.18*u}
  else{const u=(b-.30)/.70,v=Math.min(1,u/.955);r=1.24*(.20+.80*(1-Math.pow(v,1.95)));y=.66+2.08*Math.pow(u,.94);if(u>.955){const w=(u-.955)/.045;r*=Math.sqrt(Math.max(0,1-w*w));y=.66+2.08*Math.pow(.955,.94)+.085*Math.sin(w*Math.PI/2)}}
  let x=s*r*1.04,z=c*r;
  z-=.62*Math.pow(clamp((b-.2)/.8),1.5);                                       // encosto inclinado para trás
  const as=q.assento;                                               // assento: afunda na frente, entre .35 e .75
  const w=Math.pow(fr,1.6)*Math.exp(-Math.pow((b-.55)/.17,2));z-=.62*as*w*(1.1-Math.abs(s)*.6);y-=.42*as*w;
  const bj=Math.pow(fr,.8)*Math.exp(-Math.pow((b-.27)/.13,2));z+=.20*as*bj;  // beirada da frente
  const br=Math.pow(Math.abs(s),3)*Math.exp(-Math.pow((b-.42)/.13,2));x+=Math.sign(s)*.10*as*br; // 'braços'
  if(q.peso>0){const k=q.peso;const f=1-.40*k;y*=f;const inc=1+.30*k*Math.sin(Math.PI*clamp(b*.95+.12));x*=inc;z=z*inc+.18*k*b;const top=Math.exp(-Math.pow((1-b)/.35,2));y=Math.min(y,mix(9,1.42,clamp(k*1.3))+.10*(1-top))} // esmagado por cima
  // gomos: a costura entra um pouco; rugas saem dela
  const ga=((a/(2*Math.PI)*G)%1+1)%1,dg=Math.min(ga,1-ga);const cs=Math.exp(-Math.pow(dg/.045,2));const ru=(.022+.034*as*w+.035*q.peso)*n3(a*9,b*15)*(.35+Math.exp(-dg*5))+.010*n3(a*23+3,b*31);
  const e=-.045*cs*Math.sin(Math.PI*clamp(b))+ru*Math.sin(Math.PI*clamp(b*1.05));const l=Math.hypot(x,z)||1;x+=x/l*e;z+=z/l*e;
  if(q.murcho>0){const m=q.murcho;y*=1-.55*m*b;x*=1+.12*m;z*=1+.12*m;y+=.05*m*n3(a*5,b*9)*b}
  o.set(x,y,z);return o}
export const matCouro=(c=0xbdbdbd)=>{const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const g=90+rnd(i)*90|0;x.fillStyle=`rgba(${g},${g},${g},.55)`;x.beginPath();x.arc(rnd(i+.3)*512,rnd(i+.7)*512,1+rnd(i+.9)*2.6,0,7);x.fill()}const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16,9);
  return new THREE.MeshPhysicalMaterial({color:c,roughness:.46,clearcoat:.25,clearcoatRoughness:.42,bumpMap:t,bumpScale:7,side:THREE.DoubleSide})};
function casca(mat,b0,b1,nb){const g=new THREE.BufferGeometry(),n=(A+1)*(nb+1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const uv=new Float32Array(n*2),ix=[];for(let j=0;j<=nb;j++)for(let i=0;i<=A;i++){uv[(j*(A+1)+i)*2]=i/A;uv[(j*(A+1)+i)*2+1]=mix(b0,b1,j/nb);if(j<nb&&i<A){const k=j*(A+1)+i;ix.push(k,k+1,k+A+2,k,k+A+2,k+A+1)}}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);const m=malha(g,mat);m.frustumCulled=false;m.userData={b0,b1,nb};return m}
export function criarPuff(cor){
  const BZ=.30,mat=matCouro(cor),obj=new THREE.Group(),baixo=casca(mat,0,BZ,26),cima=casca(mat,BZ,1,B),topo=new THREE.Group();topo.add(cima);obj.add(baixo,topo);
  // costura dupla: tracinhos nos gomos + zíper na divisa
  const NC=62,cost=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.006,.030,4,8),new THREE.MeshStandardMaterial({color:0xb9b9b9,roughness:.7}),NC*G*2);cost.frustumCulled=false;topo.add(cost);
  const NZ=300,dente=new THREE.InstancedMesh(new THREE.BoxGeometry(.017,.030,.018),M.metal(0x8d8d8d,.25),NZ);dente.frustumCulled=false;obj.add(dente);const curs=new THREE.Group();{const a=caixaR(.085,.10,.055,.02,M.metal(0xb8b8b8,.22)),b=malha(new THREE.TorusGeometry(.036,.010,12,30),M.metal(0xdddddd,.18));b.position.y=-.075;const c=caixaR(.05,.17,.016,.008,M.metal(0xc4c4c4,.22));c.position.y=-.185;curs.add(a,b,c)}obj.add(curs);
  const p=v3(),p1=v3(),p2=v3(),o=new THREE.Object3D(),up=v3(0,1,0),d=v3();let chave='';
  const preenche=(m,q)=>{const{b0,b1,nb}=m.userData,at=m.geometry.attributes.position;for(let j=0;j<=nb;j++)for(let i=0;i<=A;i++){ponto(i/A*Math.PI*2+Math.PI,mix(b0,b1,j/nb),q,p);at.setXYZ(j*(A+1)+i,p.x,p.y,p.z)}at.needsUpdate=true;m.geometry.computeVertexNormals();const n=m.geometry.attributes.normal;for(let j=0;j<=nb;j++){const a=j*(A+1),b=a+A;p.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,p.x,p.y,p.z);n.setXYZ(b,p.x,p.y,p.z)}n.needsUpdate=true};
  // q: {assento, peso, murcho, abre (0..1), costura (0..1 quanto já foi costurado), ziper (0..1 posição do cursor), mostraZ}
  const api={obj,mat,topo,baixo,cima,curs,BZ,forma(q){q={assento:1,peso:0,murcho:0,abre:0,costura:1,ziper:0,mostraZ:0,...q};const k=JSON.stringify(q);if(k===chave)return;chave=k;
    preenche(baixo,q);preenche(cima,q);
    // dobradiça atrás, na altura do zíper
    ponto(Math.PI,BZ,q,p);const hy=p.y,hz=p.z;topo.position.set(0,hy,hz);cima.position.set(0,-hy,-hz);cost.position.copy(cima.position);topo.rotation.x=-1.75*q.abre;
    let c=0;for(let g=0;g<G;g++)for(const l of [-1,1])for(let i=0;i<NC;i++){const b=mix(BZ+.015,.955,(i+.5)/NC),a=(g/G)*Math.PI*2+l*.026/Math.max(.25,1-b*.8);const on=(i+.5)/NC<q.costura*1.02;ponto(a,b,q,p);ponto(a,b+.006,q,p1);ponto(a+.01,b,q,p2);d.subVectors(p1,p).normalize();const nn=p2.clone().sub(p).cross(d).normalize();p.addScaledVector(nn,.007);o.position.copy(p);o.quaternion.setFromUnitVectors(up,d);o.scale.setScalar(on?1:.0001);o.updateMatrix();cost.setMatrixAt(c++,o.matrix)}cost.instanceMatrix.needsUpdate=true;
    for(let i=0;i<NZ;i++){const a=i/NZ*Math.PI*2;ponto(a,BZ,q,p);const l=Math.hypot(p.x,p.z);o.position.set(p.x*(1+.012/l),p.y+(i%2?.009:-.009),p.z*(1+.012/l));o.rotation.set(0,a,0);o.scale.setScalar(q.mostraZ>i/NZ?1:.0001);o.updateMatrix();dente.setMatrixAt(i,o.matrix)}dente.instanceMatrix.needsUpdate=true;
    const za=q.ziper*Math.PI*2;ponto(za,BZ,q,p);curs.visible=q.mostraZ>0;curs.position.set(p.x*1.03,p.y,p.z*1.03);curs.rotation.set(0,za,0)}};
  api.forma({});return api}
