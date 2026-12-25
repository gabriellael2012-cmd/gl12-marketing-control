// Legenda cinética: cada letra sobe de trás de uma linha, na hora exata da palavra. Leve + pesado, como na referência.
import {clamp,E,mix} from './nucleo.js';
// [linha, da palavra, até a palavra, [[texto, peso, tamanho?],...], y opcional]
export function legendas(fala,lista){
  const cs=lista.map(([l,a,b,rows,y])=>{const w=fala.linhas[l].words;return{ini:w[a].s,fim:w[b].e,w:w.slice(a,b+1),rows,y:y??1360}});
  cs.forEach((c,i)=>{const n=cs[i+1];c.sai=n?Math.min(n.ini-.1,c.fim+.55):1e9});
  const cache=new Map();
  function mede(x,c){if(cache.has(c))return cache.get(c);let k=0;const R=c.rows.map(([txt,p,s])=>{s=s||(p>500?104:80);const f=()=>{x.font=`${p} ${s}px Inter`;x.letterSpacing=`${-(p>500?.055:.045)*s}px`};f();while(x.measureText(txt).width>800){s-=2;f()}
      const tot=x.measureText(txt).width,L=[];let n=0;const pal=txt.split(' ');pal.forEach((pw,pi)=>{const wd=c.w[Math.min(k,c.w.length-1)];k++;[...pw].forEach((ch,ci)=>{L.push({ch,x:x.measureText(txt.slice(0,n)).width,t:wd.s-.04+ci*Math.min(.024,(wd.e-wd.s)/pw.length*.7)});n++});n++});return{p,s,tot,L}});cache.set(c,R);return R}
  return (cv,t,escuro)=>{const x=cv.getContext('2d');x.clearRect(0,0,1080,1920);x.textAlign='left';x.textBaseline='alphabetic';x.fontKerning='normal';
    for(const c of cs){if(t<c.ini-.1||t>c.sai+.16)continue;const R=mede(x,c);let y=c.y;const o=clamp((t-c.sai)/.15);const oe=E.in(o);
      for(const r of R){y+=r===R[0]?0:(r.s+R[R.indexOf(r)-1].s)*.54;x.font=`${r.p} ${r.s}px Inter`;x.letterSpacing='0px';const x0=540-r.tot/2;
        x.save();x.beginPath();x.rect(0,y-r.s*1.25,1080,r.s*1.52);x.clip();if(o>0){x.filter=`blur(${(oe*14).toFixed(1)}px)`;}
        for(const q of r.L){const k=clamp((t-q.t)/.34);if(k<=0)continue;const e=E.out(k),b=E.back(k);x.save();x.globalAlpha=clamp(k*3)*(1-oe);const LC=window.LEGCOR;x.fillStyle=LC?(r.p>500?LC.forte:LC.leve):escuro?'#0a0a0a':'#fff';x.translate(x0+q.x,y+(1-b)*r.s*1.05-oe*26);x.rotate((1-e)*.22);x.fillText(q.ch,0,0);x.restore()}
        x.restore()}}}
}
