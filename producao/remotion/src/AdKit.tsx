import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {Abs, cl, E, lerp, P, SANS} from './UiKit';

export const useAdFonts = () => {
  const [h] = useState(() => delayRender('ad3-fonts'));
  useEffect(() => {
    Promise.all([
      new FontFace('A3Fr', `url(${staticFile('ad3/fr900.woff2')})`, {weight: '900'}).load(),
      new FontFace('A3Fri', `url(${staticFile('ad3/fr600i.woff2')})`, {style: 'italic', weight: '600'}).load(),
      new FontFace('A3In', `url(${staticFile('ad3/inter800.woff2')})`, {weight: '800'}).load(),
      new FontFace('A3In', `url(${staticFile('ad3/inter600.woff2')})`, {weight: '600'}).load(),
    ]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};
export const FR = '"A3Fr", Georgia, serif', FRI = '"A3Fri", Georgia, serif', IN = '"A3In","Inter",Helvetica,Arial,sans-serif';

/* fundo claro vivo: manchas de cor + pontos */
export const LBg: React.FC<{t: number; base: string; c1: string; c2: string; dots: string}> = ({t, base, c1, c2, dots}) => <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
  <div style={{position: 'absolute', width: 1200, height: 1200, left: -100 + Math.sin(t * 0.5) * 220, top: 120 + Math.cos(t * 0.4) * 140, borderRadius: '50%', background: `radial-gradient(circle, ${c1} 0%, transparent 66%)`}} />
  <div style={{position: 'absolute', width: 1000, height: 1000, left: 300 + Math.cos(t * 0.45 + 1) * 240, top: 900 + Math.sin(t * 0.35) * 180, borderRadius: '50%', background: `radial-gradient(circle, ${c2} 0%, transparent 66%)`}} />
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{Array.from({length: 24 * 42}).map((_, i) => <circle key={i} cx={(i % 24) * 46 + 12} cy={Math.floor(i / 24) * 46 + 12 + ((t * 8) % 46)} r={1.6} fill={dots} />)}</svg>
</AbsoluteFill>;

/* celular 3D (tela em 396×836) */
export const Phone: React.FC<{cx: number; cy: number; s: number; rx?: number; ry?: number; rz?: number; z?: number; children?: React.ReactNode}> = ({cx, cy, s, rx = 0, ry = 0, rz = 0, z = 30, children}) =>
  <div style={{position: 'absolute', left: cx - 210, top: cy - 430, width: 420, height: 860, zIndex: z, transform: `perspective(2200px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 66, background: 'linear-gradient(145deg,#2a2a31,#0b0b0f)', boxShadow: '0 60px 120px -20px rgba(20,20,40,.45), 0 20px 40px rgba(20,20,40,.25), inset 0 0 0 2px rgba(255,255,255,.12)'}} />
    <div style={{position: 'absolute', left: 12, top: 12, width: 396, height: 836, borderRadius: 54, overflow: 'hidden', background: '#fff'}}>{children}</div>
    <div style={{position: 'absolute', left: 150, top: 24, width: 120, height: 32, borderRadius: 16, background: '#05050a', zIndex: 5}} />
  </div>;

export const GlassTag: React.FC<{x?: number; y?: number; text: React.ReactNode; color?: string; size?: number; k?: number; style?: React.CSSProperties}> = ({x, y, text, color = '#111', size = 34, k = 1, style}) =>
  <div style={{position: 'absolute', left: x, top: y, zIndex: 50, padding: `${size * 0.4}px ${size * 0.85}px`, borderRadius: 999, background: 'linear-gradient(160deg, rgba(255,255,255,.85), rgba(255,255,255,.45))', backdropFilter: 'blur(14px)', border: '1.5px solid rgba(255,255,255,.95)', boxShadow: '0 18px 40px -12px rgba(30,30,60,.28), inset 0 1px 0 #fff', fontFamily: IN, fontWeight: 800, fontSize: size, color, whiteSpace: 'nowrap', transform: `scale(${Math.min(1, k)})`, opacity: cl(k * 1.8), ...style}}>{text}</div>;

export const NeonTag: React.FC<{x?: number; y?: number; text: React.ReactNode; color: string; size?: number; k?: number; font?: string; style?: React.CSSProperties}> = ({x, y, text, color, size = 40, k = 1, font = IN, style}) =>
  <div style={{position: 'absolute', left: x, top: y, zIndex: 50, padding: `${size * 0.34}px ${size * 0.8}px`, borderRadius: 999, background: '#0A0A12', border: `2px solid ${color}`, boxShadow: `0 0 18px ${color}99, 0 0 50px ${color}55, inset 0 0 18px ${color}33`, fontFamily: font, fontWeight: 800, fontSize: size, color: '#fff', textShadow: `0 0 8px ${color}, 0 0 22px ${color}, 0 0 44px ${color}`, whiteSpace: 'nowrap', letterSpacing: '0.04em', transform: `scale(${Math.min(1, k)})`, opacity: cl(k * 1.8), ...style}}>{text}</div>;

export const Disc: React.FC<{text?: string; color?: string}> = ({text = 'Conteúdo gerado por IA · telas ilustrativas', color = 'rgba(0,0,0,.42)'}) => <Abs style={{left: 40, top: 54, fontFamily: IN, fontWeight: 600, fontSize: 22, color, zIndex: 900}}>{text}</Abs>;

/* CTA mágico em versão clara */
export const CtaL: React.FC<{t: number; a: number; pressAt: number; callAt: number; handle: string; accent: string; ink: string; logo: React.ReactNode; title: string; sub: string; callA: string; callB: string; btn?: string; font?: string}> = ({t, a, pressAt, callAt, handle, accent, ink, logo, title, sub, callA, callB, btn = '#fff', font = IN}) => {
  if (t < a - 0.02) return null;
  const ki = P(t, a, a + 0.4, E.io); const tt = t - a; const ts = a + 0.4, te = Math.max(ts + 0.4, pressAt - 0.2);
  const n = Math.min(handle.length, Math.max(0, Math.floor(handle.length * cl((t - ts) / (te - ts)))));
  const pt = t - pressAt; const press = pt >= 0 && pt < 0.15, done = pt >= 0.15;
  return <AbsoluteFill style={{zIndex: 700, opacity: cl(ki * 1.5), fontFamily: font}}>
    <Abs style={{left: 390, top: 250, width: 300, height: 300, transform: `scale(${Math.min(1.04, P(tt, 0.05, 0.5, E.back))})`}}>{logo}</Abs>
    <Abs style={{left: 0, right: 0, top: 600, textAlign: 'center', color: ink, fontWeight: 900, fontSize: 76, letterSpacing: '0.01em', opacity: P(tt, 0.2, 0.5)}}>{title}</Abs>
    <Abs style={{left: 0, right: 0, top: 700, textAlign: 'center', color: '#7d7f88', fontWeight: 600, fontSize: 36, opacity: P(tt, 0.3, 0.6)}}>{sub}</Abs>
    <Abs style={{left: 100, top: 820, width: 880, height: 110, borderRadius: 55, background: '#fff', border: '2px solid #DADBE2', boxShadow: '0 24px 60px -18px rgba(30,30,60,.3)', display: 'flex', alignItems: 'center', padding: '0 14px 0 36px', boxSizing: 'border-box', transform: `scale(${Math.min(1, P(tt, 0.3, 0.6, E.back))})`}}>
      <span style={{fontSize: 42, color: '#2a2b31', flex: 1, fontWeight: 600}}>🔍 {handle.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: accent}}>|</span></span>
      <span style={{fontWeight: 800, fontSize: 38, color: done ? '#2a2b31' : btn, background: done ? '#E9E9EE' : accent, borderRadius: 40, padding: '18px 36px', transform: `scale(${press ? 0.9 : 1})`}}>{done ? 'Seguindo' : 'Seguir'}</span>
    </Abs>
    {pt >= 0 && pt < 0.4 && <Abs style={{left: 790 - pt * 300, top: 875 - pt * 300, width: pt * 600, height: pt * 600, borderRadius: '50%', border: `5px solid ${accent}`, opacity: 1 - pt / 0.4}} />}
    <Abs style={{left: 0, right: 0, top: 990, textAlign: 'center', color: '#7d7f88', fontWeight: 700, fontSize: 50, opacity: P(t, callAt - 0.1, callAt + 0.15)}}>{callA}</Abs>
    <Abs style={{left: 0, right: 0, top: 1060, textAlign: 'center', color: accent, fontWeight: 900, fontSize: 140, letterSpacing: '-0.04em', transform: `scale(${P(t, callAt + 0.2, callAt + 0.55, E.back)})`}}>{callB}</Abs>
  </AbsoluteFill>;
};
export {lerp, SANS};
