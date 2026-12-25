import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hnoelcons.json';
import {Bokeh, Caption, Char, Scene, Tags, TL, useFonts} from './Story';
import {BrandPop, Bubble, CtaLogo, shake, Small, tlHelpers} from './HKit';
import {Abs, Arvore, Bicicleta, Caixa, clamp, Duende, E, FelizTopo, GorroLogo, lerp, Luzes, Neve, Noel, NoelBusto, Noite, Oficina, P, rnd, SalaNatal, SANS, Treno, Urso, VERM, OURO, VERD} from './NatalKit';

/* GL12 Consulting — especial de Natal: a oficina do Papai Noel sem processo */
const tl = tlj as TL; const {L, LE, W, len} = tlHelpers(tl); export const HNOELCONS_LEN = len; const R = '#E8322F';
const Mesa: React.FC<{x: number; y: number; w: number; z?: number}> = ({x, y, w, z = 11}) => <Abs style={{left: x, top: y, width: w, height: 330, zIndex: z}}><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 40, borderRadius: 10, background: '#C48A52', boxShadow: '0 10px 0 #96653A'}} />{[30, w - 66].map((l) => <div key={l} style={{position: 'absolute', left: l, top: 48, width: 36, height: 280, background: '#96653A'}} />)}</Abs>;
const Q: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => <Abs style={{left: x, top: y, zIndex: 40, fontWeight: 900, fontSize: 130, color: OURO, WebkitTextStroke: '5px #4a2b08', transform: `scale(${P(t, at, at + 0.3, E.back)}) rotate(${Math.sin(t * 6 + x) * 9}deg)`}}>?</Abs>;
const Cartao: React.FC<{x: number; y: number; txt: string; em: string; done?: boolean; dest?: boolean; who?: number; z?: number; prazo?: number; rot?: number}> = ({x, y, txt, em, done, dest, who = 1, prazo = 1, z = 20, rot = 0}) => <Abs style={{left: x, top: y, width: 276, height: 208, borderRadius: 20, background: '#fff', zIndex: z, padding: 16, boxSizing: 'border-box', transform: `rotate(${rot}deg)`, border: dest ? `6px solid ${R}` : '6px solid transparent', boxShadow: dest ? '0 24px 40px rgba(0,0,0,.35)' : '0 8px 16px rgba(0,0,0,.18)', fontFamily: SANS}}>
  <div style={{fontWeight: 900, fontSize: 28, lineHeight: 1.06, color: '#1b1b1f', height: 62}}><span style={{marginRight: 8}}>{em}</span>{txt}</div>
  <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 10, transform: `scale(${who})`, transformOrigin: '0 50%'}}><span style={{width: 40, height: 40, borderRadius: 20, background: VERD, color: '#fff', fontWeight: 900, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{dest ? 'P' : txt[0]}</span><span style={{fontWeight: 800, fontSize: 24, color: '#3b3b44'}}>{dest ? 'Pipo' : 'Duende'}</span></div>
  <div style={{display: 'inline-block', marginTop: 10, background: done ? '#DDF3E5' : '#FDE4E3', color: done ? VERD : '#B3221F', borderRadius: 10, padding: '4px 12px', fontWeight: 900, fontSize: 22, transform: `scale(${prazo})`, transformOrigin: '0 50%'}}>{done ? '✓ pronto' : 'até 24/12'}</div>
</Abs>;

export const HNoelCons: React.FC = () => {
  useFonts(); const t = useCurrentFrame() / 60; const ctaA = LE(8) + 0.25; const nao = L(1);
  const c1 = W(7, 'responsável'), c2 = W(7, 'prazo'), c3 = W(7, 'etapa');
  return <AbsoluteFill style={{background: '#1c0d0c', fontFamily: SANS}}>
    {/* 0 o cartão-postal */}
    <Scene t={t} a={0} b={nao - 0.1} bg="#8E1F22" zoom={[1.0, 1.07]}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(45deg,#A9262A 0 60px,#98201F 60px 120px)'}} />
      <Abs style={{left: 110, top: 250, width: 860, height: 960, background: '#fff', padding: 30, boxSizing: 'border-box', transform: `rotate(${lerp(-5, -2, P(t, 0, 1))}deg)`, boxShadow: '0 40px 80px rgba(0,0,0,.45)', zIndex: 5}}><div style={{position: 'relative', width: 800, height: 760, overflow: 'hidden'}}><Abs style={{left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(.76) translate(-20px,-230px)', transformOrigin: '0 0'}}><Oficina t={t} /><Luzes t={t} y={300} /><Noel t={t} x={360} y={560} s={0.86} expr="happy" armR={130} z={9} /><Duende t={t} x={70} y={770} s={0.62} expr="smile" z={10} /><Duende t={t} x={760} y={770} s={0.62} expr="smile" c={VERM} c2={VERD} seed={7} z={10} /></Abs></div>
        <div style={{textAlign: 'center', fontFamily: 'Caveat', fontWeight: 700, fontSize: 80, color: '#7A2A2E', lineHeight: 1.5}}>Oficina do Papai Noel</div></Abs>
      <Neve t={t} n={34} />
    </Scene>
    {/* 1 "não era": o caos */}
    <Scene t={t} a={nao - 0.1} b={L(2) - 0.12} zoom={[1.0, 1.12]}>
      <AbsoluteFill style={{transform: `${shake(t, nao, 30)} translate(${Math.sin(t * 31) * 5}px,${Math.cos(t * 27) * 5}px)`}}><Oficina t={t} prateleira={false} />
        <Noel t={t} x={330} y={560} s={0.95} expr="shock" armL={150} armR={150} z={10} /><Duende t={t} x={lerp(-260, 1100, ((t - nao) * 0.62) % 1)} y={820} s={0.56} expr="shock" armL={160} armR={160} z={14} /><Duende t={t} x={lerp(1100, -260, ((t - nao) * 0.7 + 0.3) % 1)} y={860} s={0.56} c={VERM} c2={VERD} seed={7} expr="angry" armR={120} flip z={15} />
        {Array.from({length: 15}).map((_, i) => { const a = i * 2.39, d = 0.5 + rnd(i) * 0.6, q = (t - nao + 1) * (1.4 + rnd(i * 2)); return <Abs key={i} style={{left: 480 + Math.cos(a + q) * 470 * d, top: 640 + Math.sin(a * 1.7 + q) * 470 * d, zIndex: 20, fontSize: 92, transform: `rotate(${q * 120}deg)`}}>{['🧸', '⚽', '🎁', '🪁', '🎨', '🚂', '🪀'][i % 7]}</Abs>; })}</AbsoluteFill>
    </Scene>
    {/* 2 cada um por si */}
    <Scene t={t} a={L(2) - 0.12} b={L(3) - 0.12} zoom={[1.0, 1.07]}>
      <Oficina t={t} prateleira={false} /><Mesa x={60} y={1010} w={960} />
      <Duende t={t} x={40} y={560} s={0.7} expr="think" armR={70 + Math.sin(t * 12) * 26} z={10} /><Duende t={t} x={370} y={560} s={0.7} c={VERM} c2={VERD} seed={7} skin="#A8714E" hair="#241712" expr="smile" armR={70 + Math.sin(t * 9 + 1) * 26} armL={60} z={10} /><Duende t={t} x={700} y={560} s={0.7} c="#2F6BA8" c2={OURO} seed={9} expr="think" armL={70 + Math.sin(t * 11 + 2) * 26} z={10} />
      <Abs style={{left: 250, top: 910, fontSize: 104, zIndex: 13}}>🔨</Abs><Abs style={{left: 560, top: 905, fontSize: 104, zIndex: 13}}>🎨</Abs><Abs style={{left: 850, top: 905, fontSize: 104, zIndex: 13}}>✂️</Abs>
      <Q t={t} at={W(2, 'achava') - 0.05} x={140} y={410} /><Q t={t} at={W(2, 'achava') + 0.12} x={480} y={390} /><Q t={t} at={W(2, 'achava') + 0.29} x={800} y={410} />
    </Scene>
    {/* 3 três ursinhos iguais */}
    <Scene t={t} a={L(3) - 0.12} b={L(4) - 0.12} zoom={[1.0, 1.08]}>
      <Oficina t={t} /><Mesa x={40} y={1040} w={1000} />
      {[0, 1, 2].map((i) => { const a = W(3, 'três') + i * 0.2, k = P(t, a, a + 0.28, E.inq), q = t - a - 0.28; return t > a && <Urso key={i} x={90 + i * 320} y={lerp(-300, 712, k) - (q > 0 ? Math.abs(Math.sin(q * 12)) * 60 * Math.exp(-q * 7) : 0)} s={1.04} tag={t > W(3, 'mesma') - 0.1 ? 'Pra: Lia' : undefined} rot={q > 0 ? Math.sin(q * 16) * 7 * Math.exp(-q * 4) : 0} />; })}
      {(() => { const k = P(t, W(3, 'mesma'), W(3, 'mesma') + 0.35, E.back); return <Abs style={{left: 300, top: 420, zIndex: 40, transform: `scale(${k}) rotate(-5deg)`, background: R, color: '#fff', fontWeight: 900, fontSize: 82, padding: '8px 40px', borderRadius: 24}}>3x a Lia</Abs>; })()}
    </Scene>
    {/* 4 e a bicicleta? */}
    <Scene t={t} a={L(4) - 0.12} b={L(5) - 0.12} zoom={[1.0, 1.1]}>
      <Oficina t={t} prateleira={false} /><AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%,transparent 25%,rgba(10,4,2,.72) 75%)', zIndex: 5}} />
      <Abs style={{left: 270, top: 330, width: 540, textAlign: 'center', background: '#fff', borderRadius: 22, padding: '20px 0', fontWeight: 900, fontSize: 52, zIndex: 12, color: '#5e1a1a', transform: `scale(${P(t, W(4, 'bicicleta') - 0.1, W(4, 'bicicleta') + 0.25, E.back)})`}}>Bicicleta do João</Abs>
      <Abs style={{left: 215, top: 640, zIndex: 11, opacity: P(t, W(4, 'bicicleta'), W(4, 'bicicleta') + 0.3) * (0.75 + 0.25 * Math.sin(t * 6))}}><svg width={650} height={480} style={{overflow: 'visible'}}><Bicicleta fantasma s={1.3} /></svg></Abs>
      {(() => { const a = W(4, 'ninguém'), k = P(t, a, a + 0.18, E.out); return t > a && <Abs style={{left: 250, top: 760, zIndex: 30, transform: `scale(${lerp(2.4, 1, k)}) rotate(-9deg)`, opacity: k, border: `12px solid ${R}`, color: R, background: 'rgba(255,255,255,.93)', borderRadius: 24, fontWeight: 900, fontSize: 104, padding: '6px 40px'}}>NÃO FEITA</Abs>; })()}
    </Scene>
    {/* 5 "achei que era você!" */}
    <Scene t={t} a={L(5) - 0.12} b={L(6) - 0.12} zoom={[1.02, 1.08]}>
      <Oficina t={t} /><Duende t={t} x={40} y={600} s={0.94} expr="shock" talk={t < LE(5)} armR={92 + Math.sin(t * 20) * 3} look={1} z={12} /><Duende t={t} x={650} y={600} s={0.94} c={VERM} c2={VERD} seed={7} skin="#A8714E" hair="#241712" expr="angry" armL={92 + Math.sin(t * 18) * 3} armR={30} look={-1} z={11} />
      <Bubble t={t} at={W(5, 'achei') - 0.05} x={130} y={330} w={620} txt="Achei que era você!" size={60} />
    </Scene>
    {/* 6 a Consulting */}
    <Scene t={t} a={L(6) - 0.12} b={W(6, 'gl12') - 0.32} zoom={[1.0, 1.07]}>
      <Oficina t={t} /><Luzes t={t} /><Noel t={t} x={230} y={520} s={1.02} expr="think" armR={158} z={10} /><Abs style={{left: 555, top: 640, width: 70, height: 128, background: '#141414', borderRadius: 16, zIndex: 13, transform: 'rotate(8deg)'}} />
    </Scene>
    <Scene t={t} a={W(6, 'gl12') - 0.32} b={L(7) - 0.12} base={1}><BrandPop t={t} at={W(6, 'gl12')} logo="marca/gl12-consulting-logo.png" name="GL12 CONSULTING" ac={R} bg="#1A0708" /><Neve t={t} n={36} op={0.8} /></Scene>
    {/* 7 o quadro: responsável, prazo, etapa */}
    <Scene t={t} a={L(7) - 0.12} b={L(8) - 0.12} bg="#EFE7E2" base={1} zoom={[1.0, 1.03]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#F7EFEA,#E6D8D0)'}} /><Luzes t={t} y={20} arco={60} />
      <Abs style={{left: 40, right: 40, top: 220, textAlign: 'center', fontWeight: 900, fontSize: 58, color: '#2a1414'}}>Pedidos do Natal</Abs><Small y={296} txt="EXEMPLO ILUSTRATIVO" color="rgba(60,30,30,.5)" />
      {['A FAZER', 'FAZENDO', 'PRONTO'].map((c, i) => <Abs key={c} style={{left: 42 + i * 336, top: 350, width: 324, height: 930, borderRadius: 26, background: i === 2 ? '#DCEBE0' : '#fff9', border: '3px solid #d9c9c0', textAlign: 'center', fontWeight: 900, fontSize: 32, letterSpacing: '.04em', color: i === 2 ? VERD : '#5b3a36', paddingTop: 18, boxSizing: 'border-box', transform: `translateY(${(1 - P(t, L(7) + i * 0.08, L(7) + 0.4 + i * 0.08)) * 200}px)`}}>{c}</Abs>)}
      {[[0, 660, 'Urso da Lia', '🧸', 1], [0, 890, 'Bola da Nina', '⚽', 1], [1, 660, 'Pipa da Duda', '🪁', 2]].map(([c, y, n, e, to], i) => { const k = P(t, c3 - 0.25, c3 + 0.3, E.io); return <Cartao key={i} x={66 + lerp(c as number, to as number, k) * 336} y={y as number} txt={n as string} em={e as string} done={k > 0.9 && to === 2} rot={Math.sin(k * Math.PI) * 5} />; })}
      {(() => { const k = P(t, c3 - 0.2, c3 + 0.4, E.io); return <Cartao dest x={66 + k * 672} y={430 - Math.sin(k * Math.PI) * 60} txt="Bicicleta do João" em="🚲" done={k > 0.95} who={P(t, c1 - 0.05, c1 + 0.3, E.back)} prazo={P(t, c2 - 0.05, c2 + 0.3, E.back)} z={30} rot={Math.sin(k * Math.PI) * 7} />; })()}
    </Scene>
    {/* 8 saiu tudo — e a bicicleta do João */}
    <Scene t={t} a={L(8) - 0.12} b={W(8, 'até') - 0.15} zoom={[1.0, 1.05]}>
      <Noite t={t} lua={[600, 520, 2.2]} /><Treno t={t} x={lerp(-760, 230, P(t, L(8) - 0.35, L(8) + 1.9, (x) => 1 - (1 - x) ** 1.8))} y={480} s={0.8} carga={<><g transform="translate(-30 -110)"><Bicicleta s={0.52} laco /></g><NoelBusto t={t} x={140} y={-160} s={0.58} /></>} /><Neve t={t} />
    </Scene>
    <Scene t={t} a={W(8, 'até') - 0.15} b={ctaA} zoom={[1.0, 1.08]}>
      <SalaNatal t={t} arvX={620} /><Luzes t={t} y={60} arco={60} /><Char t={t} x={70} y={640} s={0.72} skin="#D9A07A" hair="#3a2417" shirt="#F2A33A" pants="#2f3b57" seed={4} expr="happy" armL={140} armR={140} z={12} />
      <Abs style={{left: 360, top: lerp(500, 800, P(t, W(8, 'até') - 0.1, W(8, 'até') + 0.3, E.inq)), zIndex: 14}}><svg width={600} height={460} style={{overflow: 'visible'}}><ellipse cx={310} cy={424} rx={300} ry={20} fill="rgba(0,0,0,.18)" /><Bicicleta s={1.22} laco /></svg></Abs><Bokeh t={t} n={10} color="255,220,120" z={30} />
    </Scene>
    <CtaLogo t={t} a={ctaA} pressAt={W(9, 'consulting') + 0.4} callAt={W(9, 'comenta')} handle="@gl12.consulting" ac={R} bg="radial-gradient(circle at 50% 26%,#4A1213,#140708 62%)" logo="marca/gl12-consulting-logo.png" title="GL12 CONSULTING" sub="Processos · Planilhas · CRM" callA="Comenta" callB="ORGANIZA" />
    {t > ctaA && <><FelizTopo t={t} at={W(9, 'feliz')} /><Neve t={t} n={40} z={710} op={0.6 * P(t, ctaA, ctaA + 0.4)} /></>}
    <Caption t={t} tl={tl} accent="#FFD25E" keys={['cidade', 'oficina', 'papai', 'noel', 'organizada', 'não', 'era', 'achava', 'três', 'iguais', 'mesma', 'bicicleta', 'joão', 'ninguém', 'você', 'gl12', 'consulting', 'responsável', 'prazo', 'etapa', 'tudo']} hide={[9]} until={ctaA} /><Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
