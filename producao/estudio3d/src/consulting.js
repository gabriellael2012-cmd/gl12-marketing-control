// GL12 Consulting — "Some da sua empresa por uma semana. Ela fica de pé?"
import {THREE,clamp,mix,E,P,spring,wob,arc,rnd,M,malha,grupo,Peca,fRet,fCirc,lerpF,pintar,letra,L,Le,fala,scene,v3,txt3,caixaR,vis,cena,esc,cil,bola,fundo,pulo,poeira,chaoB,gLogo,chamada,camera,publicar} from './kit.js';

const T={puxa:.06,quase:2.0};
T.cai=L(0,9)+.02;Object.assign(T,{chao:T.cai+.52,
  hop:L(1,3)+.1,abre:L(2,2)-.1,e1:L(2,7),e2:L(2,9),e3:L(2,10)+.05,e4:L(2,11)+.12,e5:L(2,13)+.05,fecha:L(3,1),foge:L(3,3)+.02,
  sai:L(4,1)-.02,junta:L(4,6)-.05,so:L(4,7)+.04,dono:L(5,5)-.02,data:L(5,8)-.02,
  degrau:L(6,0)-.12,p0:L(6,1)+.05,monta:L(7,0)-.42,tira:L(7,1),firme:L(7,5),
  logo:L(8,0)-.06,brilho:L(8,6),cta:L(9,0)-.28,site:L(9,1)-.03,seta:L(9,2)+.1,card:L(9,4)-.02});
T.dl=.045;T.digitaA=T.card+.25;T.seguir=T.digitaA+1.0;const FIM=Math.max(fala.fim+1.7,T.seguir+1.7);

const PR=()=>new THREE.MeshPhysicalMaterial({color:0x0f0f0f,roughness:.36,clearcoat:.5,clearcoatRoughness:.3}),mP=PR(),mG=M.cinza(0x5a5a5a,.5),mB=new THREE.MeshStandardMaterial({color:0xededed,roughness:.5}),mQ=new THREE.MeshPhysicalMaterial({color:0x7d7d7d,roughness:.3,clearcoat:.7});
const rotulo=(s,w,h,cor='#fff',px=60)=>pintar(Math.round(w*200),Math.round(h*200),(x,W,H)=>{let p=px;letra(x,900,p,cor);while(x.measureText(s).width>W*.88){p-=2;letra(x,900,p,cor)}x.fillText(s,W/2,H/2+3)});

/* ===== torre ===== */
const GT=cena(),BV=[1.5,.9,1.1];
const defs=[['l',3.0,.16,1.15,0,.98],['PREÇO',1.34,.72,.95,-.74,1.42],['PRAZO',1.34,.72,.95,.74,1.42],['l',3.0,.16,1.15,0,1.86],['CLIENTE',1.34,.72,.95,-.74,2.30],['ESTOQUE',1.34,.72,.95,.74,2.30],['l',2.0,.16,1.1,0,2.74],['VENDA',1.34,.72,.95,0,3.18]];
// [x, y, z, giro z, giro y] no chão depois da queda
const fim=[[-.9,.09,.1,0,.25],[-1.35,.36,.75,0,.3],[.25,.36,.28,0,-.12],[-.45,.72,-.7,.34,-.12],[-1.0,.95,-.3,-.42,.3],[1.02,.36,-.85,0,.3],[.6,.80,-.75,-.22,.4],[-.05,1.02,-.08,.16,.1]];
const pecas=defs.map(([s,w,h,d,x,y],i)=>{const g=new THREE.Group(),m=caixaR(w,h,d,.04,s==='l'?mG:mP);g.add(m);if(s!=='l'){const r=rotulo(s,w,h);r.position.z=d/2+.004;g.add(r)}GT.add(g);return Object.assign(g,{x0:x,y0:y,w,h,i})});
const dentro=[1,2,4,5,7],hE=[T.e1,T.e2,T.e3,T.e4,T.e5];

/* ===== bloco VOCÊ: caixa que abre ===== */
const voce=new THREE.Group();GT.add(voce);const [vw,vh,vd]=BV,e0=.07;
for(const [w,d,x,z] of [[vw,e0,0,vd/2-e0/2],[vw,e0,0,-vd/2+e0/2],[e0,vd,vw/2-e0/2,0],[e0,vd,-vw/2+e0/2,0]]){const m=caixaR(w,vh,d,.03,mP);m.position.set(x,vh/2,z);voce.add(m)}
const fd=caixaR(vw-.04,.06,vd-.04,.02,mP);fd.position.y=.03;voce.add(fd);
const tampa=new THREE.Group();tampa.position.set(0,vh,-vd/2);{const m=caixaR(vw+.02,.09,vd+.02,.03,mP);m.position.set(0,.0,vd/2);tampa.add(m)}voce.add(tampa);
const rv=rotulo('VOCÊ',1.5,.9,'#fff',104);rv.position.set(0,vh/2,vd/2+.005);voce.add(rv);

/* ===== planilha ===== */
const GS=cena(),RY=.42,RG=.075,CW=[1.36,.66,.66],XS=[-.73,.36,1.095],YT=3.05;const quadro=new Peca(mP,mP);GS.add(quadro.obj);
const tarefas=['orçamento','entrega','cobrança','retorno','compra'],dias=['SEG','TER','TER','QUI','SEX'],donos=['A','B','A','C','B'];
const cab=pintar(600,70,(x,w,h)=>{letra(x,400,30,'#bdbdbd');x.fillText('tarefa',155,36);x.fillText('dono',372,36);x.fillText('data',520,36)});GS.add(cab);
const exe=pintar(170,44,(x,w,h)=>{letra(x,400,28,'#333');x.fillText('exemplo',w/2,h/2)});GS.add(exe);
const cel=[];for(let r=0;r<5;r++)for(let c=0;c<3;c++){const g=new THREE.Group(),m=caixaR(CW[c],RY,.09,.035,mB);g.add(m);let k=null;
  if(c===0){k=pintar(272,84,(x,w,h)=>{letra(x,900,42,'#111','left');x.fillText(tarefas[r],22,h/2+2)});k.position.z=.05}
  if(c===1){k=grupo(cil(.15,.15,.07,mP));k.children[0].rotation.x=Math.PI/2;const q=pintar(60,60,(x,w,h)=>{letra(x,900,36,'#fff');x.fillText(donos[r],w/2,h/2+2)},.9);q.position.z=.04;k.add(q);k.position.z=.075}
  if(c===2){k=grupo(caixaR(.52,.28,.06,.05,mG));const q=pintar(110,60,(x,w,h)=>{letra(x,900,36,'#fff');x.fillText(dias[r],w/2,h/2+2)},.86);q.position.z=.034;k.add(q);k.position.z=.07}
  g.add(k);GS.add(g);cel.push({g,k,r,c,i:r*3+c,alvo:v3(XS[c],YT-r*(RY+RG),.12)})}

/* ===== degraus que viram colunas ===== */
const GD=cena(),deg=[...Array(5)].map((_,i)=>{const p=new Peca(mP);GD.add(p.obj);const n=txt3(String(i+1),.3,.06,mB,.012);p.obj.add(n);return{p,n}});
const SX=i=>-1.5+i*.75,SH=i=>.38*(i+1);const colX=[-1.28,-.98,0,.98,1.28],colZ=[.3,-.3,-.42,-.3,.3];
const quem=[bola(.2,mQ),caixaR(.36,.36,.36,.05,mQ),cil(.0,.22,.4,mQ,40)];quem.forEach(m=>GD.add(m));

/* ===== medalha ===== */
const GM=cena(),med=new Peca(mP);GM.add(med.obj);const rv2=rotulo('VOCÊ',1.5,.9,'#fff',104);med.obj.add(rv2);const RC=1.3;
const anel=malha(new THREE.TorusGeometry(RC-.16,.028,16,140),mB);const ponto=bola(.07,M.cinza(0x7a7a7a,.3));const gG=gLogo(1.5,mB);med.obj.add(anel,ponto,gG);
const nome=pintar(700,90,(x,w,h)=>{x.font='900 50px Inter';x.letterSpacing='9px';x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';x.fillText('GL12 CONSULTING',w/2+4,h/2)},.72);GM.add(nome);
const CY=2.55,cta=chamada({palavra:'PROCESSO',HD:'@gl12.consulting',larg:3.05,claro:true,cy:CY,z:1.2,T});T.bate=T.site+7*T.dl+.22;

/* posição do VOCÊ no tempo */
function poseVoce(t){let x=0,y=0,z=0,ry=0,rz=0,sq=0,s=1,on=true;
  if(t<T.hop){const a=E.io(clamp((t-T.puxa)/(T.quase-T.puxa)));x=.80*a+.05*Math.sin(t*9)*arc(t,T.puxa,T.quase)*.4;const b=E.out(clamp((t-T.cai)/.5));x+=.42*b;z=1.75*b;ry=-.35*b;}
  else if(t<T.sai+1.6){const h=pulo(t,T.hop,T.hop+.42,1.1),k=P(t,T.hop,T.hop+.42,E.lin);x=mix(1.22,0,k);z=mix(1.75,1.5,k);ry=mix(-.35,0,k);y=h.y;sq=h.sq;hE.forEach(a=>{sq-=.22*wob(t-a-.02,3.6,6)});const ch=P(t,T.fecha,T.foge,E.lin);sq+=.05*Math.sin(t*46)*ch*(t<T.foge+.1?1:0);sq-=.25*wob(t-T.foge,4,6);sq+=.3*wob(t-T.sai,3,4)*(t>T.sai?1:0);s=1+.10*P(t,T.e1,T.e5)*(1-P(t,T.sai,T.sai+.5));
    const f=clamp((t-T.sai-.85)/.5);if(f>0){const q=pulo(t,T.sai+.85,T.sai+1.35,1.0);x+=4.2*f;y+=q.y;sq+=q.sq;ry+=.5*f}}
  else if(t<T.monta)on=false;
  else if(t<T.logo){const e=clamp((t-T.monta+.12)/.26);y=mix(6.5,0,e*e);sq=e<1?-.08:.22*wob(t-T.monta-.12,4.4,8);x=0;z=0;const o=P(t,T.tira,T.tira+.62,E.io);z=mix(0,1.5,o);const o2=P(t,T.tira+.3,T.tira+.95);x=mix(x,1.42,o2);ry=-.42*o2;}
  else on=false;
  return{x,y,z,ry,rz,sq,s,on}}
const tp=v3();
function torre(t){const volta=t>=T.monta;vis(GT,t<T.sai+1.6||(volta&&t<T.cta));if(!GT.visible)return;
  const p=poseVoce(t);vis(voce,p.on);voce.position.set(p.x,p.y,p.z);voce.rotation.set(0,p.ry,p.rz);voce.scale.set(p.s*(1+p.sq*.45),p.s*(1-p.sq),p.s*(1+p.sq*.45));
  const ab=spring(t-T.abre,2.2,.5)*(1-spring(t-T.fecha,2.4,.6))*1+(t>T.foge?arc(t,T.foge,T.foge+.35)*.55:0)+(t>T.sai?spring(t-T.sai,2.6,.4):0);tampa.rotation.x=volta?0:-1.80*ab;
  if(volta){const sm=P(t,T.logo,T.logo+.42,E.in);pecas.forEach((g,i)=>{const a=T.monta+.10+i*.05,k=clamp((t-a)/.24);const q=t-a-.24;g.visible=k>0&&sm<.99;const tr=wob(t-T.tira-.75,2.4,1.25)*.036;g.position.set(g.x0-tr*(g.y0-.9)*1.2,mix(g.y0+5.5,g.y0,k*k)+(q>0?.1*arc(q,0,.14):0)-sm*(g.y0-.6),0);g.rotation.set(0,0,tr*.9);const s=(1-sm);g.scale.set(s,s*(q>0?1-.12*wob(q+.02,5,9):1),s)});return}
  const a=E.io(clamp((t-T.puxa)/(T.quase-T.puxa))),bal=P(t,T.quase-.5,T.quase+.4);const an=.055*a+bal*(.035*Math.sin((t-T.quase)*4.2)+.02*(t-T.quase)/2)+.10*P(t,T.cai-.25,T.cai,E.in);const px=p.x<.85?p.x-.75:.05,py=.9;
  const c=Math.cos(an),s=Math.sin(an);
  pecas.forEach((g,i)=>{const dx=g.x0-px,dy=g.y0-py;const X=px+dx*c-dy*s,Y=py+dx*s+dy*c;let u=t-T.cai-.012*i;
    if(u<=0){g.visible=true;g.position.set(X,Y,0);g.rotation.set(0,0,an);g.scale.setScalar(1);return}
    const f=fim[i],h=Y-f[1],tq=Math.sqrt(Math.max(.04,h)/6.2)+.05,k=clamp(u/tq),q=u-tq;const bx=k*.78+.22*E.out(clamp(q/.4))*(q>0?1:0);
    let x=mix(X,f[0],bx),y=q<0?mix(Y,f[1],k*k):f[1]+.32*arc(q,0,.26)+.09*arc(q,.26,.42),z=mix(0,f[2],bx),rz=mix(an,f[3],E.io(k))+(q>0?.10*wob(q,4,9):.5*Math.sin(Math.PI*k)*(i%2?-1:1)),ry=mix(0,f[4],bx),e=1;
    const j=dentro.indexOf(i);if(j>=0){const hh=hE[j],m=clamp((t-hh+.36)/.36);if(m>0){const w=clamp(m);x=mix(x,0,w);z=mix(z,1.5,w);y=mix(y,.55,w*w)+1.75*4*w*(1-w)*.62;ry+=w*2;rz+=w*1.2;e=1-.72*E.in(w)}if(t>hh)e=0;
      if(i===7&&t>=T.foge&&t<T.sai+.4){const w=t-T.foge;e=.30+.3*P(w,0,.3);const g1=w<.62?1.0+3.1*w-7.4*w*w:Math.max(.2,.2+.5*arc(w,.62,.95));x=1.35*Math.min(w,.95)*1.55+Math.max(0,w-.95)*1.0;y=Math.max(.2,g1);z=1.5+.5*Math.min(w,1);rz=-w*6.5;ry=.3;if(w>.95){y=.2;rz=-.95*6.5-(w-.95)*3}}}
    else{const w=P(t,T.abre-.62+.02*i,T.abre-.16+.02*i,E.in);e=1-w;}
    g.visible=e>.002;g.position.set(x,y,z);g.rotation.set(0,ry,rz);g.scale.setScalar(Math.max(.001,e))});
}
function planilha(t){if(!vis(GS,t>=T.sai&&t<T.degrau+.6))return;
  const v=P(t,T.degrau,T.degrau+.34,E.in),b=spring(t-T.sai-.22,1.7,.55)*(1-v);quadro.obj.visible=b>.01;quadro.forma(fRet(3.12,3.0,.12),.14,.05);quadro.obj.position.set(0,2.2,-.02);quadro.obj.scale.setScalar(Math.max(.001,b));quadro.obj.rotation.set((1-clamp(b))*-1.1,0,0);
  const cb=P(t,T.junta,T.junta+.25)*(1-P(t,T.degrau-.05,T.degrau+.08));cab.visible=cb>.01;cab.material.opacity=cb;cab.position.set(0,3.50,.06);exe.visible=cb>.01;exe.material.opacity=cb*.9;exe.position.set(1.12,.56,.06);
  cel.forEach(({g,k,r,c,i,alvo})=>{const o=(i*7)%15,a=T.sai+.03+o*.036,n=clamp((t-a)/.62),e=E.io(n);g.visible=n>0;const lift=Math.sin(Math.PI*n);g.position.set(mix(0,alvo.x,e)+lift*(rnd(i)-.5)*2.6,mix(1.0,alvo.y,E.out(n)*.6+e*.4)+lift*.5,mix(1.5,alvo.z,e)+lift*1.0);g.rotation.set((1-e)*(rnd(i+3)-.5)*9,(1-e)*(rnd(i+5)-.5)*9,(1-e)*(rnd(i+8)-.5)*7);
    const ck=wob(t-T.so-r*.03,5,9)*.12;let s=mix(.25,1,E.out(n));g.position.z+=.18*arc(t,T.so-.08+r*.03,T.so+.14+r*.03);
    const jv=P(t,T.degrau+r*.02,T.degrau+.2+r*.02,E.in);g.scale.set(s*(1-jv*.0),s*(1+ck),s);g.visible=g.visible&&t<T.degrau+.2+r*.02;
    if(c===1)esc(k,spring(t-T.dono-r*.055,2.5,.4));if(c===2)esc(k,spring(t-T.data-r*.055,2.5,.4));if(c>0&&t>T[c===1?'dono':'data']){g.position.z+=.14*arc(t,T[c===1?'dono':'data']+r*.055-.04,T[c===1?'dono':'data']+r*.055+.2)}});
}
const PH=.36,poseQuem=(t,j)=>{const a0=T.p0+j*.42-.34;let x=-2.6,y=0,sq=0;const k0=clamp((t-a0)/(PH-.04));x=mix(-3.6,SX(0),k0);const q0=pulo(t,a0,a0+PH-.04,.5);y=mix(0,SH(0),k0)+q0.y;sq=q0.sq;const lim=4-j;for(let i=1;i<=lim;i++){const a=a0+i*PH,q=pulo(t,a,a+PH-.05,.42),k=clamp((t-a)/(PH-.05));if(t>a-.14){x=mix(SX(i-1),SX(i),k);y=mix(SH(i-1),SH(i),E.out(k))+q.y;sq=q.sq}}return{x,y,sq}};
function degraus(t){if(!vis(GD,t>=T.degrau&&t<T.logo+.5))return;const v=t-T.degrau;const sm=P(t,T.logo,T.logo+.42,E.in);
  deg.forEach(({p,n},i)=>{const r=i,k=P(t,T.degrau+.0+r*.02,T.degrau+.62+i*.05,E.io),c=P(t,T.monta-.30+i*.03,T.monta+.08+i*.03,E.io);const w=mix(mix(2.9,.745,k),.26,c),h=mix(mix(RY,SH(i),k),.9,c),d=mix(mix(.12,1.1,k),.4,c);p.forma(fRet(Math.max(.05,w),h,.03),d,.02);const s=1-sm;
    p.obj.position.set(mix(mix(0,SX(i),k),colX[i],c),mix(mix(YT-r*(RY+RG),SH(i)/2,k),.45,c)*1-sm*.3,mix(.1*(1-k),colZ[i],c));p.obj.scale.setScalar(Math.max(.001,s));
    esc(n,spring(t-T.degrau-.5-i*.06,2.6,.42)*(1-P(t,T.monta-.3,T.monta-.12)));n.position.set(0,h/2-Math.min(.25,h/2),d/2+.03)});
  quem.forEach((m,j)=>{const q=poseQuem(t,j),of=[.2,.18,.2][j];let x=q.x,y=q.y+of,z=0,sq=q.sq;m.visible=q.x>-3.55&&sm<.99;const up=P(t,T.monta-.32,T.monta+.5,E.lin);if(up>0){const al=[0,-.42,.42][j];x=mix(x,al,E.io(up));{const w=clamp((t-T.monta+.32)/.4),f=clamp((t-T.monta-.66-j*.07)/.26);y=f>0?mix(9,3.54+of,f*f):mix(y,9,E.in(w));sq=f>=1?.3*wob(t-T.monta-.92-j*.07,4.4,8):-.15}const tr=wob(t-T.tira-.75,2.4,1.25)*.036;x-=tr*3.2*(up>=1?1:0)}
    y-=sm*3;m.position.set(x,y,z);m.scale.set((1+sq*.45)*(1-sm),(1-sq)*(1-sm),(1+sq*.45)*(1-sm));m.rotation.y=.35});
}
function medalha(t){if(!vis(GM,t>=T.logo))return;const u=t-T.logo,k=P(u,.08,.62),c=P(t,T.cta,T.cta+.55),h=pulo(t,T.logo,T.logo+.55,1.0);
  med.forma(lerpF(fRet(1.5,.9,.04),fCirc(RC),k),mix(1.1,.22,k),mix(.03,.07,k));const v=P(u,0,.62,E.io);const o=med.obj;
  o.position.set(mix(1.42,0,v),mix(mix(.45,2.35,v)+h.y*.5,CY+1.42,c),mix(1.5,1.2,v));o.rotation.set(0,mix(-.42,Math.PI*2,E.io(clamp(u/.72)))+(u>.72?wob(u-.72,1.1,2.6)*.3:0)+E.io(c)*Math.PI*2+.1*Math.sin(t*1.2)*(1-c),0);o.scale.setScalar(mix(1,.36,c)*(1+.06*wob(u-.62,3.4,6)));
  rv2.visible=k<.5;rv2.position.z=mix(1.1,.22,k)/2+.006;rv2.scale.setScalar(Math.max(.01,1-k*2));const m=spring(u-.42,2.4,.45);esc(gG,m);gG.position.set(0,0,.10);esc(anel,m);anel.position.z=.115;esc(ponto,spring(u-.7,2.8,.4));ponto.position.set(0,-(RC-.16),.13);ponto.scale.z*=.5;
  const nk=P(t,T.brilho-.06,T.brilho+.28,E.out)*(1-P(t,T.cta-.12,T.cta+.08,E.in));nome.visible=nk>.01;nome.material.opacity=nk;nome.position.set(0,.72-.2*(1-nk),1.2)}
const bot=bola(.2,new THREE.MeshPhysicalMaterial({color:0x1a1a1a,roughness:.25,clearcoat:1}));scene.add(bot);
function aperta(t){const a=T.seguir-.5,b=T.seguir;vis(bot,t>a&&t<b+.75);if(!bot.visible)return;const yb=cta.yCard+.42;if(t<b){const k=(t-a)/(b-a);bot.position.set(mix(-.3,1.07,k),mix(6.2,yb,k*k),1.5);bot.scale.set(1-.12*k,1+.2*k,1)}else{const u=t-b;const s=u<.12?.35*Math.sin(Math.PI*u/.12):0;bot.position.set(1.07+u*2.6,yb-s*.15+Math.max(0,u-.06)*7.5-12*Math.max(0,u-.06)**2,1.5+u);bot.scale.set(1+s*.5,1-s,1)}}

const CT=[[[-.2,[2.6,1.9,14.2],[.1,1.43,0]],[1.0,[1.5,2.2,15.4],[.1,1.33,0]],[T.quase,[-.8,1.7,14.6],[.15,1.33,0]],[T.cai-.1,[-1.5,1.3,13.4],[.1,1.28,0]],[T.chao+.1,[-.6,2.6,15.6],[.1,0.73,0]],[T.hop+.4,[.5,2.6,13.8],[0,0.63,.8]],[T.abre+.5,[.5,4.6,11.2],[0,0.68,1.2]],[T.e5,[-.5,4.3,10.6],[0,0.63,1.2]],[T.foge+.1,[.0,3.2,11.2],[.25,0.48,1.2]],[T.sai,[.2,2.8,12.4],[.1,0.62,.8]],[T.sai+.55,[-.7,2.8,14.8],[.05,0.72,.4]],
 [T.junta,[-1.7,2.6,14.8],[0,1.36,0]],[T.dono-.2,[-1.1,2.5,12.6],[.05,1.40,0]],[T.data+.4,[1.3,2.3,12.4],[.05,1.40,0]],[T.degrau,[1.0,2.3,13],[0,1.28,0]],[T.degrau+.7,[-2.6,3.0,14.8],[0,0.73,0]],[T.p0+1.5,[1.2,3.2,14.8],[.1,0.88,0]],[T.monta+.45,[1.0,2.3,16.6],[0,1.43,0]],[T.tira+.8,[-1.4,2.0,17.0],[.42,1.42,0]],[T.firme-.4,[-1.2,1.3,16.4],[.42,1.42,0]],[T.firme+.7,[.6,1.1,15.9],[.42,1.20,0]],
 [T.logo+.62,[-.5,2.6,13.2],[0,1.55,1]],[T.cta-.12,[.5,2.4,12.6],[0,1.5,1]],[T.cta+.45,[-.4,2.3,14.4],[0,CY-.78,1]],[FIM,[.5,2.2,13.8],[0,CY-.78,1]]]];
const BT=[[T.chao-.12,.07],[T.chao+.08,.06],[T.hop+.42,.03],[T.so,.03],[T.monta+.5,.05],[T.bate,.03]];
function cenaEm(t){fundo(true);chaoB.material.opacity=.34*(1-P(t,T.cta,T.cta+.3));torre(t);planilha(t);degraus(t);medalha(t);cta.batida=0;cta.upd(t);aperta(t);
  if(t<T.hop)poeira(t,T.chao-.1,-.2,.7,{n:18,esp:2.4,dur:.95});else if(t<T.sai)poeira(t,T.hop+.42,0,1.5,{n:10,esp:1});else poeira(t,T.monta+.42,0,.4,{n:14,esp:2});
  camera(t,CT,BT,600)}
publicar({T,FIM,cenaEm,escuro:()=>true,seguidos:[...pecas,voce,...cel.map(c=>c.g),...deg.map(d=>d.p.obj),...quem,med.obj,...cta.SL,cta.cardG,bot],leg:[
 [0,0,3,[['some da sua',400],['empresa',900]]],[0,4,6,[['por uma',400],['semana...',900]]],[0,7,10,[['ela fica',400],['de pé?',900]]],
 [1,0,1,[['se caiu,',900]]],[1,2,7,[['o problema não é',400],['a equipe',900]]],
 [2,0,6,[['é que tá tudo guardado',400],['em você:',900]]],[2,7,8,[['o preço,',900]]],[2,9,10,[['o prazo,',900]]],[2,11,14,[['quem ficou',400],['de pagar',900]]],
 [3,0,2,[['e cabeça',400],['cheia...',900]]],[3,3,3,[['esquece',900]]],
 [4,0,3,[['primeiro: tira',400],['da cabeça',900]].map((r,i)=>r)],[4,4,8,[['e põe num',400],['lugar só',900]]],[5,0,2,[['segundo:',400],['cada tarefa',900]]],[5,3,8,[['com um dono',900],['e uma data',900]]],
 [6,0,4,[['terceiro: um',400],['passo a passo',900]]],[6,5,9,[['que qualquer um',400],['consegue seguir',900]]],[7,0,4,[['agora, tira',400],['você de novo...',900]]],[7,5,7,[['continua',400],['de pé',900]]],
 [8,0,5,[['é isso que a gente',400],['monta',900]]],[8,6,8,[['na',400],['GL12 Consulting',900]]],[9,0,0,[['comenta',400]]],[9,2,3,[['aqui',400],['embaixo',900]]],[9,4,9,[['que eu te chamo',400],['no direct',900]]]]});
