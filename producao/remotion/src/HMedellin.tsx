import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hmedellin.json';
import {Abs, Bokeh, Caption, Char, clamp, Cta, E, Img, lerp, P, Phone, SANS, Scene, StatusBar, staticFile, Tags, TL, useFonts} from './Story';
import {rnd} from './lib';

const tl = tlj as TL;
export const HMEDELLIN_LEN = Math.round(tl.total * 60);
const G = '#C99834', G2 = '#E7B95A', CREAM = '#F5F0E7', INK = '#2A2523', VERDE = '#5E7F57';
const SERIF = 'Georgia,"Times New Roman",serif';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };
const MARINA = {skin: '#F0C5A2', hair: '#5A3522', hairStyle: 'long' as const, shirt: '#B8862E', pants: '#3A2F2A', seed: 4};
const RAFA = {skin: '#C98D66', hair: '#2B1D16', hairStyle: 'short' as const, shirt: '#2E5E3E', pants: '#2A2A33', seed: 7};
const BIA = {skin: '#8A5A3C', hair: '#1B1210', hairStyle: 'curly' as const, shirt: '#B3262A', pants: '#2A2A33', seed: 9};
const LEO = {skin: '#E9B48C', hair: '#7A4E32', hairStyle: 'short' as const, shirt: '#2C4A6B', pants: '#22283A', seed: 11};

const Fireworks: React.FC<{t: number; on?: number; n?: number}> = ({t, on = 0, n = 5}) => <>{Array.from({length: n}).map((_, i) => {
  const cyc = 2.2, t0 = on + i * 0.45, k = ((t - t0) % cyc + cyc) % cyc; if (t < t0 || k > 1.3) return null;
  const cx = 120 + rnd(i * 5 + Math.floor((t - t0) / cyc)) * 840, cy = 120 + rnd(i * 9 + 3) * 300, r = 40 + 130 * E.out(clamp(k / 0.9));
  const col = ['#FFD978', '#FFF1C1', '#E7B95A', '#F7A8B8', '#BDE3FF'][i % 5];
  return <svg key={i} style={{position: 'absolute', left: cx - 200, top: cy - 200, zIndex: 2, opacity: 1 - clamp((k - 0.6) / 0.7)}} width={400} height={400}>
    {Array.from({length: 16}).map((__, j) => { const a = (j / 16) * Math.PI * 2; return <line key={j} x1={200 + Math.cos(a) * r * 0.55} y1={200 + Math.sin(a) * r * 0.55} x2={200 + Math.cos(a) * r} y2={200 + Math.sin(a) * r + k * 20} stroke={col} strokeWidth={5} strokeLinecap="round" />; })}
  </svg>;
})}</>;
const Lights: React.FC<{t: number; y?: number}> = ({t, y = 200}) => <>
  <svg style={{position: 'absolute', left: 0, top: y - 20, zIndex: 4}} width={1080} height={120}><path d="M0 20 Q540 110 1080 20" stroke="#2a2420" strokeWidth={4} fill="none" /></svg>
  {Array.from({length: 12}).map((_, i) => { const x = 40 + i * (1000 / 11); const yy = y + Math.sin((x / 1080) * Math.PI) * 88; const fl = 0.75 + 0.25 * Math.sin(t * 5 + i * 2);
    return <Abs key={i} style={{left: x - 10, top: yy - 4, width: 20, height: 26, borderRadius: '50% 50% 45% 45%', background: ['#FFD978', '#FFB86B', '#FFF1C1'][i % 3], boxShadow: `0 0 ${30 * fl}px ${12 * fl}px rgba(255,200,110,.55)`, zIndex: 5}} />; })}
</>;
const Porch: React.FC<{t: number; fw?: number}> = ({t, fw = 0}) => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#0B1222 0%,#16203A 52%,#4A3A30 52%,#3A2D25 100%)'}} />
  {Array.from({length: 34}).map((_, i) => <Abs key={i} style={{left: (i * 137) % 1080, top: 30 + ((i * 71) % 520), width: 3, height: 3, borderRadius: 2, background: '#fff', opacity: 0.25 + 0.4 * Math.sin(t * 2 + i)}} />)}
  <Fireworks t={t} on={fw} />
  <Abs style={{left: 0, top: 990, width: 1080, height: 12, background: '#5A463A'}} />
  {Array.from({length: 9}).map((_, i) => <Abs key={i} style={{left: i * 130, top: 1002, width: 3, height: 600, background: 'rgba(0,0,0,.18)'}} />)}
  <Abs style={{left: 30, top: 620, width: 140, height: 420}}><div style={{position: 'absolute', left: 30, top: 300, width: 80, height: 120, borderRadius: '10px 10px 30px 30px', background: '#7A4E32'}} />{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 10 + i * 18, top: 60 + (i % 2) * 40, width: 70, height: 250, borderRadius: '50%', background: '#2E5E3E', transform: `rotate(${-30 + i * 15}deg)`, transformOrigin: '50% 100%'}} />)}</Abs>
  <Lights t={t} />
</>;
const Flute: React.FC<{x: number; y: number; s?: number; rot?: number; z?: number}> = ({x, y, s = 1, rot = 0, z = 20}) => <Abs style={{left: x, top: y, zIndex: z, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>
  <svg width={60} height={170} viewBox="0 0 60 170"><path d="M14 4 L46 4 L40 80 Q30 92 20 80 Z" fill="rgba(255,241,193,.85)" stroke="#fff" strokeWidth={3} /><path d="M16 22 L44 22 L40 80 Q30 92 20 80 Z" fill="#F2C14E" opacity={0.8} />
    <rect x={28} y={86} width={4} height={60} fill="#fff" /><ellipse cx={30} cy={150} rx={20} ry={6} fill="#fff" /></svg>
</Abs>;
const PlasticChair: React.FC<{x: number; y: number; s?: number; wob?: number; t: number}> = ({x, y, s = 1, wob = 0, t}) => <Abs style={{left: x, top: y, width: 240 * s, height: 340 * s, zIndex: 6, transform: `rotate(${wob * Math.sin(t * 9) * 5}deg)`, transformOrigin: '50% 100%'}}>
  <svg width={240 * s} height={340 * s} viewBox="0 0 240 340">
    <path d="M40 20 Q120 0 200 20 L190 160 L50 160 Z" fill="#E9E6DE" stroke="#bdb7a8" strokeWidth={3} />
    <path d="M24 160 L216 160 L206 194 L34 194 Z" fill="#E9E6DE" stroke="#bdb7a8" strokeWidth={3} />
    <path d="M40 194 L22 330 M200 194 L218 318 M70 194 L82 316 M170 194 L160 316" stroke="#E9E6DE" strokeWidth={16} strokeLinecap="round" />
    {wob > 0 && <path d="M206 280 l26 -8 M210 300 l24 4" stroke={G2} strokeWidth={5} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 12)} />}
  </svg>
</Abs>;
const TinyTable: React.FC<{x: number; y: number; t: number; bucket?: number}> = ({x, y, t, bucket = 0}) => <Abs style={{left: x, top: y, width: 200, height: 260, zIndex: 9}}>
  <svg width={200} height={260} viewBox="0 0 200 260" style={{overflow: 'visible'}}>
    <ellipse cx={100} cy={70} rx={70} ry={18} fill="#8A6A4E" /><rect x={92} y={80} width={16} height={160} fill="#6B4A2E" /><ellipse cx={100} cy={246} rx={50} ry={10} fill="#5A3E28" />
    {bucket > 0 && <g transform={`translate(${lerp(0, 46, bucket)} ${-lerp(80, 40, bucket)}) rotate(${bucket * 18} 100 40)`}><path d="M50 0 L150 0 L138 70 L62 70 Z" fill="#C9CCD2" stroke="#fff" strokeWidth={3} />{[0, 1, 2].map((i) => <rect key={i} x={68 + i * 22} y={-14 + (i % 2) * 6} width={20} height={18} rx={4} fill="#E6F4FF" stroke="#BDE3FF" />)}</g>}
  </svg>
</Abs>;
const Medellin: React.FC<{x: number; y: number; w: number; warm?: number; z?: number}> = ({x, y, w, warm = 0, z = 8}) => <>
  <Abs style={{left: x + w * 0.05, top: y + w * 0.44, width: w * 0.9, height: w * 0.1, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.55), rgba(0,0,0,0))', zIndex: z - 1}} />
  <Img src={staticFile('story/medellin_cut.png')} style={{position: 'absolute', left: x, top: y, width: w, zIndex: z, filter: warm ? `brightness(${1 - warm * 0.15}) sepia(${warm * 0.2}) saturate(${1 + warm * 0.1})` : undefined}} />
</>;
const Spec: React.FC<{t: number; at: number; x: number; y: number; title: string; sub: string}> = ({t, at, x, y, title, sub}) => { const k = P(t, at, at + 0.4, E.back); return <Abs style={{left: x, top: y, zIndex: 30, transform: `scale(${k})`, transformOrigin: '0% 50%', background: '#fff', borderRadius: 24, padding: '18px 26px', boxShadow: '0 20px 40px rgba(0,0,0,.25)', fontFamily: SANS, display: 'flex', alignItems: 'center', gap: 16}}><div style={{width: 18, height: 18, borderRadius: '50%', background: G, boxShadow: `0 0 0 7px ${G}44`}} /><div><b style={{display: 'block', fontSize: 32, color: INK}}>{title}</b><span style={{fontSize: 22, color: '#6A615C', fontWeight: 600}}>{sub}</span></div></Abs>; };
const Count: React.FC<{t: number; at: number; n: number; label: string; color: string; x: number}> = ({t, at, n, label, color, x}) => { const k = P(t, at, at + 0.35, E.back); return <Abs style={{left: x, top: 150, width: 380, textAlign: 'center', zIndex: 40, transform: `scale(${k})`, fontFamily: SANS}}>
  <div style={{fontWeight: 900, fontSize: 230, lineHeight: 1, color, letterSpacing: '-0.06em', textShadow: '0 16px 50px rgba(0,0,0,.5)'}}>{n}</div>
  <div style={{fontWeight: 800, fontSize: 40, color: '#fff', letterSpacing: '0.08em'}}>{label}</div></Abs>; };

export const HMedellin: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(9) + 0.15;
  return <AbsoluteFill style={{background: '#14110E', fontFamily: SANS}}>
    {/* 1 gancho: 4 pessoas, 3 lugares */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.06]}>
      <Porch t={t} />
      <PlasticChair x={90} y={700} t={t} /><PlasticChair x={420} y={710} t={t} /><PlasticChair x={750} y={700} t={t} />
      <Char t={t} x={40} y={420} s={0.62} {...MARINA} expr="think" look={1} z={12} />
      <Char t={t} x={300} y={430} s={0.62} {...RAFA} expr="neutral" look={1} z={12} />
      <Char t={t} x={560} y={420} s={0.62} {...BIA} expr="neutral" look={1} z={12} />
      <Char t={t} x={790} y={400} s={0.64} {...LEO} expr="shock" look={-1} armL={-30} armR={30} z={13} />
      <Count t={t} at={0.25} n={4} label="PESSOAS" color="#fff" x={110} />
      <Count t={t} at={W(0, 'três')} n={3} label="LUGARES" color={G2} x={590} />
    </Scene>
    {/* 2 virada do ano, amigos chegam */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} zoom={[1.0, 1.06]}>
      <Porch t={t} fw={L(1)} />
      <Char t={t} x={lerp(-300, 60, P(t, L(1), W(1, 'amigos')))} y={420} s={0.8} {...RAFA} expr="happy" armR={-150} look={1} z={10} />
      <Char t={t} x={lerp(1200, 600, P(t, W(1, 'amigos'), W(1, 'chegaram') + 0.4))} y={420} s={0.8} {...BIA} expr="happy" armL={-150} look={-1} z={10} />
      <Flute x={lerp(-150, 370, P(t, L(1), W(1, 'amigos')))} y={700} rot={-12} />
      <Flute x={lerp(1350, 560, P(t, W(1, 'amigos'), W(1, 'chegaram') + 0.4))} y={700} rot={12} />
      {t > W(1, 'brinde') && <Abs style={{left: 0, right: 0, top: 260, textAlign: 'center', zIndex: 30, fontFamily: SERIF, fontStyle: 'italic', fontSize: 90, color: G2, transform: `scale(${P(t, W(1, 'brinde'), W(1, 'brinde') + 0.4, E.back)})`, textShadow: '0 8px 30px rgba(0,0,0,.6)'}}>Feliz 2027!</Abs>}
    </Scene>
    {/* 3 cadeira emprestada, bamba */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} zoom={[1.0, 1.16]} pan={[0, 0, 40, -80]}>
      <Porch t={t} fw={-10} />
      <PlasticChair x={330} y={640} s={1.3} t={t} wob={t > W(2, 'bamba') - 0.1 ? 1 : 0} />
      <Char t={t} x={lerp(-200, 40, P(t, L(2), L(2) + 0.6))} y={380} s={0.82} {...LEO} expr={t > W(2, 'bamba') ? 'shock' : 'smile'} armR={-110} look={1} z={10} />
      {t > W(2, 'bamba') && <Abs style={{left: 680, top: 560, zIndex: 30, background: '#fff', borderRadius: 18, padding: '12px 22px', fontWeight: 900, fontSize: 40, color: '#B3262A', transform: `rotate(6deg) scale(${P(t, W(2, 'bamba'), W(2, 'bamba') + 0.3, E.back)})`}}>BAMBA!</Abs>}
    </Scene>
    {/* 4 o quarto ficou em pé */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} zoom={[1.0, 1.06]}>
      <Porch t={t} fw={-10} />
      <PlasticChair x={70} y={760} s={0.9} t={t} /><PlasticChair x={330} y={770} s={0.9} t={t} /><PlasticChair x={590} y={760} s={0.9} t={t} wob={1} />
      <Char t={t} x={50} y={560} s={0.55} {...MARINA} sit expr="smile" look={1} z={12} />
      <Char t={t} x={310} y={570} s={0.55} {...RAFA} sit expr="smile" look={1} z={12} />
      <Char t={t} x={570} y={560} s={0.55} {...BIA} sit expr="smile" look={1} z={12} />
      <Char t={t} x={790} y={330} s={0.78} {...LEO} expr="sad" armR={-120} look={-1} z={14} />
      <Flute x={875} y={590} rot={8} z={16} />
      {(() => { const k = P(t, W(3, 'pé'), W(3, 'pé') + 0.35, E.back); return <Abs style={{left: 760, top: 240, width: 300, height: 760, borderRadius: 150, border: `6px dashed ${G2}`, zIndex: 13, opacity: k, transform: `scale(${lerp(1.3, 1, k)})`}} />; })()}
    </Scene>
    {/* 5 mesinha pequena para o gelo */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} zoom={[1.0, 1.2]} pan={[0, 0, 0, -120]}>
      <Porch t={t} fw={-10} />
      <TinyTable x={420} y={760} t={t} bucket={P(t, W(4, 'gelo') - 0.2, W(4, 'gelo') + 0.5, E.io)} />
      <Char t={t} x={140} y={420} s={0.75} {...MARINA} expr={t > W(4, 'pequena') ? 'shock' : 'neutral'} armR={-60} look={1} z={8} />
      {t > W(4, 'gelo') + 0.4 && <Abs style={{left: 560, top: 640, zIndex: 30, fontSize: 70, transform: `scale(${P(t, W(4, 'gelo') + 0.4, W(4, 'gelo') + 0.7, E.back)})`}}>💦</Abs>}
    </Scene>
    {/* 6 "a gente sempre dá um jeito" */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} zoom={[1.05, 1.0]}>
      <Porch t={t} fw={-10} />
      <Char t={t} x={300} y={330} s={0.95} {...RAFA} expr="smile" talk={t > L(5) && t < LE(5)} armL={-70} armR={-70} look={0} z={8} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, transparent 35%, rgba(0,0,0,.55) 100%)', zIndex: 9}} />
    </Scene>
    {/* 7 Marina abre o site */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} bg="#1C1814" zoom={[1.0, 1.06]}>
      <Bokeh t={t} n={12} color="231,185,90" />
      <Phone x={290} y={200} w={500} glow={`${G}55`}><div style={{height: '100%', background: '#fff'}}><StatusBar />
        <div style={{display: 'flex', justifyContent: 'center', padding: '10px 0 16px', borderBottom: '1px solid #eee'}}><Img src={staticFile('story/surgilar_logo.png')} style={{height: 46}} /></div>
        <div style={{margin: 18, borderRadius: 18, overflow: 'hidden', background: '#f7f5f0', height: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lerp(0.9, 1, P(t, W(6, 'medellín') - 0.3, W(6, 'medellín') + 0.2, E.back))})`}}><Img src={staticFile('story/medellin_cut.png')} style={{width: '96%'}} /></div>
        <div style={{padding: '0 22px', fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: INK}}>Conjunto Medellín</div>
        <div style={{padding: '6px 22px', fontSize: 19, color: '#6A615C', fontWeight: 600}}>Tricô Náutico Verde</div>
        <div style={{margin: '18px 22px', height: 62, borderRadius: 16, background: G, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20}}>Ver detalhes</div>
      </div></Phone>
    </Scene>
    {/* 8 quatro poltronas + mesa champanheira */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} bg={CREAM} zoom={[1.0, 1.05]}>
      <Abs style={{left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 80, color: INK}}>Conjunto Medellín</Abs>
      <Abs style={{left: 0, right: 0, top: 248, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 38, color: G}}>foto real do produto</Abs>
      <Medellin x={50} y={340} w={940} />
      <Spec t={t} at={W(7, 'quatro')} x={60} y={860} title="4 poltronas" sub="89 × 61 × 99 cm" />
      <Spec t={t} at={W(7, 'mesa')} x={520} y={860} title="Mesa champanheira" sub="41 cm × Ø 70 cm" />
      <Spec t={t} at={W(7, 'inox')} x={270} y={1000} title="Cuba de inox" sub="para o gelo e o espumante" />
    </Scene>
    {/* 9 materiais */}
    <Scene t={t} a={L(8) - 0.1} b={L(9) - 0.1} bg={CREAM} zoom={[1.08, 1.0]}>
      <Abs style={{left: -260, top: 230, width: 1600, zIndex: 2}}><Img src={staticFile('story/medellin_cut.png')} style={{width: '100%'}} /></Abs>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${CREAM}00 40%, ${CREAM} 72%)`, zIndex: 3}} />
      <Spec t={t} at={W(8, 'tricô')} x={70} y={860} title="Tricô náutico verde" sub="trama das poltronas" />
      <Spec t={t} at={W(8, 'cumaru')} x={430} y={990} title="Madeira cumaru" sub="tampo da mesa" />
      <Spec t={t} at={W(8, 'alumínio')} x={120} y={1120} title="Alumínio · solda TIG" sub="pintura epóxi preta" />
    </Scene>
    {/* 10 cada um no seu lugar, brinde */}
    <Scene t={t} a={L(9) - 0.1} b={ctaA} zoom={[1.0, 1.07]}>
      <Porch t={t} fw={W(9, 'brinde') - 0.3} />
      <Medellin x={60} y={600} w={960} warm={0.5} z={8} />
      <Char t={t} x={20} y={420} s={0.52} {...MARINA} expr="happy" armR={-150} look={1} z={6} />
      <Char t={t} x={260} y={360} s={0.52} {...RAFA} expr="happy" armR={-150} look={1} z={6} />
      <Char t={t} x={560} y={360} s={0.52} {...BIA} expr="happy" armL={-150} look={-1} z={6} />
      <Char t={t} x={790} y={420} s={0.52} {...LEO} expr="happy" armL={-150} look={-1} z={6} />
      {t > W(9, 'brinde') && <Abs style={{left: 0, right: 0, top: 250, textAlign: 'center', zIndex: 30, fontFamily: SERIF, fontStyle: 'italic', fontSize: 96, color: G2, transform: `scale(${P(t, W(9, 'brinde'), W(9, 'brinde') + 0.4, E.back)})`, textShadow: '0 8px 30px rgba(0,0,0,.6)'}}>Saúde! 🥂</Abs>}
      <Abs style={{left: 0, right: 0, top: 1130, textAlign: 'center', zIndex: 30, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: '#fff', opacity: 0.85 * P(t, L(9) + 0.6, L(9) + 1.0)}}>Valor de hoje no site</Abs>
      <Bokeh t={t} n={14} color="255,200,110" z={14} />
    </Scene>
    <Cta t={t} a={ctaA} pressAt={W(10, 'surgilar') + 0.4} callAt={W(10, 'chama')} handle="@surgilar" accent={G} bg="#14110E"
      logo={<div style={{width: 300, height: 300, borderRadius: 60, background: CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px ${G}55`}}><Img src={staticFile('story/surgilar_logo.png')} style={{width: 260}} /></div>}
      title="SURGILAR" sub="Móveis de alto padrão" callA="Chama no" callB="DIRECT" />
    <Caption t={t} tl={tl} accent={G2} keys={['quatro', 'três', 'virada', 'brinde', 'bamba', 'pé', 'pequena', 'gelo', 'jeito', 'medellín', 'champanheira', 'inox', 'tricô', 'cumaru', 'alumínio', 'lugar']} hide={[10]} until={ctaA} ink={(tt) => (tt > L(7) - 0.1 && tt < L(9) - 0.1)} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
