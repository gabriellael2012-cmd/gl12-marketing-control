import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hsurgi.json';
import {Abs, Bokeh, Caption, Char, clamp, Cta, E, Img, lerp, P, Phone, SANS, Scene, StatusBar, staticFile, Tags, TL, useFonts} from './Story';

const tl = tlj as TL;
export const HSURGI_LEN = Math.round(tl.total * 60);
const G = '#C99834', G2 = '#E7B95A', CREAM = '#F5F0E7';
const SERIF = 'Georgia,"Times New Roman",serif';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };
const CL = {skin: '#F0C5A2', hair: '#5A3522', hairStyle: 'bun' as const, shirt: '#B8862E', pants: '#3A2F2A', seed: 4};

const Lights: React.FC<{t: number; on?: number; y?: number; n?: number}> = ({t, on = 0, y = 130, n = 12}) => <>
  <svg style={{position: 'absolute', left: 0, top: y - 20, zIndex: 4}} width={1080} height={120}><path d={`M0 20 Q540 ${110} 1080 20`} stroke="#2a2420" strokeWidth={4} fill="none" /></svg>
  {Array.from({length: n}).map((_, i) => { const x = 40 + i * (1000 / (n - 1)); const yy = y + Math.sin((x / 1080) * Math.PI) * 88; const lit = t >= on + i * 0.07; const fl = 0.75 + 0.25 * Math.sin(t * 5 + i * 2);
    return <Abs key={i} style={{left: x - 10, top: yy - 4, width: 20, height: 26, borderRadius: '50% 50% 45% 45%', background: lit ? ['#FFD978', '#FFB86B', '#FFF1C1'][i % 3] : '#5b5148', boxShadow: lit ? `0 0 ${30 * fl}px ${12 * fl}px rgba(255,200,110,.55)` : 'none', zIndex: 5}} />; })}
</>;
const Tree: React.FC<{t: number; x: number; y: number; s?: number}> = ({t, x, y, s = 1}) => <Abs style={{left: x, top: y, width: 300 * s, height: 460 * s, zIndex: 3}}>
  <svg width={300 * s} height={460 * s} viewBox="0 0 300 460">
    <rect x={135} y={400} width={30} height={50} fill="#6B4A2E" />
    {[[150, 20, 90, 160], [150, 110, 125, 280], [150, 210, 150, 410]].map(([cx, top, hw, bot], i) => <path key={i} d={`M${cx} ${top} L${cx + hw} ${bot} L${cx - hw} ${bot} Z`} fill={['#2E6B46', '#265C3C', '#1F4E33'][i]} />)}
    {Array.from({length: 14}).map((_, i) => <circle key={i} cx={90 + ((i * 53) % 130)} cy={130 + ((i * 37) % 260)} r={7} fill={['#FFD978', '#E8572F', '#FFF1C1'][i % 3]} opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />)}
    <path d="M150 0 l9 22 l23 2 l-18 15 l6 23 l-20 -12 l-20 12 l6 -23 l-18 -15 l23 -2 Z" fill="#FFD978" />
  </svg>
</Abs>;
const Living: React.FC = () => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#3B2E2A 0%,#4A3A33 60%,#6B5040 60%,#5A4233 100%)'}} />
  <Abs style={{left: 600, top: 240, width: 380, height: 520, borderRadius: 10, background: 'linear-gradient(180deg,#0F1A2E,#1B2B47)', border: '12px solid #D9CBB6'}}><div style={{position: 'absolute', left: 178, top: 0, width: 12, height: '100%', background: '#D9CBB6'}} /></Abs>
</>;
const Chair: React.FC<{x: number; y: number; s?: number; crack?: number; fade?: number; rot?: number}> = ({x, y, s = 1, crack = 0, fade = 0, rot = 0}) => { const c = fade > 0 ? '#D9D3C2' : '#F1EFE9';
  return <Abs style={{left: x, top: y, width: 260 * s, height: 360 * s, zIndex: 6, transform: `rotate(${rot}deg)`, filter: `saturate(${1 - fade}) brightness(${1 - fade * 0.12})`}}>
    <svg width={260 * s} height={360 * s} viewBox="0 0 260 360">
      <path d="M50 20 Q130 0 210 20 L200 170 L60 170 Z" fill={c} stroke="#bdb7a8" strokeWidth={3} />
      {[80, 110, 140, 170].map((xx) => <rect key={xx} x={xx - 6} y={40} width={12} height={110} rx={6} fill="#cfc9b9" />)}
      <path d="M30 170 L230 170 L220 205 L40 205 Z" fill={c} stroke="#bdb7a8" strokeWidth={3} />
      <path d="M48 205 L30 350 M212 205 L230 350 M80 205 L92 330 M180 205 L168 330" stroke={c} strokeWidth={18} strokeLinecap="round" />
      <ellipse cx={150} cy={120} rx={34} ry={20} fill="#c9b98f" opacity={fade * 0.5} /><ellipse cx={90} cy={190} rx={30} ry={8} fill="#b9a982" opacity={fade * 0.5} />
      {crack > 0 && <path d="M70 30 L95 70 L82 95 L110 130 L100 160" stroke="#3a3530" strokeWidth={4} fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - crack)} strokeLinecap="round" />}
    </svg>
  </Abs>; };
const Porch: React.FC<{t: number; on?: number}> = ({t, on = -5}) => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#0C1424 0%,#15203A 55%,#4A3A30 55%,#3A2D25 100%)'}} />
  {Array.from({length: 30}).map((_, i) => <Abs key={i} style={{left: (i * 137) % 1080, top: 30 + ((i * 71) % 380), width: 3, height: 3, borderRadius: 2, background: '#fff', opacity: 0.3 + 0.4 * Math.sin(t * 2 + i)}} />)}
  <Abs style={{left: 0, top: 1040, width: 1080, height: 12, background: '#5A463A'}} />
  {Array.from({length: 7}).map((_, i) => <Abs key={i} style={{left: 20 + i * 160, top: 1052, width: 120, height: 400, background: 'rgba(0,0,0,.08)'}} />)}
  <Abs style={{left: 40, top: 640, width: 140, height: 420}}><div style={{position: 'absolute', left: 30, top: 300, width: 80, height: 120, borderRadius: '10px 10px 30px 30px', background: '#7A4E32'}} />{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 70 - 60 + i * 18, top: 60 + (i % 2) * 40, width: 70, height: 250, borderRadius: '50%', background: '#2E5E3E', transform: `rotate(${-30 + i * 15}deg)`, transformOrigin: '50% 100%'}} />)}</Abs>
  <Lights t={t} on={on} y={180} />
</>;
const Spec: React.FC<{t: number; at: number; x: number; y: number; title: string; sub: string}> = ({t, at, x, y, title, sub}) => { const k = P(t, at, at + 0.4, E.back); return <Abs style={{left: x, top: y, zIndex: 30, transform: `scale(${k})`, background: '#fff', borderRadius: 24, padding: '18px 26px', boxShadow: '0 20px 40px rgba(0,0,0,.35)', fontFamily: SANS, display: 'flex', alignItems: 'center', gap: 16}}><div style={{width: 18, height: 18, borderRadius: '50%', background: G, boxShadow: `0 0 0 7px ${G}44`}} /><div><b style={{display: 'block', fontSize: 32, color: '#2A2523'}}>{title}</b><span style={{fontSize: 22, color: '#6A615C', fontWeight: 600}}>{sub}</span></div></Abs>; };
const Capri: React.FC<{x: number; y: number; w: number; warm?: number; z?: number}> = ({x, y, w, warm = 0, z = 8}) => <>
  <Abs style={{left: x + w * 0.05, top: y + w * 0.5, width: w * 0.9, height: w * 0.1, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.55), rgba(0,0,0,0))', zIndex: z - 1}} />
  <Img src={staticFile('story/capri_cut.png')} style={{position: 'absolute', left: x, top: y, width: w, zIndex: z, filter: warm ? `brightness(${1 - warm * 0.18}) sepia(${warm * 0.25}) saturate(${1 + warm * 0.1})` : undefined}} />
</>;

export const HSurgi: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.15;
  return <AbsoluteFill style={{background: '#14110E', fontFamily: SANS}}>
    {/* 1 família no Natal */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.06]}>
      <Living /><Tree t={t} x={640} y={500} s={1.0} />
      <Char t={t} x={140} y={340} s={0.95} {...CL} expr="happy" armR={-140} look={1} z={6} />
      <Phone x={480} y={420} w={300} rot={-6} z={20}><div style={{height: '100%', background: '#ECE5DD'}}><div style={{background: '#075E54', color: '#fff', paddingBottom: 10}}><StatusBar dark /><div style={{padding: '0 16px', fontWeight: 800, fontSize: 17}}>Família ❤️</div></div>
        {[['Natal aqui em casa esse ano! 🎄', 0.4], ['Vamos todos! 🙌', 1.0], ['Eu levo a sobremesa', 1.5]].map(([m, at], i) => t > Number(at) && <div key={i} style={{margin: '10px 12px', background: i === 0 ? '#DCF8C6' : '#fff', borderRadius: 14, padding: '10px 12px', fontSize: 16, fontWeight: 600, marginLeft: i === 0 ? 50 : 12}}>{m}</div>)}</div></Phone>
    </Scene>
    {/* 2 luzes */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} zoom={[1.0, 1.05]}>
      <Living /><Tree t={t} x={640} y={500} />
      <Lights t={t} on={W(1, 'pendurou')} y={200} />
      <Char t={t} x={200} y={330} s={0.95} {...CL} expr="smile" armR={-160} armL={-150} look={0} z={6} />
      <Bokeh t={t} n={14} color="255,200,110" />
    </Scene>
    {/* 3 olhou a varanda */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} zoom={[1.0, 1.14]} pan={[0, 0, -120, 0]}>
      <Living />
      <Abs style={{left: 600, top: 240, width: 380, height: 520, overflow: 'hidden', borderRadius: 10, zIndex: 2}}><div style={{position: 'absolute', left: -560, top: -240, width: 1080, height: 1920, transform: 'scale(.55)', transformOrigin: '50% 30%'}}><Porch t={t} /><Chair x={400} y={760} /><Chair x={620} y={780} fade={1} /></div></Abs>
      <Char t={t} x={170} y={340} s={0.95} {...CL} expr="neutral" armR={-10} look={1} z={6} />
    </Scene>
    {/* 4 cadeiras de plástico */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} zoom={[1.0, 1.18]} pan={[0, 0, 60, -80]}>
      <Porch t={t} />
      <Chair x={160} y={640} s={1.1} fade={P(t, W(3, 'desbotadas'), W(3, 'desbotadas') + 0.6)} rot={-3} />
      <Chair x={420} y={660} s={1.1} fade={P(t, W(3, 'desbotadas'), W(3, 'desbotadas') + 0.6)} crack={P(t, W(3, 'trincada'), W(3, 'trincada') + 0.5)} />
      <Chair x={680} y={640} s={1.1} fade={P(t, W(3, 'desbotadas'), W(3, 'desbotadas') + 0.6)} rot={4} />
      {t > W(3, 'trincada') + 0.3 && <Abs style={{left: 460, top: 640, width: 180, height: 220, borderRadius: '50%', border: '6px solid #E8572F', zIndex: 20, transform: `scale(${P(t, W(3, 'trincada') + 0.3, W(3, 'trincada') + 0.6, E.back)})`}} />}
    </Scene>
    {/* 5 não era a varanda */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} zoom={[1.05, 1.0]}>
      <Porch t={t} />
      <Chair x={600} y={660} fade={1} crack={1} />
      <Char t={t} x={170} y={330} s={0.95} {...CL} expr="sad" armL={6} armR={-6} look={1} z={8} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 40% 40%, transparent 30%, rgba(0,0,0,.5) 100%)', zIndex: 9}} />
    </Scene>
    {/* 6 conheceu o Capri */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg="#1C1814" zoom={[1.0, 1.06]}>
      <Bokeh t={t} n={12} color="231,185,90" />
      <Phone x={290} y={200} w={500} glow={`${G}55`}><div style={{height: '100%', background: '#fff'}}><StatusBar />
        <div style={{display: 'flex', justifyContent: 'center', padding: '10px 0 16px', borderBottom: '1px solid #eee'}}><Img src={staticFile('story/surgilar_logo.png')} style={{height: 44}} /></div>
        <div style={{margin: 18, borderRadius: 18, overflow: 'hidden', background: '#f7f5f0', height: 360, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile('story/capri.png')} style={{width: '108%'}} /></div>
        <div style={{padding: '0 22px', fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: '#2A2523'}}>Conjunto Capri</div>
        <div style={{padding: '6px 22px', fontSize: 19, color: '#6A615C', fontWeight: 600}}>Corda Náutica Verde</div>
        <div style={{margin: '18px 22px', height: 62, borderRadius: 16, background: G, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20}}>Ver detalhes</div>
      </div></Phone>
    </Scene>
    {/* 7 materiais */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} bg={CREAM} zoom={[1.0, 1.05]}>
      <Abs style={{left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 76, color: '#2A2523'}}>Conjunto Capri</Abs>
      <Abs style={{left: 0, right: 0, top: 262, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: G}}>foto real do produto</Abs>
      <Capri x={90} y={360} w={900} />
      <Spec t={t} at={W(6, 'corda')} x={70} y={880} title="Corda náutica" sub="trama verde" />
      <Spec t={t} at={W(6, 'madeira')} x={560} y={880} title="Madeira cumaru" sub="estrutura aparente" />
      <Spec t={t} at={W(6, 'alumínio')} x={250} y={1020} title="Estrutura de alumínio" sub="solda TIG · pintura epóxi" />
    </Scene>
    {/* 8 áreas externas */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} zoom={[1.0, 1.06]}>
      <Porch t={t} />
      <Capri x={110} y={640} w={860} warm={0.6} />
      <Abs style={{left: 0, right: 0, top: 380, textAlign: 'center', zIndex: 20, fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: G2, opacity: P(t, L(7), L(7) + 0.4), textShadow: '0 6px 30px rgba(0,0,0,.6)'}}>feito para áreas externas</Abs>
    </Scene>
    {/* 9 família reparou no lugar */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} zoom={[1.0, 1.07]}>
      <Porch t={t} />
      <Capri x={110} y={660} w={860} warm={0.6} z={8} />
      <Char t={t} x={30} y={420} s={0.72} {...CL} expr="happy" armR={-60} look={1} z={12} />
      <Char t={t} x={760} y={430} s={0.7} skin="#C98D66" hair="#2B1D16" hairStyle="short" shirt="#2E5E3E" pants="#2A2A33" expr="happy" armL={-60} look={-1} z={12} seed={7} />
      <Char t={t} x={600} y={560} s={0.5} skin="#E9B48C" hair="#7A4E32" hairStyle="long" shirt="#B3262A" pants="#2A2A33" expr="smile" look={-1} z={13} seed={9} />
      <Bokeh t={t} n={16} color="255,200,110" z={14} />
    </Scene>
    <Cta t={t} a={ctaA} pressAt={W(9, 'surgilar') + 0.4} callAt={W(9, 'chama')} handle="@surgilar" accent={G} bg="#14110E"
      logo={<div style={{width: 300, height: 300, borderRadius: 60, background: CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px ${G}55`}}><Img src={staticFile('story/surgilar_logo.png')} style={{width: 250}} /></div>}
      title="SURGILAR" sub="Móveis de alto padrão" callA="Chama no" callB="DIRECT" />
    <Caption t={t} tl={tl} accent={G2} keys={['natal', 'luzes', 'varanda', 'plástico', 'trincada', 'imaginava', 'capri', 'corda', 'cumaru', 'alumínio', 'externas', 'lugar']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
