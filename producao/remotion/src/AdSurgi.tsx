import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import cams from './adcam.json';
import {Abs, E, lerp, prog, rnd} from './lib';

export const AD_LEN = 1800;
const G = '#D3A23A', G2 = '#EFC76B', CREAM = '#F6F0E4', INK = '#241E1A';
const S0 = 1080 / 1449, DF = 0.45;
const FR = '"AdFr900", Georgia, serif', FRI = '"AdFr600i", Georgia, serif', SANS = '"AdInter", "Inter", sans-serif';
const P = (t: number, a: number, b: number, e = E.out) => prog(t, a, b, e);
const B0 = 0.79, BP = 0.744; const beat = (k: number) => B0 + BP * k;
type Cam = number[];
const proj = (c: Cam, px: number, py: number, d: number) => ({x: 540 + S0 * c[0] * (px - c[1]) + c[3] * (d - DF), y: 960 + S0 * c[0] * (py - c[2]) + c[4] * (d - DF)});

const useFonts = () => {
  const [h] = useState(() => delayRender('ad-fonts'));
  useEffect(() => {
    Promise.all([
      new FontFace('AdFr900', `url(${staticFile('ad/fr900.woff2')})`, {weight: '900'}).load(),
      new FontFace('AdFr600i', `url(${staticFile('ad/fr600i.woff2')})`, {style: 'italic', weight: '600'}).load(),
      new FontFace('AdInter', `url(${staticFile('ad/inter800.woff2')})`, {weight: '800'}).load(),
      new FontFace('AdInter', `url(${staticFile('ad/inter600.woff2')})`, {weight: '600'}).load(),
    ]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

/* elemento "no cenário": acompanha a câmera, na profundidade escolhida */
const Anch: React.FC<{c: Cam; px: number; py: number; d: number; children: React.ReactNode; z?: number; zs?: number}> = ({c, px, py, d, children, z = 5, zs = 1}) => {
  const p = proj(c, px, py, d);
  return <div style={{position: 'absolute', left: p.x, top: p.y, zIndex: z, transform: `translate(-50%,-50%) scale(${c[0] * zs})`, transformOrigin: '50% 50%'}}>{children}</div>;
};

const NAMES: [string, number][] = [['PUFF COMFY', beat(3)], ['LARANJA', 6.74], ['VERMELHO', 8.23], ['ROXO', 9.72], ['TURQUESA', 11.21], ['VERDE', 12.69], ['AZUL ROYAL', 14.18]];
const ENDS = [beat(7) + 0.3, 6.74, 8.23, 9.72, 11.21, 12.69, 14.18].map((v, i) => (i === 0 ? v : v)).slice(0, 1).concat([8.23, 9.72, 11.21, 12.69, 14.18, 15.4]);
const Word: React.FC<{t: number; name: string; a: number; b: number; main?: boolean}> = ({t, name, a, b, main}) => {
  if (t < a - 0.05 || t > b + 0.05) return null;
  const n = name.replace(' ', '').length;
  const size = main ? 168 : Math.min(230, 700 / (0.88 * n));
  const ki = P(t, a + 0.08, a + 0.78, E.out), ko = P(t, b - 0.42, b, E.inq);
  const grad = `linear-gradient(180deg, #FFF8E8 0%, ${CREAM} 45%, #D9C8A3 100%)`;
  return <div style={{position: 'relative', whiteSpace: 'nowrap', transform: `translateY(${(1 - ki) * 150 - ko * 150}px)`, opacity: Math.min(1, ki * 2.2) * (1 - ko)}}>
    {main ? <>
      <div style={{fontFamily: FRI, fontStyle: 'italic', fontWeight: 600, fontSize: 96, color: G2, textAlign: 'center', letterSpacing: '-0.01em', lineHeight: 0.9, marginBottom: -4}}>Puff</div>
      <div style={{fontFamily: FR, fontWeight: 900, fontSize: 196, letterSpacing: '-0.035em', lineHeight: 0.92, textAlign: 'center', backgroundImage: grad, WebkitBackgroundClip: 'text', color: 'transparent', textShadow: 'none', filter: 'drop-shadow(0 12px 30px rgba(0,0,0,.55))'}}>COMFY</div>
    </> : <div style={{fontFamily: FR, fontWeight: 900, fontSize: size, letterSpacing: '-0.035em', lineHeight: 1, textAlign: 'center', backgroundImage: grad, WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 12px 30px rgba(0,0,0,.55))'}}>{name}</div>}
  </div>;
};

const Behind: React.FC<{t: number; c: Cam}> = ({t, c}) => <>
  {NAMES.map(([nm, a], i) => <Anch key={nm} c={c} px={724} py={1085} d={0.30} z={5}><Word t={t} name={nm} a={a} b={ENDS[i]} main={i === 0} /></Anch>)}
</>;

const Callout: React.FC<{t: number; c: Cam; at: number; px: number; py: number; dx: number; dy: number; side: 'l' | 'r'; title: string; sub: string}> = ({t, c, at, px, py, dx, dy, side, title, sub}) => {
  const k = P(t, at, at + 0.5, E.io), kl = P(t, at + 0.15, at + 0.8, E.io), ko = P(t, at + 1.85, at + 2.2, E.inq);
  if (t < at || ko >= 1) return null;
  const p = proj(c, px, py, 0.44); const bw = 500;
  const bx = Math.max(40, Math.min(1040 - bw, side === 'r' ? p.x + dx : p.x + dx - bw)); const ey = p.y + dy; const ex = side === 'r' ? bx : bx + bw;
  return <>
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, zIndex: 20, opacity: 1 - ko}}>
      <line x1={p.x} y1={p.y} x2={lerp(p.x, ex, kl)} y2={lerp(p.y, ey, kl)} stroke={G2} strokeWidth={3} strokeLinecap="round" />
      <circle cx={p.x} cy={p.y} r={16 * k} fill={G2} /><circle cx={p.x} cy={p.y} r={16 + 22 * k} fill="none" stroke={G2} strokeWidth={2} opacity={1 - k} />
    </svg>
    <div style={{position: 'absolute', left: bx, top: ey - 62, width: bw, zIndex: 21, opacity: kl * (1 - ko), transform: `translateX(${(1 - kl) * (side === 'r' ? 30 : -30)}px)`}}>
      <div style={{padding: '20px 30px', borderRadius: 26, background: 'linear-gradient(160deg, rgba(255,255,255,.22), rgba(255,255,255,.08))', border: '1.5px solid rgba(255,235,190,.5)', backdropFilter: 'blur(16px)', boxShadow: '0 24px 50px rgba(0,0,0,.45)', textAlign: side === 'r' ? 'left' : 'right'}}>
        <div style={{fontFamily: FR, fontWeight: 900, fontSize: 50, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.05}}>{title}</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, color: G2, marginTop: 8, letterSpacing: '0.05em'}}>{sub}</div>
      </div>
    </div>
  </>;
};

const Seal: React.FC<{t: number; at: number}> = ({t, at}) => { const k = P(t, at, at + 0.7, E.back); const rot = (t - at) * 14;
  return <div style={{width: 380, height: 380, transform: `scale(${Math.min(1, k)}) rotate(${(1 - Math.min(1, k)) * -50}deg)`, opacity: Math.min(1, k * 1.6)}}>
    <svg width={380} height={380} viewBox="0 0 500 500"><defs><path id="adc" d="M250 250 m-190 0 a190 190 0 1 1 380 0 a190 190 0 1 1 -380 0" /></defs>
      <circle cx={250} cy={250} r={238} fill="rgba(20,14,8,.55)" stroke={G2} strokeWidth={6} /><circle cx={250} cy={250} r={150} fill={CREAM} />
      <g transform={`rotate(${rot} 250 250)`}><text fontFamily="Inter, sans-serif" fontWeight={800} fontSize={30} fill={G2}><textPath href="#adc" textLength={1160} lengthAdjust="spacing">FABRICAÇÃO PRÓPRIA · SURGILAR · FABRICAÇÃO PRÓPRIA · SURGILAR ·</textPath></text></g>
      <text x={250} y={245} textAnchor="middle" fontFamily="AdFr900, Georgia, serif" fontSize={74} fill={INK}>Puff</text><text x={250} y={312} textAnchor="middle" fontFamily="AdFr900, Georgia, serif" fontSize={62} fill={G}>Comfy</text></svg>
  </div>; };

const Dust: React.FC<{t: number}> = ({t}) => <>{Array.from({length: 26}).map((_, i) => {
  const r = 5 + rnd(i * 3) * 16, x0 = rnd(i * 7) * 1080, y0 = rnd(i * 11) * 1920, sp = 10 + rnd(i) * 26;
  const x = (x0 + Math.sin(t * 0.4 + i) * 40 + t * 6) % 1080, y = ((y0 - t * sp) % 1920 + 1920) % 1920;
  return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,226,160,.85), rgba(255,226,160,0) 70%)', opacity: (0.25 + 0.5 * Math.abs(Math.sin(t * 1.2 + i * 2))) * 0.6, zIndex: 40}} />;
})}</>;

const EndCard: React.FC<{t: number}> = ({t}) => {
  const a = beat(32); if (t < a - 0.02) return null; const tt = t - a; const ki = P(t, a, a + 0.9, E.io);
  const ts = a + 0.7, te = beat(36) - 0.15, hand = '@surgilar'; const n = Math.floor(hand.length * Math.max(0, Math.min(1, (t - ts) / (te - ts))));
  const pressAt = beat(36), pt = t - pressAt, press = pt >= 0 && pt < 0.15, done = pt >= 0.15; const callAt = beat(37);
  return <AbsoluteFill style={{zIndex: 90, opacity: Math.min(1, ki * 1.4), background: `radial-gradient(70% 55% at 50% 45%, rgba(14,10,6,.78), rgba(8,6,4,.93))`}}>
    <Abs style={{left: 340, top: 270, width: 400, height: 400, borderRadius: 70, background: CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.03, P(tt, 0.1, 0.65, E.back))})`, boxShadow: `0 0 100px ${G}55`}}><Img src={staticFile('ad/logo.png')} style={{width: 320}} /></Abs>
    <Abs style={{left: 0, right: 0, top: 720, textAlign: 'center', fontFamily: FR, fontWeight: 900, fontSize: 72, color: '#fff', letterSpacing: '0.02em', opacity: P(tt, 0.4, 0.8)}}>Puff Comfy</Abs>
    <Abs style={{left: 0, right: 0, top: 815, textAlign: 'center', fontFamily: FRI, fontStyle: 'italic', fontWeight: 600, fontSize: 46, color: G2, opacity: P(tt, 0.55, 0.95)}}>Fabricação própria SurgiLar</Abs>
    <Abs style={{left: 100, top: 940, width: 880, height: 112, borderRadius: 56, background: '#17140f', border: '2px solid #3a3226', display: 'flex', alignItems: 'center', padding: '0 14px 0 38px', boxSizing: 'border-box', transform: `scale(${Math.min(1, P(tt, 0.5, 0.95, E.back))})`}}>
      <span style={{fontFamily: SANS, fontSize: 44, color: '#e6dfd0', flex: 1, fontWeight: 600}}>🔍 {hand.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: G}}>|</span></span>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, color: done ? '#d9d2c3' : '#1a1409', background: done ? '#2e2a22' : G, borderRadius: 40, padding: '18px 36px', transform: `scale(${press ? 0.9 : 1})`}}>{done ? 'Seguindo' : 'Seguir'}</span>
    </Abs>
    {pt >= 0 && pt < 0.4 && <Abs style={{left: 790 - pt * 300, top: 996 - pt * 300, width: pt * 600, height: pt * 600, borderRadius: '50%', border: `5px solid ${G}`, opacity: 1 - pt / 0.4}} />}
    <Abs style={{left: 0, right: 0, top: 1100, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 52, color: '#bdb4a2', opacity: P(t, callAt - 0.1, callAt + 0.2)}}>Chame no</Abs>
    <Abs style={{left: 0, right: 0, top: 1160, textAlign: 'center', fontFamily: FR, fontWeight: 900, fontSize: 150, color: G, letterSpacing: '-0.04em', transform: `scale(${P(t, callAt + 0.15, callAt + 0.6, E.back)})`, textShadow: `0 0 50px ${G}55`}}>DIRECT</Abs>
    <Abs style={{left: 0, right: 0, top: 1400, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 30, color: '#9d9484', letterSpacing: '0.1em', opacity: P(t, callAt + 0.5, callAt + 0.9)}}>surgilar.com.br · valor de hoje no site</Abs>
  </AbsoluteFill>;
};

const Front: React.FC<{t: number; c: Cam}> = ({t, c}) => {
  const callouts = [
    {at: beat(20), px: 1010, py: 1390, dx: 40, dy: -380, side: 'r' as const, title: 'Corano Cipatex Premium', sub: 'REVESTIMENTO'},
    {at: beat(22), px: 900, py: 1585, dx: -120, dy: 280, side: 'l' as const, title: '400 litros', sub: '80% ISOPOR · 20% ESPUMA'},
    {at: beat(24), px: 1150, py: 1650, dx: 60, dy: 270, side: 'r' as const, title: 'Até 160 kg', sub: 'SUPORTA'},
  ];
  const lg = P(t, 0.9, 1.6) * (1 - P(t, beat(32) - 0.2, beat(32) + 0.4));
  const sw = (t - 0.4) / 2.0; const swO = sw > 0 && sw < 1 ? Math.sin(sw * Math.PI) * 0.34 : 0;
  const fab = beat(27), fabO = P(t, fab, fab + 0.6) * (1 - P(t, beat(31) + 0.2, beat(31) + 0.9));
  const disc = P(t, 7.0, 7.5) * (1 - P(t, 14.6, 15.1));
  return <>
    {swO > 0 && <AbsoluteFill style={{zIndex: 30, background: `linear-gradient(105deg, rgba(255,230,170,0) ${sw * 160 - 50}%, rgba(255,232,178,${swO}) ${sw * 160 - 28}%, rgba(255,232,178,0) ${sw * 160 - 6}%)`}} />}
    <Dust t={t} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', zIndex: 50, opacity: lg}}>
      <div style={{width: 260, height: 86, borderRadius: 22, background: 'rgba(246,240,228,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 40px rgba(0,0,0,.4)'}}><Img src={staticFile('ad/logo.png')} style={{width: 200}} /></div>
    </div>
    {(() => { const kp = proj(c, 724, 1085, 0.30); return <Abs style={{left: 0, right: 0, top: kp.y - 250 * c[0], textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: '0.42em', color: G2, opacity: P(t, beat(3) + 0.3, beat(3) + 0.9) * (1 - P(t, 5.7, 6.2)), zIndex: 50}}>FABRICAÇÃO PRÓPRIA</Abs>; })()}
    <Abs style={{left: 0, right: 0, bottom: 150, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: '0.12em', color: 'rgba(255,255,255,.75)', opacity: disc, zIndex: 50}}>CORES ILUSTRATIVAS · VEJA AS OPÇÕES NO SITE</Abs>
    {callouts.map((o, i) => <Callout key={i} t={t} c={c} {...o} />)}
    <Abs style={{left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', zIndex: 50, opacity: fabO}}>
      <div style={{textAlign: 'center'}}><Seal t={t} at={fab} />
        <div style={{fontFamily: FR, fontWeight: 900, fontSize: 96, color: '#fff', letterSpacing: '-0.03em', marginTop: 24, textShadow: '0 10px 40px rgba(0,0,0,.6)'}}>Fabricação própria.</div>
        <div style={{fontFamily: FRI, fontStyle: 'italic', fontWeight: 600, fontSize: 56, color: G2, marginTop: 8, textShadow: '0 8px 30px rgba(0,0,0,.6)'}}>Várias cores. Mesmo preço.</div></div>
    </Abs>
    <EndCard t={t} />
  </>;
};

export const AdSurgi: React.FC<{layer: 'behind' | 'front'}> = ({layer}) => {
  useFonts();
  const fr = useCurrentFrame(); const t = fr / 60; const c = (cams as number[][])[Math.min(fr, cams.length - 1)];
  return <AbsoluteFill>{layer === 'behind' ? <Behind t={t} c={c} /> : <Front t={t} c={c} />}</AbsoluteFill>;
};
