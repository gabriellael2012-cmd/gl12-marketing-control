import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile} from 'remotion';
import {Abs, E, lerp, prog, rnd} from './lib';

export type Wd = {w: string; s: number; e: number};
export type Line = {start: number; dur: number; words: Wd[]};
export type TL = {total: number; lines: Line[]};
export const SANS = '"Inter","Inter Display",Helvetica,Arial,sans-serif';
export const P = (t: number, a: number, b: number, e = E.out) => prog(t, a, b, e);
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export const useFonts = () => {
  const [h] = useState(() => delayRender('fontes-story'));
  useEffect(() => {
    new FontFace('Caveat', `url(${staticFile('story/caveat.woff2')})`, {weight: '700'}).load()
      .then((f) => { (document as any).fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

/* ---------- câmera / cena ---------- */
export const Scene: React.FC<{t: number; a: number; b: number; bg?: string; z?: number; zoom?: [number, number]; pan?: [number, number, number, number]; base?: number; children: React.ReactNode}> = ({t, a, b, bg = 'transparent', z = 0, zoom = [1.0, 1.06], pan = [0, 0, 0, 0], base = 1.12, children}) => {
  if (t < a - 0.01 || t > b + 0.42) return null;
  const ki = P(t, a, a + 0.42, E.io), ko = P(t, b, b + 0.42, E.io);
  const k = clamp((t - a) / Math.max(0.1, b - a));
  const sc = base * lerp(zoom[0], zoom[1], E.soft(k));
  const x = lerp(pan[0], pan[2], E.soft(k)), y = lerp(pan[1], pan[3], E.soft(k));
  const slide = lerp(1080, 0, ki) - ko * 1080;
  const blur = (1 - ki) * 14 + ko * 14;
  return <AbsoluteFill style={{background: bg, overflow: 'hidden', zIndex: 10 + z, transform: `translateX(${slide * 0.35}px)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity: clamp(ki * 1.4) * (1 - ko * 0.9)}}>
    <AbsoluteFill style={{transform: `translate(${x}px,${y}px) scale(${sc})`, transformOrigin: '50% 22%'}}>{children}</AbsoluteFill>
  </AbsoluteFill>;
};

/* ---------- personagem 2D ---------- */
export type Expr = 'neutral' | 'happy' | 'sad' | 'shock' | 'think' | 'angry' | 'smile';
export const Char: React.FC<{t: number; x: number; y: number; s?: number; skin?: string; hair?: string; hairStyle?: 'short' | 'bun' | 'long' | 'curly'; shirt?: string; shirt2?: string; pants?: string; expr?: Expr; talk?: boolean; armL?: number; armR?: number; look?: number; flip?: boolean; z?: number; sit?: boolean; lounge?: boolean; seed?: number; cabeca?: React.ReactNode; roupa?: React.ReactNode; mao?: string; tras?: React.ReactNode}> = ({t, x, y, s = 1, skin = '#E9B48C', hair = '#2B1D16', hairStyle = 'short', shirt = '#2F6BFF', shirt2, pants = '#22283A', expr = 'neutral', talk = false, armL = 8, armR = -8, look = 0, flip = false, z = 5, sit = false, lounge = false, seed = 1, cabeca, roupa, mao, tras}) => {
  const bob = Math.sin(t * 2.1 + seed) * 4;
  const blinkT = (t + seed * 0.7) % 3.4; const blink = blinkT < 0.12 ? 0.12 : 1;
  const sk2 = shade(skin, -0.12), sh2 = shirt2 || shade(shirt, -0.18);
  const mouth = (() => {
    if (talk) { const o = 6 + 10 * Math.abs(Math.sin(t * 17 + seed)); return <ellipse cx={200} cy={268} rx={17} ry={o} fill="#5a2a2a" />; }
    switch (expr) {
      case 'happy': return <path d="M168 258 Q200 298 232 258 Z" fill="#5a2a2a" />;
      case 'smile': return <path d="M172 262 Q200 286 228 262" stroke="#5a2a2a" strokeWidth={7} fill="none" strokeLinecap="round" />;
      case 'sad': return <path d="M174 280 Q200 260 226 280" stroke="#5a2a2a" strokeWidth={7} fill="none" strokeLinecap="round" />;
      case 'shock': return <ellipse cx={200} cy={274} rx={16} ry={22} fill="#5a2a2a" />;
      case 'angry': return <path d="M176 278 Q200 266 224 278" stroke="#5a2a2a" strokeWidth={8} fill="none" strokeLinecap="round" />;
      case 'think': return <path d="M182 272 L220 266" stroke="#5a2a2a" strokeWidth={7} strokeLinecap="round" />;
      default: return <path d="M180 270 L220 270" stroke="#5a2a2a" strokeWidth={7} strokeLinecap="round" />;
    }
  })();
  const brow = {neutral: [0, 0], happy: [2, -2], smile: [-2, -2], sad: [10, -10], shock: [-10, -10], think: [-6, 6], angry: [-12, 12]}[expr];
  const hairEl = (() => {
    switch (hairStyle) {
      case 'bun': return <g><circle cx={200} cy={78} r={46} fill={hair} /><path d="M88 200 Q86 80 200 78 Q314 80 312 200 Q300 140 250 128 Q200 150 140 128 Q98 140 88 200 Z" fill={hair} /></g>;
      case 'long': return <g><path d="M86 210 Q80 76 200 74 Q320 76 314 210 L326 420 Q300 440 282 420 L290 220 Q260 140 200 136 Q140 140 110 220 L118 420 Q100 440 74 420 Z" fill={hair} /></g>;
      case 'curly': return <g>{Array.from({length: 11}).map((_, i) => <circle key={i} cx={100 + i * 20} cy={110 + Math.sin(i * 1.3) * 18 - (i > 2 && i < 8 ? 18 : 0)} r={34} fill={hair} />)}</g>;
      default: return <path d="M90 196 Q84 84 200 80 Q318 84 310 190 Q296 130 246 122 Q196 136 150 120 Q104 132 90 196 Z" fill={hair} />;
    }
  })();
  const legs = lounge
    ? <g><rect x={122} y={640} width={46} height={130} rx={23} fill={shade(pants, -0.15)} /><rect x={232} y={640} width={46} height={130} rx={23} fill={shade(pants, -0.15)} /><ellipse cx={140} cy={782} rx={46} ry={19} fill="#1a1a1a" /><ellipse cx={260} cy={782} rx={46} ry={19} fill="#1a1a1a" /><ellipse cx={150} cy={606} rx={60} ry={50} fill={pants} /><ellipse cx={250} cy={606} rx={60} ry={50} fill={pants} /><ellipse cx={140} cy={592} rx={26} ry={16} fill="#fff" opacity={0.12} /><ellipse cx={240} cy={592} rx={26} ry={16} fill="#fff" opacity={0.12} /></g>
    : sit
    ? <g><rect x={140} y={560} width={150} height={52} rx={26} fill={pants} /><rect x={250} y={590} width={46} height={200} rx={23} fill={pants} /><rect x={150} y={590} width={46} height={200} rx={23} fill={pants} /><ellipse cx={278} cy={800} rx={40} ry={18} fill="#1a1a1a" /><ellipse cx={168} cy={800} rx={40} ry={18} fill="#1a1a1a" /></g>
    : <g><rect x={150} y={560} width={46} height={300} rx={23} fill={pants} /><rect x={206} y={560} width={46} height={300} rx={23} fill={pants} /><ellipse cx={168} cy={868} rx={42} ry={18} fill="#1a1a1a" /><ellipse cx={234} cy={868} rx={42} ry={18} fill="#1a1a1a" /></g>;
  const arm = (side: 1 | -1, ang: number) => {
    const sx = side === -1 ? 128 : 272;
    return <g transform={`rotate(${ang * side * -1} ${sx} 360)`}><rect x={sx - 19} y={350} width={38} height={190} rx={19} fill={side === 1 ? sh2 : shirt} /><circle cx={sx} cy={548} r={mao ? 27 : 23} fill={mao || skin} /></g>;
  };
  return <Abs style={{left: x, top: y + bob * s, width: 400 * s, height: 900 * s, zIndex: z, transform: flip ? 'scaleX(-1)' : undefined}}>
    <svg width={400 * s} height={900 * s} viewBox="0 0 400 900" style={{overflow: 'visible'}}>
      <ellipse cx={200} cy={lounge ? 792 : sit ? 810 : 880} rx={130} ry={20} fill="rgba(0,0,0,.18)" />
      {tras}
      {legs}
      {arm(-1, armL)}
      <path d="M120 400 Q120 330 200 326 Q280 330 280 400 L284 580 Q200 600 116 580 Z" fill={shirt} />
      <path d="M232 332 Q280 340 280 400 L284 580 Q250 590 228 592 Z" fill={sh2} opacity={0.55} />
      {roupa}
      <rect x={180} y={286} width={40} height={50} rx={14} fill={sk2} />
      {arm(1, armR)}
      <g transform={`rotate(${Math.sin(t * 1.3 + seed) * 2.5} 200 300)`}>
        <ellipse cx={90} cy={214} rx={18} ry={26} fill={sk2} /><ellipse cx={310} cy={214} rx={18} ry={26} fill={sk2} />
        <ellipse cx={200} cy={200} rx={110} ry={122} fill={skin} />
        <path d="M240 90 Q312 120 310 210 Q300 290 230 318 Q290 250 280 170 Z" fill={sk2} opacity={0.45} />
        {hairEl}
        <ellipse cx={150} cy={246} rx={20} ry={11} fill="#E8837A" opacity={0.35} /><ellipse cx={250} cy={246} rx={20} ry={11} fill="#E8837A" opacity={0.35} />
        <g transform={`translate(0 ${205}) scale(1 ${blink}) translate(0 ${-205})`}>
          <ellipse cx={160} cy={205} rx={15} ry={19} fill="#fff" /><ellipse cx={240} cy={205} rx={15} ry={19} fill="#fff" />
          <circle cx={160 + look * 6} cy={208} r={9} fill="#1d1d1d" /><circle cx={240 + look * 6} cy={208} r={9} fill="#1d1d1d" />
          <circle cx={163 + look * 6} cy={204} r={3} fill="#fff" /><circle cx={243 + look * 6} cy={204} r={3} fill="#fff" />
        </g>
        <path d={`M140 ${172 + brow[0]} L180 ${172 - brow[0] * 0.4}`} stroke={hair} strokeWidth={9} strokeLinecap="round" />
        <path d={`M220 ${172 - brow[1] * 0.4} L260 ${172 + brow[1]}`} stroke={hair} strokeWidth={9} strokeLinecap="round" />
        {mouth}
        {cabeca}
      </g>
    </svg>
  </Abs>;
};
export function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c: number) => Math.round(clamp(k < 0 ? c * (1 + k) : c + (255 - c) * k, 0, 255));
  return `#${[f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/* ---------- celular ---------- */
export const Phone: React.FC<{x: number; y: number; w?: number; rot?: number; z?: number; children?: React.ReactNode; glow?: string}> = ({x, y, w = 420, rot = 0, z = 20, children, glow}) => {
  const h = w * 2.05;
  return <Abs style={{left: x, top: y, width: w, height: h, borderRadius: w * 0.15, background: '#0c0d10', padding: w * 0.035, boxSizing: 'border-box', transform: `rotate(${rot}deg)`, zIndex: z, boxShadow: `0 0 0 3px #2b2e35, 0 50px 90px -20px rgba(0,0,0,.6)${glow ? `, 0 0 90px ${glow}` : ''}`}}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.12, overflow: 'hidden', background: '#fff', fontFamily: SANS}}>
      <div style={{position: 'absolute', left: '50%', top: w * 0.03, width: w * 0.28, height: w * 0.075, borderRadius: 30, background: '#000', transform: 'translateX(-50%)', zIndex: 50}} />
      {children}
    </div>
  </Abs>;
};
export const StatusBar: React.FC<{dark?: boolean}> = ({dark}) => <div style={{height: 54, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '0 30px 6px', fontSize: 17, fontWeight: 700, color: dark ? '#fff' : '#111'}}><span>9:41</span><span>5G ▮▮▮</span></div>;

/* ---------- tênis desenhado ---------- */
export const Sneaker: React.FC<{w: number; color?: string; sole?: string}> = ({w, color = '#2F6BFF', sole = '#fff'}) => <svg width={w} height={w * 0.55} viewBox="0 0 400 220">
  <path d="M30 150 Q20 90 70 80 L150 70 Q190 40 230 60 L300 110 Q380 120 380 160 L380 175 L30 175 Z" fill={color} />
  <path d="M150 70 Q190 40 230 60 L250 74 Q200 70 165 100 Z" fill={shade(color, -0.2)} />
  <path d="M30 172 L382 172 Q384 200 360 200 L50 200 Q26 200 30 172 Z" fill={sole} stroke="#d9dce2" strokeWidth={3} />
  {[0, 1, 2, 3].map((i) => <path key={i} d={`M${160 + i * 22} ${88 + i * 6} l18 -10`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />)}
  <path d="M220 130 Q270 110 330 140" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.9} />
</svg>;

/* ---------- legenda palavra por palavra ---------- */
export const Caption: React.FC<{t: number; tl: TL; accent: string; keys?: string[]; top?: number; hide?: number[]; until?: number; ink?: (t: number) => boolean}> = ({t, tl, accent, keys = [], top = 1345, hide = [], until = 1e9, ink}) => {
  const dark = ink ? ink(t) : false;
  if (t >= until) return null;
  let li = -1;
  tl.lines.forEach((l, i) => { if (t >= l.start - 0.05 && t <= l.start + l.dur + 0.25) li = i; });
  if (li < 0 || hide.includes(li)) return null;
  const L = tl.lines[li]; const chunks: Wd[][] = []; let cur: Wd[] = [];
  L.words.forEach((w) => { cur.push(w); if (cur.length >= 3 || /[.,:?!…]$/.test(w.w)) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const lt = t - L.start; let ci = 0; chunks.forEach((c, i) => { if (lt >= c[0].s - 0.05) ci = i; });
  const ch = chunks[ci];
  const norm = (s: string) => s.toLowerCase().replace(/[^a-zà-ú0-9]/gi, '');
  return <Abs style={{left: 60, right: 60, top, zIndex: 800, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 8px', fontFamily: SANS, fontWeight: 900, fontSize: 74, lineHeight: 1.08, letterSpacing: '-0.035em', textTransform: 'uppercase'}}>
    {ch.map((w, i) => {
      const on = lt >= w.s - 0.04; const k = P(lt, w.s - 0.04, w.s + 0.14, E.back); const isKey = keys.some((kk) => norm(w.w).includes(kk));
      const active = lt >= w.s - 0.04 && lt < w.e + 0.05;
      if (!on) return null;
      return <span key={i} style={{color: isKey ? accent : dark ? '#2A2523' : '#fff', opacity: on ? 1 : 0, transform: `scale(${on ? lerp(0.6, 1, k) : 0.6})`, display: 'inline-block', padding: '0 14px', transformOrigin: '50% 60%', WebkitTextStroke: dark ? '3px rgba(255,255,255,.9)' : '3px rgba(0,0,0,.55)', paintOrder: 'stroke', textShadow: dark ? '0 6px 20px rgba(60,40,20,.25)' : '0 6px 0 rgba(0,0,0,.35), 0 10px 30px rgba(0,0,0,.45)'}}>{w.w}</span>;
    })}
  </Abs>;
};

/* ---------- CTA mágico ---------- */
export const Cta: React.FC<{t: number; a: number; pressAt: number; callAt: number; handle: string; accent: string; bg: string; logo: React.ReactNode; title: string; sub: string; callA: string; callB: string; btn?: string; callSize?: number}> = ({t, a, pressAt, callAt, handle, accent, bg, logo, title, sub, callA, callB, btn, callSize = 140}) => {
  if (t < a - 0.02) return null;
  const ki = P(t, a, a + 0.4, E.io);
  const tt = t - a; const ts = a + 0.4, te = Math.max(ts + 0.4, pressAt - 0.2); const n = Math.min(handle.length, Math.max(0, Math.floor(handle.length * clamp((t - ts) / (te - ts)))));
  const pt = t - pressAt; const press = pt >= 0 && pt < 0.15, done = pt >= 0.15;
  return <AbsoluteFill style={{background: bg, zIndex: 700, opacity: clamp(ki * 1.5), fontFamily: SANS}}>
    <Abs style={{left: 390, top: 300, width: 300, height: 300, transform: `scale(${Math.min(1.04, P(tt, 0.05, 0.5, E.back))})`}}>{logo}</Abs>
    <Abs style={{left: 0, right: 0, top: 640, textAlign: 'center', color: '#fff', fontWeight: 900, fontSize: 76, letterSpacing: '0.01em', opacity: P(tt, 0.2, 0.5)}}>{title}</Abs>
    <Abs style={{left: 0, right: 0, top: 740, textAlign: 'center', color: '#9a9ca3', fontWeight: 600, fontSize: 36, opacity: P(tt, 0.3, 0.6)}}>{sub}</Abs>
    <Abs style={{left: 100, top: 860, width: 880, height: 110, borderRadius: 55, background: '#16171a', border: '2px solid #2b2c31', display: 'flex', alignItems: 'center', padding: '0 14px 0 36px', boxSizing: 'border-box', transform: `scale(${Math.min(1, P(tt, 0.3, 0.6, E.back))})`}}>
      <span style={{fontSize: 42, color: '#d8d9dc', flex: 1, fontWeight: 600}}>🔍 {handle.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: accent}}>|</span></span>
      <span style={{fontWeight: 800, fontSize: 38, color: btn || '#fff', background: done ? '#2b2c31' : accent, borderRadius: 40, padding: '18px 36px', transform: `scale(${press ? 0.9 : 1})`}}>{done ? 'Seguindo' : 'Seguir'}</span>
    </Abs>
    {pt >= 0 && pt < 0.4 && <Abs style={{left: 790 - pt * 300, top: 915 - pt * 300, width: pt * 600, height: pt * 600, borderRadius: '50%', border: `5px solid ${accent}`, opacity: 1 - pt / 0.4}} />}
    <Abs style={{left: 0, right: 0, top: 1030, textAlign: 'center', color: '#9a9ca3', fontWeight: 700, fontSize: 50, opacity: P(t, callAt - 0.1, callAt + 0.15)}}>{callA}</Abs>
    <Abs style={{left: 0, right: 0, top: 1100, textAlign: 'center', color: accent, fontWeight: 900, fontSize: callSize, letterSpacing: '-0.04em', transform: `scale(${P(t, callAt + 0.2, callAt + 0.55, E.back)})`}}>{callB}</Abs>
  </AbsoluteFill>;
};

export const Tags: React.FC<{t: number; total: number; label?: string; color?: string}> = ({t, total, label = '', color = '#ffffff66'}) => <>
  {label && <Abs style={{left: 40, top: 1830, color, fontSize: 22, zIndex: 900, fontFamily: SANS}}>{label}</Abs>}
  <AbsoluteFill style={{background: '#000', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.15), P(t, total - 0.3, total))}} />
</>;

/* ---------- partículas / bokeh ---------- */
export const Bokeh: React.FC<{t: number; n?: number; color?: string; seed?: number; z?: number}> = ({t, n = 18, color = '255,200,120', seed = 1, z = 1}) => <>{Array.from({length: n}).map((_, i) => {
  const r = 10 + rnd(i * 3 + seed) * 46, x = rnd(i * 7 + seed) * 1080, y0 = rnd(i * 11 + seed) * 1920; const y = (y0 - t * (8 + rnd(i) * 18)) % 1920;
  return <Abs key={i} style={{left: x, top: y < 0 ? y + 1920 : y, width: r, height: r, borderRadius: '50%', background: `radial-gradient(circle, rgba(${color},.55), rgba(${color},0) 70%)`, zIndex: z, opacity: 0.5 + 0.5 * Math.sin(t * 1.5 + i)}} />;
})}</>;

export {Abs, E, lerp, Img, staticFile};
