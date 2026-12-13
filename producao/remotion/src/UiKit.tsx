import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Abs, E, lerp, prog, rnd} from './lib';

export const P = (t: number, a: number, b: number, e: (x: number) => number = E.out) => prog(t, a, b, e);
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const SANS = '"Inter","Inter Display",Helvetica,Arial,sans-serif';
export {Abs, E, lerp, rnd};

/* fundo vivo: manchas de luz + grade de pontos + grão (contínuo entre as cenas) */
export const Backdrop: React.FC<{t: number; base: string; c1: string; c2: string; dots?: string}> = ({t, base, c1, c2, dots = 'rgba(255,255,255,.06)'}) => <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
  <div style={{position: 'absolute', width: 1100, height: 1100, left: 540 - 550 + Math.sin(t * 0.5) * 260, top: 420 + Math.cos(t * 0.4) * 160, borderRadius: '50%', background: `radial-gradient(circle, ${c1} 0%, transparent 68%)`, filter: 'blur(30px)'}} />
  <div style={{position: 'absolute', width: 900, height: 900, left: 100 + Math.cos(t * 0.45 + 1) * 280, top: 1000 + Math.sin(t * 0.35) * 200, borderRadius: '50%', background: `radial-gradient(circle, ${c2} 0%, transparent 68%)`, filter: 'blur(30px)'}} />
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{Array.from({length: 24 * 42}).map((_, i) => <circle key={i} cx={(i % 24) * 46 + 12} cy={Math.floor(i / 24) * 46 + 12 + ((t * 8) % 46)} r={1.5} fill={dots} />)}</svg>
</AbsoluteFill>;
export const Grain: React.FC = () => <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.10, mixBlendMode: 'overlay', zIndex: 800, backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"}} />;

/* cena com transição "whip": gira em 3D, desliza e borra na direção do movimento */
const TR = 0.46;
export const Sc: React.FC<{t: number; a: number; b: number; id: string; first?: boolean; last?: boolean; children: React.ReactNode}> = ({t, a, b, id, first, last, children}) => {
  if (t < a - TR / 2 - 0.02 || t > b + TR / 2 + 0.02) return null;
  const ki = first ? 1 : E.io(cl((t - (a - TR / 2)) / TR)), ko = last ? 0 : E.io(cl((t - (b - TR / 2)) / TR));
  const x = lerp(950, 0, ki) + lerp(0, -950, ko), rot = lerp(-58, 0, ki) + lerp(0, 58, ko), sc = lerp(0.8, 1, ki) * lerp(1, 0.8, ko);
  const bx = 34 * (1 - ki) ** 1.2 + 34 * ko ** 1.2;
  const op = cl(ki * 1.8) * (1 - cl((ko - 0.5) / 0.5));
  return <AbsoluteFill style={{transform: `perspective(1500px) translateX(${x}px) rotateY(${rot}deg) scale(${sc})`, opacity: op, filter: bx > 0.4 ? `url(#mb${id})` : undefined, zIndex: 10 + Math.round(a)}}>
    {bx > 0.4 && <svg width={0} height={0} style={{position: 'absolute'}}><filter id={`mb${id}`} x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${bx} 0`} /></filter></svg>}
    {children}
  </AbsoluteFill>;
};

/* texto cinético: palavra a palavra, com giro 3D e desfoque que "assenta" */
export const KText: React.FC<{t: number; a: number; words: string[]; size: number; top: number; left?: number; width?: number; color?: string; hi?: number[]; hiColor?: string; weight?: number; st?: number; align?: 'center' | 'left'; ls?: string; lh?: number; font?: string; out?: [number, number]}> = ({t, a, words, size, top, left = 40, width = 1000, color = '#fff', hi = [], hiColor = '#fff', weight = 900, st = 0.09, align = 'center', ls = '-0.04em', lh = 1.02, font = SANS, out}) => {
  const ko = out ? P(t, out[0], out[1], E.inq) : 0; if (ko >= 1) return null;
  return <Abs style={{left, top, width, display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: `0 ${size * 0.26}px`, fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: ls, lineHeight: lh, color, perspective: 800, zIndex: 40, opacity: 1 - ko, transform: `translateY(${-ko * 30}px)`}}>
    {words.map((w, i) => { const k = P(t, a + i * st, a + i * st + 0.55, E.back); const ko2 = cl(k, 0, 1);
      return <span key={i} style={{display: 'inline-block', color: hi.includes(i) ? hiColor : color, transform: `translateY(${(1 - ko2) * size * 0.7}px) rotateX(${(1 - ko2) * -70}deg) scale(${lerp(0.85, 1, Math.min(1, k))})`, transformOrigin: '50% 100%', opacity: cl(k * 2), filter: ko2 < 1 ? `blur(${(1 - ko2) * 12}px)` : undefined}}>{w}</span>; })}
  </Abs>;
};

/* contador com desfoque enquanto corre */
export const Counter: React.FC<{t: number; a: number; b: number; from?: number; to: number; fmt?: (v: number) => string; size: number; top: number; left?: number; width?: number; color?: string; weight?: number; align?: 'center' | 'left' | 'right'; z?: number}> = ({t, a, b, from = 0, to, fmt = (v) => String(Math.round(v)), size, top, left = 0, width = 1080, color = '#fff', weight = 900, align = 'center', z = 40}) => {
  const k = E.out(cl((t - a) / (b - a))); const v = lerp(from, to, k); const vel = 1 - k;
  return <Abs style={{left, top, width, textAlign: align, fontFamily: SANS, fontWeight: weight, fontSize: size, letterSpacing: '-0.05em', lineHeight: 1, color, fontVariantNumeric: 'tabular-nums', zIndex: z, filter: t > a && vel > 0.05 ? `blur(${vel * 3.2}px)` : undefined, opacity: cl((t - a + 0.2) / 0.2)}}>{fmt(v)}</Abs>;
};

export const Glass: React.FC<{x: number; y: number; w: number; h?: number; z?: number; r?: number; tint?: string; border?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, z = 10, r = 34, tint = 'rgba(255,255,255,.16)', border = 'rgba(255,255,255,.30)', style, children}) => <Abs style={{left: x, top: y, width: w, height: h, zIndex: z, borderRadius: r, background: `linear-gradient(155deg, ${tint}, rgba(255,255,255,.04))`, border: `1.5px solid ${border}`, backdropFilter: 'blur(16px)', boxShadow: '0 40px 80px -20px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.25)', fontFamily: SANS, color: '#fff', ...style}}>{children}</Abs>;

/* cubo 3D com glow e anéis */
export const Cube: React.FC<{t: number; a: number; size: number; x: number; y: number; faces: React.ReactNode[]; glow: string; ring: string}> = ({t, a, size, x, y, faces, glow, ring}) => {
  const k = E.back(cl((t - a) / 0.8)); const rotY = (t - a) * 100 + 20, rotX = -22 + Math.sin(t * 1.6) * 8; const h = size / 2;
  const side = (i: number): React.CSSProperties => ({position: 'absolute', width: size, height: size, borderRadius: size * 0.16, overflow: 'hidden', backfaceVisibility: 'hidden', transform: `rotateY(${i * 90}deg) translateZ(${h}px)`, boxShadow: `inset 0 0 40px rgba(255,255,255,.15)`});
  return <>
    {[0, 1, 2].map((i) => { const p = ((t - a) * 0.7 + i / 3) % 1; return <Abs key={i} style={{left: x - size * 0.9 - p * 260, top: y - size * 0.9 - p * 260, width: size * 1.8 + p * 520, height: size * 1.8 + p * 520, borderRadius: '50%', border: `4px solid ${ring}`, opacity: (1 - p) * 0.45 * cl((t - a) / 0.4), zIndex: 20}} />; })}
    <Abs style={{left: x - size * 1.3, top: y - size * 1.3, width: size * 2.6, height: size * 2.6, borderRadius: '50%', background: `radial-gradient(circle, ${glow} 0%, transparent 62%)`, zIndex: 18, opacity: cl((t - a) / 0.5)}} />
    <div style={{position: 'absolute', left: x - h, top: y - h, width: size, height: size, perspective: 1400, zIndex: 30, transform: `scale(${Math.min(1.04, k)})`}}>
      <div style={{position: 'relative', width: size, height: size, transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`}}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={side(i)}>{faces[i % faces.length]}</div>)}
        <div style={{position: 'absolute', width: size, height: size, borderRadius: size * 0.16, background: faces.length > 4 ? undefined : 'rgba(255,255,255,.18)', transform: `rotateX(90deg) translateZ(${h}px)`, overflow: 'hidden'}}>{faces[4] ?? null}</div>
        <div style={{position: 'absolute', width: size, height: size, borderRadius: size * 0.16, background: 'rgba(0,0,0,.35)', transform: `rotateX(-90deg) translateZ(${h}px)`}} />
      </div>
    </div>
  </>;
};

export const Donut: React.FC<{size: number; pct: number; color: string; track: string; stroke?: number; children?: React.ReactNode}> = ({size, pct, color, track, stroke = 26, children}) => { const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return <div style={{position: 'relative', width: size, height: size}}><svg width={size} height={size} style={{transform: 'rotate(-90deg)'}}><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} /></svg><div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div></div>; };

/* ondas de toque */
export const Tap: React.FC<{t: number; at: number; x: number; y: number; color: string}> = ({t, at, x, y, color}) => { const d = t - at; if (d < 0 || d > 0.7) return null;
  return <><Abs style={{left: x - d * 190, top: y - d * 190, width: d * 380, height: d * 380, borderRadius: '50%', border: `5px solid ${color}`, opacity: 1 - d / 0.7, zIndex: 90}} /><Abs style={{left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: color, opacity: 0.55 * (1 - d / 0.4 > 0 ? 1 - d / 0.4 : 0), zIndex: 90}} /></>; };
