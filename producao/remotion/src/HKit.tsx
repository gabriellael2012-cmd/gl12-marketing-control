import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Abs, Bokeh, clamp, Cta, E, Img, lerp, P, SANS, staticFile, TL} from './Story';

/* Kit das historinhas "Na minha cidade, todo mundo…" (lote 21/12/2026). */
export const tlHelpers = (tl: TL) => ({
  L: (i: number) => tl.lines[i].start,
  LE: (i: number) => tl.lines[i].start + tl.lines[i].dur,
  W: (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); },
  len: Math.round(tl.total * 60),
});

/** Balão de fala desenhado. */
export const Bubble: React.FC<{t: number; at: number; x: number; y: number; w?: number; txt: React.ReactNode; tail?: 'left' | 'right' | 'none'; bg?: string; ink?: string; size?: number; z?: number}> = ({t, at, x, y, w = 560, txt, tail = 'left', bg = '#fff', ink = '#111', size = 40, z = 60}) => {
  const k = P(t, at, at + 0.32, E.back);
  if (k <= 0) return null;
  return <Abs style={{left: x, top: y, width: w, zIndex: z, transform: `scale(${k})`, transformOrigin: tail === 'right' ? '90% 100%' : '10% 100%'}}>
    <div style={{position: 'relative', background: bg, color: ink, borderRadius: 34, padding: '24px 32px', fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.15, boxShadow: '0 18px 40px rgba(0,0,0,.28)'}}>
      {txt}
      {tail !== 'none' && <div style={{position: 'absolute', bottom: -22, [tail === 'right' ? 'right' : 'left']: 60, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: `26px solid ${bg}`}} />}
    </div>
  </Abs>;
};

/** Mensagem de chat (estilo genérico, sem marca de app). */
export const Msg: React.FC<{t: number; at: number; y: number; txt: string; me?: boolean; accent?: string; w?: number}> = ({t, at, y, txt, me = false, accent = '#2F6BFF', w = 330}) => {
  const k = P(t, at, at + 0.3, E.back);
  if (k <= 0) return null;
  return <div style={{position: 'absolute', top: y, [me ? 'right' : 'left']: 18, maxWidth: w, transform: `scale(${k})`, transformOrigin: me ? '100% 50%' : '0% 50%', background: me ? accent : '#EEF0F4', color: me ? '#fff' : '#111', borderRadius: me ? '22px 22px 6px 22px' : '22px 22px 22px 6px', padding: '14px 18px', fontFamily: SANS, fontWeight: 700, fontSize: 24, lineHeight: 1.2}}>{txt}</div>;
};

/** Marca entrando com brilho (cena "Então ele chamou a ..."). */
export const BrandPop: React.FC<{t: number; at: number; logo: string; logoScale?: number; logoBg?: string; name: string; ac: string; bg: string}> = ({t, at, logo, logoScale = 1, logoBg, name, ac, bg}) => {
  const k = P(t, at - 0.1, at + 0.4, E.back); const g = P(t, at, at + 0.6);
  return <AbsoluteFill style={{background: bg}}>
    <Bokeh t={t} n={14} color={hexRgb(ac)} />
    <Abs style={{left: 540 - 450 * g, top: 640 - 450 * g, width: 900 * g, height: 900 * g, borderRadius: '50%', border: `6px solid ${ac}`, opacity: (1 - g) * 0.8, zIndex: 3}} />
    <Abs style={{left: 360, top: 420, width: 360, height: 360, borderRadius: 84, overflow: 'hidden', background: logoBg, zIndex: 5, transform: `scale(${k}) rotate(${(1 - clamp(k)) * -18}deg)`, boxShadow: `0 0 140px ${ac}aa`}}>
      <Img src={staticFile(logo)} style={{width: 360, height: 360, objectFit: logoBg ? 'contain' : 'cover', padding: logoBg ? 56 : 0, boxSizing: 'border-box', transform: `scale(${logoScale})`}} />
    </Abs>
    <Abs style={{left: 0, right: 0, top: 830, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 84, color: '#fff', letterSpacing: '-0.02em', zIndex: 5, opacity: P(t, at + 0.05, at + 0.35), transform: `translateY(${(1 - P(t, at + 0.05, at + 0.4)) * 30}px)`}}>{name}</Abs>
  </AbsoluteFill>;
};

export const hexRgb = (h: string) => { const n = parseInt(h.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };

/** Nota pequena ("exemplo", "ilustração"). */
export const Small: React.FC<{x?: number; y: number; txt: string; color?: string; center?: boolean; z?: number}> = ({x = 0, y, txt, color = 'rgba(255,255,255,.7)', center = true, z = 80}) =>
  <Abs style={{left: center ? 0 : x, right: center ? 0 : undefined, top: y, textAlign: center ? 'center' : 'left', fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: '0.12em', color, zIndex: z}}>{txt}</Abs>;

/** CTA final com o logo oficial. */
export const CtaLogo: React.FC<{t: number; a: number; pressAt: number; callAt: number; handle: string; ac: string; bg: string; logo: string; logoScale?: number; logoBg?: string; title: string; sub: string; callA: string; callB: string; callSize?: number}> = ({logo, logoScale = 1, logoBg, ac, ...r}) =>
  <Cta {...r} accent={ac} logo={<div style={{width: 300, height: 300, borderRadius: 70, overflow: 'hidden', background: logoBg, boxShadow: `0 24px 80px ${ac}77`}}><Img src={staticFile(logo)} style={{width: 300, height: 300, objectFit: logoBg ? 'contain' : 'cover', padding: logoBg ? 48 : 0, boxSizing: 'border-box', transform: `scale(${logoScale})`}} /></div>} />;

/** Pulo/chacoalhão de câmera num instante. */
export const shake = (t: number, at: number, amp = 18) => { const d = t - at; if (d < 0 || d > 0.5) return 'none'; const a = amp * Math.exp(-d * 9); return `translate(${Math.sin(d * 90) * a}px, ${Math.cos(d * 70) * a}px)`; };

export const Sun: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => <Abs style={{left: x, top: y, width: 220 * s, height: 220 * s, transform: `rotate(${t * 20}deg)`}}>
  <svg viewBox="0 0 220 220" width={220 * s} height={220 * s}>{Array.from({length: 12}).map((_, i) => <rect key={i} x={104} y={4} width={12} height={36} rx={6} fill="#FFC23D" transform={`rotate(${i * 30} 110 110)`} />)}<circle cx={110} cy={110} r={58} fill="#FFD25E" /></svg>
</Abs>;
export const Cloud: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#fff'}) => <Abs style={{left: x, top: y}}>
  <svg viewBox="0 0 300 160" width={300 * s} height={160 * s}><circle cx={90} cy={100} r={56} fill={c} /><circle cx={160} cy={74} r={70} fill={c} /><circle cx={225} cy={104} r={50} fill={c} /><rect x={40} y={100} width={230} height={56} rx={28} fill={c} /></svg>
</Abs>;
export const Rain: React.FC<{t: number; on: number; n?: number}> = ({t, on, n = 46}) => on <= 0 ? null : <>{Array.from({length: n}).map((_, i) => {
  const x = (i * 97) % 1080, sp = 1400 + (i % 5) * 160, y = ((t * sp + i * 211) % 1700) + 200;
  return <Abs key={i} style={{left: x, top: y, width: 5, height: 46, borderRadius: 3, background: 'rgba(180,210,255,.75)', transform: 'rotate(12deg)', opacity: on, zIndex: 40}} />;
})}</>;

export {lerp};
