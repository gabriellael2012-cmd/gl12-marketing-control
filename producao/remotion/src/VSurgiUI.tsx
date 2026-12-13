import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, Backdrop, cl, Counter, Cube, Donut, E, Glass, Grain, KText, lerp, P, rnd, SANS, Sc, Tap} from './UiKit';
import {Cta} from './Story';

export const SURGIUI_LEN = 1800;
const BP = 60 / 112.3, SL = 8 * BP;
const S = (i: number) => i * SL;
const G = '#D3A23A', G2 = '#EFC76B', CREAM = '#F6F0E4', INK = '#241E1A';
const FR = '"UiFr900", Georgia, serif', FRI = '"UiFr600i", Georgia, serif';
const useFr = () => { const [h] = useState(() => delayRender('ui-fr')); useEffect(() => { Promise.all([new FontFace('UiFr900', `url(${staticFile('ui/fr900.woff2')})`, {weight: '900'}).load(), new FontFace('UiFr600i', `url(${staticFile('ui/fr600i.woff2')})`, {style: 'italic', weight: '600'}).load()]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h)); }, [h]); };
const Kick: React.FC<{t: number; a: number; text: string; top: number; color?: string}> = ({t, a, text, top, color = G2}) => <Abs style={{left: 0, right: 0, top, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: '0.42em', color, opacity: P(t, a, a + 0.4), zIndex: 40}}>{text}</Abs>;

const COLS = [
  {n: 'Azul royal', hex: '#1F5FE0', src: 'ui/puff_blue.png', cut: true}, {n: 'Laranja', hex: '#F26B1D', src: 'ui/puff6.jpeg'}, {n: 'Vermelho', hex: '#C41C27', src: 'ui/puff5.jpeg'},
  {n: 'Roxo', hex: '#7B3DE0', src: 'ui/puff2.jpeg'}, {n: 'Turquesa', hex: '#19B5CF', src: 'ui/puff1.jpeg'}];

/* 1 — 365 dias */
const S1: React.FC<{t: number}> = ({t}) => {
  const cols = 18, rows = 21; const lit = Math.floor(365 * E.out(cl((t - 0.3) / 2.3))); const dim = P(t, 3.0, 3.5);
  const outTop = P(t, 2.9, 3.2, E.inq);
  return <>
    <Abs style={{left: 0, right: 0, top: 190, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: '0.34em', color: G2, opacity: P(t, 0.1, 0.5) * (1 - outTop), zIndex: 40}}>A SUA VARANDA TEM</Abs>
    <div style={{opacity: 1 - outTop}}><Counter t={t} a={0.3} b={2.6} to={365} size={360} top={240} color="#fff" /></div>
    <Abs style={{left: 0, right: 0, top: 600, textAlign: 'center', fontFamily: FRI, fontStyle: 'italic', fontWeight: 600, fontSize: 84, color: G2, opacity: P(t, 2.3, 2.7) * (1 - outTop), zIndex: 40}}>dias por ano.</Abs>
    <KText t={t} a={3.15} words={['Quantos', 'você', 'aproveita?']} size={128} top={280} hi={[2]} hiColor={G2} />
    {Array.from({length: 365}).map((_, i) => { const c = i % cols, r = Math.floor(i / cols); const on = i < lit; const wk = i % 7 >= 5; const x = 130 + c * (820 / (cols - 1)), y = 780 + r * (720 / (rows - 1));
      const op = !on ? 0.10 : lerp(0.95, wk ? 1 : 0.16, dim); const col = on ? (wk && dim > 0.5 ? G2 : G) : '#6b5a3a'; const sc = on && wk ? lerp(1, 1.5, dim) : 1;
      return <div key={i} style={{position: 'absolute', left: x - 9, top: y - 9, width: 18, height: 18, borderRadius: '50%', background: col, opacity: op, transform: `scale(${sc})`, boxShadow: on && wk && dim > 0.5 ? `0 0 18px ${G}` : undefined, zIndex: 20}} />; })}
  </>;
};

/* 2 — navegação no celular */
const PCARD = [['ui/puff1.jpeg', 'Turquesa'], ['ui/puff6.jpeg', 'Laranja'], ['ui/puff5.jpeg', 'Vermelho'], ['ui/puff2.jpeg', 'Roxo'], ['ui/puff9.jpeg', 'Verde-limão'], ['ui/puff12.jpeg', 'Ocre']];
const CHIPS = ['Puffs', 'Balanços', 'Chaises', 'Espreguiçadeiras', 'Mesas', 'Conjuntos'];
const S2: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const scroll = E.io(cl((lt - 1.0) / 1.7)) * 330; const act = Math.min(5, Math.floor(lt / 0.7)); const tapT = a + 3.35;
  const fl = Math.sin(t * 1.4) * 10;
  return <>
    <KText t={t} a={a + 0.1} words={['Escolha', 'pelo', 'celular.']} size={118} top={150} hi={[2]} hiColor={G2} width={1000} />
    <div style={{position: 'absolute', left: 250, top: 440 + fl, width: 580, height: 1060, zIndex: 30, transform: `perspective(1700px) rotateX(9deg) rotateY(${-16 + Math.sin(t * 0.8) * 3}deg)`, transformStyle: 'preserve-3d'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 78, background: '#0b0b0d', padding: 16, boxShadow: `0 0 0 3px #2b2b30, 0 60px 120px rgba(0,0,0,.65), 0 0 120px ${G}33`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 64, overflow: 'hidden', background: '#fff', fontFamily: SANS, color: INK}}>
          <div style={{position: 'absolute', left: '50%', top: 14, width: 150, height: 40, borderRadius: 24, background: '#000', transform: 'translateX(-50%)', zIndex: 20}} />
          <div style={{height: 70}} />
          <div style={{display: 'flex', justifyContent: 'center', paddingBottom: 14}}><Img src={staticFile('ui/surgilar_logo.png')} style={{height: 46}} /></div>
          <div style={{margin: '0 24px', height: 56, borderRadius: 18, background: '#F1EEE8', display: 'flex', alignItems: 'center', padding: '0 20px', fontSize: 24, color: '#8a8378', fontWeight: 600}}>🔍  Buscar móveis…</div>
          <div style={{height: 76, overflow: 'hidden', margin: '16px 0 4px', position: 'relative'}}><div style={{display: 'flex', gap: 12, paddingLeft: 24, transform: `translateX(${-lerp(0, 230, E.io(cl((lt - 0.7) / 2.4)))}px)`, whiteSpace: 'nowrap'}}>
            {CHIPS.map((c, i) => <div key={c} style={{padding: '14px 26px', borderRadius: 40, fontSize: 24, fontWeight: 800, background: i === 0 ? G : '#F1EEE8', color: i === 0 ? '#fff' : '#6f6a60', transform: i === 0 ? 'scale(1.04)' : undefined}}>{c}</div>)}</div></div>
          <div style={{position: 'relative', height: 760, overflow: 'hidden'}}><div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, padding: '8px 24px', transform: `translateY(${-scroll}px)`}}>
            {PCARD.map(([src, nm], i) => { const k = P(lt, 0.3 + i * 0.09, 0.8 + i * 0.09, E.back); const hot = i === 1 && lt > 3.3; return <div key={nm} style={{borderRadius: 22, background: '#fff', border: `2px solid ${hot ? G : '#eee'}`, boxShadow: hot ? `0 0 0 6px ${G}33, 0 20px 40px rgba(0,0,0,.18)` : '0 6px 18px rgba(0,0,0,.08)', overflow: 'hidden', transform: `scale(${Math.min(1, k) * (hot ? 1.05 : 1)})`, opacity: cl(k * 2)}}>
              <div style={{height: 240, background: '#fff'}}><Img src={staticFile(src)} style={{width: '120%', marginLeft: '-10%', marginTop: '-6%'}} /></div>
              <div style={{padding: '10px 16px 16px'}}><div style={{fontSize: 24, fontWeight: 800}}>Puff Comfy</div><div style={{fontSize: 20, color: '#8a8378', fontWeight: 600}}>{nm}</div></div></div>; })}
          </div></div>
        </div>
      </div>
    </div>
    <Tap t={t} at={tapT} x={420 + 70} y={440 + 560} color={G2} />
  </>;
};

/* 3 — escolha da cor */
const S3: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const step = 0.78; const idx = cl(Math.floor((lt - 0.55) / step), 0, COLS.length - 1); const sp = cl(((lt - 0.55) - idx * step) / 0.42); const prev = Math.max(0, idx - 1);
  const cur = COLS[idx], pv = COLS[prev]; const changing = idx > 0 && sp < 1;
  const Pic: React.FC<{c: typeof COLS[number]; k: number; dir: number}> = ({c, k, dir}) => <Abs style={{left: 0, top: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateX(${dir * (1 - k) * 700}px) rotateY(${dir * (1 - k) * 50}deg) scale(${lerp(0.8, 1, k)})`, opacity: k, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined}}><Img src={staticFile(c.src)} style={{width: c.cut ? '78%' : '112%', height: c.cut ? '78%' : undefined, objectFit: 'contain'}} /></Abs>;
  return <>
    <KText t={t} a={a + 0.1} words={['Escolha', 'a', 'sua', 'cor.']} size={118} top={150} hi={[3]} hiColor={cur.hex} width={1000} />
    <Abs style={{left: 40, top: 380, width: 1000, height: 1000, borderRadius: '50%', background: `radial-gradient(circle, ${cur.hex}77 0%, ${cur.hex}00 66%)`, zIndex: 8, opacity: 0.9}} />
    <Glass x={150} y={450} w={780} h={780} r={72} tint="rgba(255,255,255,.95)" border="rgba(255,255,255,.9)" style={{overflow: 'hidden', perspective: 1200, background: '#fff', transform: `perspective(1600px) rotateY(${Math.sin(t * 1.1) * 7}deg) rotateX(${Math.cos(t * 0.9) * 3}deg)`}}>
      <Abs style={{left: 0, top: 0, right: 0, bottom: 0, background: `radial-gradient(circle at 50% 60%, ${cur.hex}22, #fff 70%)`}} />
      {changing && <Pic c={pv} k={1 - sp} dir={-1} />}<Pic c={cur} k={changing ? sp : 1} dir={1} />
    </Glass>
    <Abs style={{left: 0, right: 0, top: 1280, display: 'flex', justifyContent: 'center', gap: 26, zIndex: 40}}>
      {COLS.map((c, i) => { const on = i === idx; const k = P(lt, 0.2 + i * 0.08, 0.6 + i * 0.08, E.back); return <div key={c.n} style={{width: 118, height: 118, borderRadius: '50%', background: c.hex, border: `6px solid ${on ? '#fff' : 'rgba(255,255,255,.25)'}`, boxShadow: on ? `0 0 40px ${c.hex}, 0 0 0 6px ${c.hex}55` : undefined, transform: `scale(${Math.min(1, k) * (on ? 1.14 : 0.92)})`}} />; })}
    </Abs>
    <Abs style={{left: 0, right: 0, top: 1420, textAlign: 'center', fontFamily: FR, fontWeight: 900, fontSize: 96, color: '#fff', letterSpacing: '-0.03em', zIndex: 40, textShadow: `0 0 40px ${cur.hex}88`, opacity: cl((lt - 0.4) / 0.3)}}>{cur.n}</Abs>
  </>;
};

/* 4 — números */
const S4: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a;
  const Card: React.FC<{x: number; y: number; w: number; h: number; d: number; children: React.ReactNode}> = ({x, y, w, h, d, children}) => { const k = P(lt, d, d + 0.6, E.back); return <Glass x={x} y={y} w={w} h={h} r={40} style={{transform: `perspective(1200px) translateY(${(1 - Math.min(1, k)) * 160}px) rotateX(${(1 - Math.min(1, k)) * -40}deg) scale(${lerp(0.85, 1, Math.min(1, k))})`, opacity: cl(k * 1.8), padding: 30, boxSizing: 'border-box'}}>{children}</Glass>; };
  const lab = (s: string) => <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: G2, letterSpacing: '0.08em', textTransform: 'uppercase'}}>{s}</div>;
  return <>
    <KText t={t} a={a + 0.05} words={['Os', 'números', 'do', 'Puff', 'Comfy.']} size={104} top={160} hi={[3, 4]} hiColor={G2} width={1000} />
    <Card x={60} y={470} w={470} h={300} d={0.4}>{lab('Enchimento')}<Counter t={t} a={a + 0.7} b={a + 2.0} to={400} size={150} top={0} left={0} width={420} align="left" color="#fff" z={5} /><Abs style={{left: 300, top: 150, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: G2}}>litros</Abs></Card>
    <Card x={550} y={470} w={470} h={300} d={0.55}>{lab('Suporta até')}<Abs style={{left: 30, top: 90, width: 420}}><Counter t={t} a={a + 0.85} b={a + 2.0} to={160} size={150} top={0} left={0} width={300} align="left" color="#fff" z={5} /><Abs style={{left: 290, top: 80, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: G2}}>kg</Abs></Abs></Card>
    <Card x={60} y={800} w={470} h={300} d={0.7}>{lab('Peso do puff')}<Abs style={{left: 30, top: 90, width: 420}}><Counter t={t} a={a + 1.0} b={a + 1.7} to={5} size={150} top={0} left={0} width={140} align="left" color="#fff" z={5} /><Abs style={{left: 140, top: 80, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: G2}}>kg</Abs></Abs></Card>
    <Card x={550} y={800} w={470} h={300} d={0.85}>{lab('Medidas')}<Abs style={{left: 30, top: 100, fontFamily: SANS, fontWeight: 900, fontSize: 76, color: '#fff', letterSpacing: '-0.04em', width: 420, lineHeight: 1.05}}>1,10 × 0,90<span style={{fontSize: 44, color: G2, marginLeft: 8}}>m</span></Abs></Card>
    <Card x={60} y={1130} w={960} h={340} d={1.0}>
      <div style={{display: 'flex', alignItems: 'center', gap: 44}}>
        <Donut size={240} pct={0.8 * E.out(cl((lt - 1.3) / 1.0))} color={G} track="rgba(255,255,255,.18)" stroke={34}><div style={{fontFamily: SANS, fontWeight: 900, fontSize: 56, color: '#fff'}}>80%</div></Donut>
        <div style={{fontFamily: SANS}}>{lab('Enchimento')}<div style={{fontWeight: 900, fontSize: 56, color: '#fff', marginTop: 10, lineHeight: 1.08, letterSpacing: '-0.03em'}}>80% isopor<br /><span style={{color: G2}}>20% espuma</span></div></div>
      </div>
    </Card>
  </>;
};

/* 5 — materiais */
const S5: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const chips = [['Corda náutica', 'trama verde'], ['Madeira cumaru', 'estrutura aparente'], ['Alumínio', 'solda TIG'], ['Pintura epóxi', 'eletrostática']];
  const k0 = P(lt, 0.2, 0.9, E.back);
  return <>
    <KText t={t} a={a + 0.05} words={['Feito', 'para', 'o', 'ar', 'livre.']} size={112} top={160} hi={[3, 4]} hiColor={G2} width={1000} />
    <Glass x={170} y={470} w={740} h={650} r={64} tint="rgba(255,255,255,.96)" border="rgba(255,255,255,.9)" style={{overflow: 'hidden', background: '#fff', transform: `perspective(1600px) rotateY(${-14 + Math.sin(t * 1.0) * 6}deg) rotateX(${4 + Math.cos(t * 0.8) * 2}deg) scale(${Math.min(1, k0)})`, opacity: cl(k0 * 1.6)}}>
      <Img src={staticFile('ui/capri.png')} style={{width: '116%', marginLeft: '-8%', marginTop: '-6%'}} />
      <Abs style={{left: 30, bottom: 26, background: INK, color: '#fff', borderRadius: 30, padding: '12px 26px', fontFamily: SANS, fontWeight: 800, fontSize: 30}}>Conjunto Capri</Abs>
    </Glass>
    {chips.map(([n, s], i) => { const k = P(lt, 0.9 + i * 0.22, 1.5 + i * 0.22, E.back); const col = i % 2, row = Math.floor(i / 2);
      return <Glass key={n} x={60 + col * 500} y={1190 + row * 150} w={470} h={125} r={36} style={{transform: `translateX(${(1 - Math.min(1, k)) * (col ? 500 : -500)}px) scale(${lerp(0.8, 1, Math.min(1, k))})`, opacity: cl(k * 1.8), display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', boxSizing: 'border-box'}}>
        <div style={{width: 20, height: 20, borderRadius: '50%', background: G, boxShadow: `0 0 0 8px ${G}44`, flex: 'none'}} /><div><div style={{fontWeight: 900, fontSize: 36, letterSpacing: '-0.02em', color: '#fff'}}>{n}</div><div style={{fontWeight: 600, fontSize: 24, color: G2}}>{s}</div></div></Glass>; })}
  </>;
};

/* 6 — cubo */
const S6: React.FC<{t: number; a: number}> = ({t, a}) => {
  const face = <div style={{width: '100%', height: '100%', background: CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile('ui/surgilar_logo.png')} style={{width: 300}} /></div>;
  const top = <div style={{width: '100%', height: '100%', background: `linear-gradient(135deg, ${G2}, ${G})`}} />;
  return <>
    <Kick t={t} a={a + 0.2} text="SURGILAR" top={190} />
    <Cube t={t} a={a + 0.1} size={380} x={540} y={760} faces={[face, face, face, face, top]} glow={`${G}88`} ring={G2} />
    <KText t={t} a={a + 0.9} words={['Fabricação', 'própria.']} size={128} top={1090} hi={[1]} hiColor={G2} width={1000} />
    <Abs style={{left: 0, right: 0, top: 1380, textAlign: 'center', fontFamily: FRI, fontStyle: 'italic', fontWeight: 600, fontSize: 62, color: G2, opacity: P(t, a + 1.9, a + 2.4), zIndex: 40}}>Puff Comfy · SurgiLar</Abs>
  </>;
};

export const VSurgiUI: React.FC = () => {
  useFr();
  const t = useCurrentFrame() / 60;
  return <AbsoluteFill style={{background: '#0E0B08', overflow: 'hidden'}}>
    <Backdrop t={t} base="#0E0B08" c1="rgba(211,162,58,.34)" c2="rgba(150,84,24,.30)" dots="rgba(246,240,228,.07)" />
    <Sc t={t} a={S(0)} b={S(1)} id="a1" first><S1 t={t} /></Sc>
    <Sc t={t} a={S(1)} b={S(2)} id="a2"><S2 t={t} a={S(1)} /></Sc>
    <Sc t={t} a={S(2)} b={S(3)} id="a3"><S3 t={t} a={S(2)} /></Sc>
    <Sc t={t} a={S(3)} b={S(4)} id="a4"><S4 t={t} a={S(3)} /></Sc>
    <Sc t={t} a={S(4)} b={S(5)} id="a5"><S5 t={t} a={S(4)} /></Sc>
    <Sc t={t} a={S(5)} b={S(6)} id="a6"><S6 t={t} a={S(5)} /></Sc>
    <Sc t={t} a={S(6)} b={S(7) + 0.2} id="a7" last>
      <Cta t={t} a={S(6) + 0.1} pressAt={S(6) + 4 * BP * 2 - 0.2} callAt={S(6) + 6 * BP + 0.4} handle="@surgilar" accent={G} bg="transparent"
        logo={<div style={{width: 300, height: 300, borderRadius: 60, background: CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px ${G}66`}}><Img src={staticFile('ui/surgilar_logo.png')} style={{width: 250}} /></div>}
        title="SURGILAR" sub="Móveis para áreas externas" callA="Chame no" callB="DIRECT" />
      <Abs style={{left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 30, color: '#9d9484', letterSpacing: '0.1em', opacity: P(t, S(6) + 6 * BP + 0.9, S(6) + 6 * BP + 1.3)}}>surgilar.com.br · valor de hoje no site</Abs>
    </Sc>
    <Grain />
    <AbsoluteFill style={{background: '#000', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.18), P(t, 29.6, 30))}} />
  </AbsoluteFill>;
};
