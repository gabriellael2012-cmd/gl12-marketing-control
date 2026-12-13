import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hclara.json';
import {Abs, Bokeh, Caption, Char, clamp, Cta, E, lerp, P, Phone, SANS, Scene, StatusBar, Tags, TL, useFonts} from './Story';
import {GMark} from './Logos';

const tl = tlj as TL;
export const HCLARA_LEN = Math.round(tl.total * 60);
const B = '#2F6BFF', NAVY = '#0B1640', RED = '#FF4D4D';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };
const CLARA = {skin: '#E2AE86', hair: '#3A2418', hairStyle: 'bun' as const, shirt: '#D94C6A', pants: '#2C3550', seed: 2};

const Brig: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <Abs style={{left: x, top: y, width: 70 * s, height: 64 * s}}>
  <svg width={70 * s} height={64 * s} viewBox="0 0 70 64"><path d="M6 34 L64 34 L56 62 L14 62 Z" fill="#C9302C" /><circle cx={35} cy={28} r={22} fill="#4A2A1E" />
    {[[26, 18], [40, 16], [32, 30], [46, 28], [22, 30]].map(([a, b], i) => <rect key={i} x={a} y={b} width={5} height={2.5} rx={1} fill={['#FFD978', '#fff', '#F7A8B8'][i % 3]} transform={`rotate(${i * 40} ${a} ${b})`} />)}</svg>
</Abs>;
const Star: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => <Abs style={{left: x, top: y, transform: `rotate(${rot}deg)`}}>
  <svg width={80 * s} height={80 * s} viewBox="0 0 80 80"><path d="M40 4 L50 28 L76 30 L56 48 L62 74 L40 60 L18 74 L24 48 L4 30 L30 28 Z" fill="#C98A4B" stroke="#fff" strokeWidth={3} strokeDasharray="4 4" /></svg>
</Abs>;
const Tray: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <Abs style={{left: x, top: y, width: 520 * s, height: 220 * s, zIndex: 12, transform: `scale(${s})`, transformOrigin: '0 0'}}>
  <div style={{position: 'absolute', left: 0, top: 120, width: 520, height: 40, borderRadius: 20, background: '#E9E2D4', boxShadow: '0 20px 30px rgba(0,0,0,.25)'}} />
  {[0, 1, 2, 3, 4].map((i) => <Brig key={i} x={30 + i * 92} y={68} />)}
  <Star x={60} y={0} rot={-12} /><Star x={330} y={-6} rot={14} />
</Abs>;
const Kitchen: React.FC = () => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#F4F1EC 0%,#ECE6DC 58%,#B9A790 58%,#A8957C 100%)'}} />
  {Array.from({length: 6}).map((_, r) => <Abs key={r} style={{left: 0, top: 180 + r * 90, width: 1080, height: 2, background: '#E2DACB'}} />)}
  <Abs style={{left: 640, top: 200, width: 320, height: 300, borderRadius: 14, background: 'linear-gradient(180deg,#1B2B6B,#3B5BD9)', border: '12px solid #fff'}}>{Array.from({length: 18}).map((_, i) => <div key={i} style={{position: 'absolute', left: (i * 53) % 290, top: (i * 37) % 270, width: 5, height: 5, borderRadius: '50%', background: '#fff', opacity: 0.8}} />)}</Abs>
  <Abs style={{left: 0, top: 960, width: 1080, height: 40, background: '#8A6F52', zIndex: 10}} />
</>;
const Tripod: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => <Abs style={{left: x, top: y, width: 200, height: 520, zIndex: 14}}>
  <svg width={200} height={520} viewBox="0 0 200 520"><path d="M100 220 L30 510 M100 220 L170 510 M100 220 L100 510" stroke="#2C3550" strokeWidth={8} strokeLinecap="round" /></svg>
  <div style={{position: 'absolute', left: 40, top: 0, width: 120, height: 230, borderRadius: 20, background: '#0c0d10', boxShadow: '0 0 0 3px #2b2e35'}}>
    <div style={{position: 'absolute', left: 12, top: 12, display: 'flex', alignItems: 'center', gap: 6, fontFamily: SANS, fontWeight: 800, fontSize: 16, color: '#fff'}}><span style={{width: 12, height: 12, borderRadius: '50%', background: RED, opacity: Math.floor(t * 2) % 2 ? 1 : 0.3}} />REC</div>
  </div>
</Abs>;
const Reel: React.FC<{t: number; prog: number; intro?: boolean; talk?: boolean}> = ({t, prog, intro, talk}) => <div style={{height: '100%', background: '#111', position: 'relative'}}>
  {intro ? <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#F4F1EC,#E2DACB)'}} /> : <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 45%,#F7E6D2,#D9B99A)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{position: 'relative', width: 300, height: 160, transform: `scale(${1 + 0.04 * Math.sin(t * 3)})`}}>{[0, 1, 2].map((i) => <Brig key={i} x={20 + i * 90} y={60} s={1.1} />)}<Star x={110} y={-30} s={1.1} rot={10} /></div>
  </div>}
  <div style={{position: 'absolute', left: 16, right: 16, bottom: 26, height: 6, background: 'rgba(255,255,255,.3)', borderRadius: 3}}><div style={{width: `${clamp(prog) * 100}%`, height: '100%', background: '#fff', borderRadius: 3}} /></div>
  <div style={{position: 'absolute', right: 14, bottom: 120, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center', color: '#fff', fontSize: 30}}><span>♡</span><span>💬</span><span>➤</span></div>
  {talk !== undefined && <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 22, color: '#555'}}>clara.doces</div>}
</div>;
const Graph: React.FC<{t: number; a: number; full?: number; top?: number}> = ({t, a, full = 0, top = 760}) => { const k = P(t, a, a + 1.2, E.io); const pts = Array.from({length: 40}).map((_, i) => { const x = i / 39; const drop = 1 - Math.min(1, x * 6); const y = lerp(Math.max(0.04, drop), lerp(1, 0.72, x), full); return [40 + x * 680, 40 + (1 - y) * 300]; }).filter((_, i) => i / 39 <= k);
  return <Abs style={{left: 140, top, width: 760, height: 400, background: '#fff', borderRadius: 30, boxShadow: '0 30px 60px rgba(0,0,0,.35)', zIndex: 30, fontFamily: SANS}}>
    <div style={{position: 'absolute', left: 30, top: 18, fontWeight: 800, fontSize: 26, color: NAVY}}>Retenção do vídeo <span style={{fontSize: 18, color: '#8A93A6', fontWeight: 700}}>· ilustração</span></div>
    <svg style={{position: 'absolute', left: 0, top: 50}} width={760} height={350}><polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={full > 0.5 ? B : RED} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" /></svg>
  </Abs>; };
const Clip: React.FC<{x: number; w: number; y: number; c: string; label: string; op?: number; cut?: number}> = ({x, w, y, c, label, op = 1, cut = 0}) => <div style={{position: 'absolute', left: x, top: y, width: w, height: 90, borderRadius: 14, background: c, opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 26, color: '#fff', letterSpacing: '0.04em', transform: `translateY(${cut * 140}px) rotate(${cut * 8}deg)`, boxShadow: '0 8px 20px rgba(0,0,0,.25)'}}>{label}</div>;
const Timeline: React.FC<{t: number}> = ({t}) => {
  const cut = P(t, W(6, 'introdução') - 0.1, W(6, 'introdução') + 0.4, E.inq), slide = P(t, W(6, 'doce') - 0.1, W(6, 'primeiro') + 0.2, E.io);
  const leg = P(t, W(6, 'legenda'), W(6, 'legenda') + 0.35, E.back), rit = P(t, W(6, 'ritmo') - 0.2, W(6, 'ritmo') + 0.3);
  const playX = 40 + ((t * 120) % 800);
  return <Abs style={{left: 60, top: 420, width: 960, height: 560, background: '#141A33', borderRadius: 30, boxShadow: '0 40px 80px rgba(0,0,0,.5)', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 30, top: 22, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: '#8FA8FF', letterSpacing: '0.1em'}}>EDIÇÃO · GL12 STUDIOS</div>
    {Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 40 + i * 100, top: 80, fontFamily: SANS, fontSize: 18, color: '#5C6A99'}}>{i}s</div>)}
    <Clip x={40} w={360} y={130} c="#5C6A99" label="INTRODUÇÃO" op={1 - cut} cut={cut} />
    <Clip x={lerp(410, 40, slide)} w={480} y={130} c={B} label="O DOCE" />
    <Clip x={40} w={480} y={250} c="#FFD25E" label="LEGENDA" op={leg} />
    {Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 60 + i * 100, top: 380, width: 8, height: 60, borderRadius: 4, background: '#fff', opacity: rit * (i % 2 ? 0.5 : 1), transform: `scaleY(${rit * (0.6 + 0.4 * Math.abs(Math.sin(t * 8 + i)))})`}} />)}
    {rit > 0 && <div style={{position: 'absolute', left: 60, top: 460, fontFamily: SANS, fontWeight: 800, fontSize: 22, color: '#8FA8FF', opacity: rit}}>CORTE NA BATIDA</div>}
    <div style={{position: 'absolute', left: playX, top: 110, width: 4, height: 360, background: RED}} />
    {cut > 0 && cut < 1 && <div style={{position: 'absolute', left: 380, top: 140, fontSize: 70, transform: `rotate(${-30 + cut * 60}deg)`}}>✂️</div>}
  </Abs>;
};
const Swipe: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => { const k = P(t, at, at + 0.45, E.inq); return <Abs style={{left: x, top: y - k * 700, opacity: 1 - k, zIndex: 20}}>
  <Phone x={0} y={0} w={240} z={20}><Reel t={t} prog={0.05} intro /></Phone>
  <Abs style={{left: 90, top: 380 + (1 - k) * 60, width: 60, height: 80, borderRadius: '30px 30px 26px 26px', background: '#E2AE86', zIndex: 60, opacity: k < 0.6 ? 1 : 0}} />
</Abs>; };
const Dm: React.FC<{t: number; at: number; y: number; txt: string}> = ({t, at, y, txt}) => { const k = P(t, at, at + 0.35, E.back); return <Abs style={{left: 120, top: y, zIndex: 40, transform: `scale(${k})`, transformOrigin: '0% 50%', display: 'flex', alignItems: 'center', gap: 18, background: '#fff', borderRadius: 26, padding: '18px 26px', boxShadow: '0 20px 40px rgba(10,20,60,.3)', fontFamily: SANS, maxWidth: 760}}>
  <div style={{width: 54, height: 54, borderRadius: '50%', background: `conic-gradient(#F58529,#DD2A7B,#8134AF,#F58529)`}} /><div><div style={{fontSize: 18, fontWeight: 800, color: '#8A93A6'}}>Direct · nova mensagem</div><div style={{fontSize: 30, fontWeight: 800, color: '#111'}}>{txt}</div></div></Abs>; };

export const HClara: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.15;
  return <AbsoluteFill style={{background: NAVY, fontFamily: SANS}}>
    {/* 1 gancho */}
    <Scene t={t} a={0} b={L(1) - 0.1} bg="#E7EDFF" zoom={[1.0, 1.06]}>
      <Bokeh t={t} n={10} color="47,107,255" />
      <Phone x={300} y={150} w={480} rot={-3}><Reel t={t} prog={P(t, 0, LE(0))} /></Phone>
      <Graph t={t} a={W(0, 'ninguém') - 0.4} />
    </Scene>
    {/* 2 Clara grava os doces */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} zoom={[1.0, 1.08]}>
      <Kitchen />
      <Char t={t} x={140} y={300} s={0.95} {...CLARA} expr="happy" armR={-60} armL={-60} look={1} z={8} />
      <Tray x={90} y={830} s={1} />
      <Tripod t={t} x={760} y={480} />
      <Bokeh t={t} n={10} color="255,210,140" z={15} />
    </Scene>
    {/* 3 introdução no vídeo */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.05} bg="#E7EDFF" zoom={[1.0, 1.1]}>
      <Phone x={290} y={180} w={500}><div style={{height: '100%', background: 'linear-gradient(180deg,#F4F1EC,#E2DACB)', position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 30, top: 160}}><div style={{position: 'relative'}}><Char t={t} x={0} y={0} s={0.95} {...CLARA} expr="smile" talk={t > L(2) && t < LE(2)} armR={-120} look={0} z={5} /></div></div>
        <div style={{position: 'absolute', left: 16, right: 16, bottom: 26, height: 6, background: 'rgba(0,0,0,.15)', borderRadius: 3}}><div style={{width: `${P(t, L(2), LE(2) + 0.6, (x) => x) * 18}%`, height: '100%', background: '#555', borderRadius: 3}} /></div>
        <div style={{position: 'absolute', left: 20, top: 70, fontFamily: SANS, fontWeight: 800, fontSize: 22, color: '#555'}}>clara.doces</div>
      </div></Phone>
    </Scene>
    {/* 4 seis segundos de introdução */}
    <Scene t={t} a={L(3) - 0.05} b={L(4) - 0.1} bg="#1A0F12" zoom={[1.05, 1.0]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%,#5A1820,#1A0F12 70%)'}} />
      {(() => { const n = Math.min(6, 1 + Math.floor(Math.max(0, t - L(3)) / 0.32)); const k = P(t, L(3), L(3) + 0.3, E.back); return <Abs style={{left: 0, right: 0, top: 160, textAlign: 'center', zIndex: 40, fontFamily: SANS, fontWeight: 900, fontSize: 340, color: RED, letterSpacing: '-0.06em', textShadow: '0 20px 60px rgba(255,60,60,.5)', transform: `scale(${k})`}}>{n}s</Abs>; })()}
      <Abs style={{left: 100, top: 640, width: 880, height: 110, borderRadius: 20, overflow: 'hidden', display: 'flex', zIndex: 30, fontWeight: 900, fontSize: 30, color: '#fff', letterSpacing: '0.04em'}}>
        <div style={{width: `${lerp(0, 72, P(t, L(3), W(3, 'introdução') + 0.5))}%`, background: '#5C6A99', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap'}}>INTRODUÇÃO</div>
        <div style={{flex: 1, background: '#D94C6A', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: P(t, W(3, 'doce') - 0.1, W(3, 'doce') + 0.3)}}>DOCE</div>
      </Abs>
    </Scene>
    {/* 5 quem assiste decide */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} bg="#E7EDFF" zoom={[1.0, 1.06]}>
      <Swipe t={t} at={W(4, 'poucos') - 0.2} x={80} y={330} />
      <Swipe t={t} at={W(4, 'segundos')} x={420} y={380} />
      <Swipe t={t} at={LE(4) - 0.15} x={740} y={330} />
      <Abs style={{left: 0, right: 0, top: 160, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 70, color: NAVY, letterSpacing: '-0.03em', opacity: P(t, L(4), L(4) + 0.3)}}>arrastou pra cima</Abs>
    </Scene>
    {/* 6 chamou a GL12 Studios */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg={NAVY} zoom={[1.0, 1.06]}>
      <Bokeh t={t} n={14} color="47,107,255" />
      {(() => { const k = P(t, W(5, 'gl12') - 0.1, W(5, 'gl12') + 0.35, E.back); return <Abs style={{left: 390, top: 380, width: 300, height: 300, borderRadius: 70, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k}) rotate(${(1 - k) * -20}deg)`, boxShadow: `0 0 120px ${B}aa`}}><GMark size={200} /></Abs>; })()}
      <Abs style={{left: 0, right: 0, top: 740, textAlign: 'center', fontWeight: 900, fontSize: 84, color: '#fff', letterSpacing: '-0.02em', opacity: P(t, W(5, 'gl12'), W(5, 'gl12') + 0.3)}}>GL12 STUDIOS</Abs>
    </Scene>
    {/* 7 edição */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} bg={NAVY} zoom={[1.0, 1.04]}>
      <Bokeh t={t} n={10} color="47,107,255" />
      <Timeline t={t} />
    </Scene>
    {/* 8 mesmo doce, outro começo */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} bg="#E7EDFF" zoom={[1.0, 1.05]}>
      <Abs style={{left: 130, top: 150, fontWeight: 900, fontSize: 40, color: '#8A93A6', letterSpacing: '0.1em'}}>ANTES</Abs>
      <Abs style={{left: 590, top: 150, fontWeight: 900, fontSize: 40, color: B, letterSpacing: '0.1em', opacity: P(t, W(7, 'outro') - 0.1, W(7, 'outro') + 0.2)}}>DEPOIS</Abs>
      <Phone x={110} y={220} w={380} rot={-3}><div style={{height: '100%', background: 'linear-gradient(180deg,#F4F1EC,#E2DACB)', filter: 'grayscale(.6)', position: 'relative'}}><div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 26, color: '#777'}}>"Oi, gente, tudo bem?…"</div></div></Phone>
      {(() => { const k = P(t, W(7, 'outro') - 0.1, W(7, 'outro') + 0.35, E.back); return <Abs style={{left: 570, top: 220, transform: `scale(${k})`, transformOrigin: '50% 50%'}}><Phone x={0} y={0} w={380} rot={3} glow={`${B}66`}><Reel t={t} prog={P(t, L(7), LE(8))} /></Phone></Abs>; })()}
    </Scene>
    {/* 9 assistiram até o fim + pedidos */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} bg="#E7EDFF" zoom={[1.0, 1.05]}>
      <Bokeh t={t} n={12} color="47,107,255" />
      <Graph t={t} a={L(8) - 0.2} full={1} top={740} />
      <Dm t={t} at={W(8, 'pedidos')} y={200} txt="Quero encomendar para a ceia!" />
      <Dm t={t} at={W(8, 'natal') + 0.1} y={350} txt="Ainda dá tempo para o Natal?" />
      <Dm t={t} at={W(8, 'chegar')} y={500} txt="Faz caixinha para presente?" />
      <Abs style={{left: 0, right: 0, top: 660, textAlign: 'center', fontSize: 22, fontWeight: 700, color: '#8A93A6'}}>mensagens de exemplo</Abs>
    </Scene>
    <Cta t={t} a={ctaA} pressAt={W(9, 'studios') + 0.3} callAt={W(9, 'comenta')} handle="@gl12studios.tec" accent={B} bg="#07090D"
      logo={<div style={{width: 300, height: 300, borderRadius: 70, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 90px ${B}88`}}><GMark size={190} /></div>}
      title="GL12 STUDIOS" sub="Sites · Edição · Redes sociais" callA="Comenta" callB="EDITAR" />
    <Caption t={t} tl={tl} accent="#5C8DFF" keys={['lindo', 'ninguém', 'começo', 'clara', 'natal', 'seis', 'introdução', 'doce', 'decide', 'segundos', 'gl12', 'cortaram', 'primeiro', 'legenda', 'ritmo', 'outro', 'fim', 'pedidos']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
