/* Kit dos motions escuros (lote 21/12/2026): fundo escuro com brilho, texto falado palavra a palavra,
   CTA mágico escuro (digita o @ → Seguir vira Seguindo → "Comenta ___") e a moldura comum de cada vídeo. */
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, cl, E, Grain, lerp, P, Sc} from './UiKit';

export type TL = {total: number; lines: {start: number; dur: number; words: {w: string; s: number; e: number}[]}[]};
export const FPS = 60;
export const FD = '"Inter Display","Inter",Helvetica,Arial,sans-serif';
export const len = (tl: TL) => Math.ceil(tl.total * FPS);
export const mk = (tl: TL) => ({
  L: (i: number) => tl.lines[i].start,
  E: (i: number) => tl.lines[i].start + tl.lines[i].dur,
  W: (i: number, w: string) => { const l = tl.lines[i]; const j = l.words.findIndex((x) => x.w.toLowerCase().replace(/[^a-zà-ú0-9]/g, '').startsWith(w.toLowerCase())); return l.start + (j < 0 ? 0 : l.words[j].s); },
});
export type Tm = ReturnType<typeof mk>;
export type Th = {bg: string; ink: string; ac: string; mute: string; glow1: string; glow2: string};
export {Abs, cl, E, lerp, P};

/* fundo escuro: dois brilhos que passeiam + grade de pontos que sobe devagar */
export const DBg: React.FC<{t: number; th: Th}> = ({t, th}) => <AbsoluteFill style={{background: th.bg, overflow: 'hidden'}}>
  <div style={{position: 'absolute', width: 1300, height: 1300, left: -250 + Math.sin(t * 0.45) * 220, top: 60 + Math.cos(t * 0.38) * 160, borderRadius: '50%', background: `radial-gradient(circle, ${th.glow1} 0%, transparent 64%)`}} />
  <div style={{position: 'absolute', width: 1100, height: 1100, left: 260 + Math.cos(t * 0.42 + 1) * 240, top: 900 + Math.sin(t * 0.33) * 200, borderRadius: '50%', background: `radial-gradient(circle, ${th.glow2} 0%, transparent 64%)`}} />
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{Array.from({length: 24 * 43}).map((_, i) => <circle key={i} cx={(i % 24) * 46 + 12} cy={Math.floor(i / 24) * 46 + 12 - ((t * 10) % 46)} r={1.5} fill="#fff" opacity={0.07} />)}</svg>
  <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
</AbsoluteFill>;

/* texto falado: cada palavra entra no tempo da voz. n normal, h destaque (cor da marca), s pequeno apagado */
export type Seg = ['n' | 'h' | 's', string];
export const Say: React.FC<{t: number; tl: TL; line: number; segs: Seg[]; top: number; th: Th; size?: number}> = ({t, tl, line, segs, top, th, size = 96}) => {
  const ws = tl.lines[line].words; const st = tl.lines[line].start; let j = 0;
  return <Abs style={{left: 60, top, width: 960, zIndex: 60, fontFamily: FD, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', gap: `0 ${size * 0.24}px`, lineHeight: 1.04, perspective: 800}}>
    {segs.flatMap(([k, txt], si) => txt.split(' ').map((tok, ti) => {
      const at = st + (ws[Math.min(j, ws.length - 1)]?.s ?? 0) - 0.05; j++;
      const kk = P(t, at, at + 0.4, E.back); const k2 = cl(kk);
      const fs = k === 's' ? size * 0.55 : k === 'h' ? size * 1.1 : size;
      return <span key={`${si}-${ti}`} style={{display: 'inline-block', fontSize: fs, fontWeight: k === 's' ? 700 : 900, letterSpacing: k === 's' ? '-0.01em' : '-0.045em', color: k === 'h' ? th.ac : k === 's' ? th.mute : th.ink, textShadow: k === 'h' ? `0 0 30px ${th.ac}88` : undefined, opacity: cl(kk * 2.2), transform: `translateY(${(1 - k2) * fs * 0.6}px) rotateX(${(1 - k2) * -60}deg) scale(${lerp(0.88, 1, Math.min(1, kk))})`, transformOrigin: '50% 100%', filter: k2 < 1 ? `blur(${(1 - k2) * 10}px)` : undefined}}>{tok}</span>;
    }))}
  </Abs>;
};

/* etiquetas: vidro escuro e neon */
export const Glass: React.FC<{x: number; y: number; text: React.ReactNode; k: number; size?: number; color?: string; rot?: number}> = ({x, y, text, k, size = 36, color = '#fff', rot = 0}) =>
  <div style={{position: 'absolute', left: x, top: y, zIndex: 55, padding: `${size * 0.4}px ${size * 0.85}px`, borderRadius: 999, background: 'linear-gradient(160deg, rgba(255,255,255,.22), rgba(255,255,255,.06))', backdropFilter: 'blur(16px)', border: '1.5px solid rgba(255,255,255,.35)', boxShadow: '0 20px 50px -14px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.4)', fontFamily: FD, fontWeight: 800, fontSize: size, color, whiteSpace: 'nowrap', transform: `scale(${Math.min(1, k)}) rotate(${rot}deg)`, opacity: cl(k * 1.8)}}>{text}</div>;
export const Neon: React.FC<{x: number; y: number; text: React.ReactNode; k: number; c: string; size?: number; rot?: number}> = ({x, y, text, k, c, size = 40, rot = 0}) =>
  <div style={{position: 'absolute', left: x, top: y, zIndex: 56, padding: `${size * 0.34}px ${size * 0.8}px`, borderRadius: 999, background: 'rgba(5,5,8,.85)', border: `2px solid ${c}`, boxShadow: `0 0 18px ${c}aa, 0 0 50px ${c}55, inset 0 0 18px ${c}33`, fontFamily: FD, fontWeight: 900, fontSize: size, color: '#fff', textShadow: `0 0 8px ${c}, 0 0 22px ${c}, 0 0 44px ${c}`, whiteSpace: 'nowrap', letterSpacing: '0.04em', transform: `scale(${Math.min(1, k)}) rotate(${rot}deg)`, opacity: cl(k * 1.8)}}>{text}</div>;
export const pop = (t: number, at: number) => P(t, at, at + 0.45, E.back);
export const Note: React.FC<{x: number; y: number; text?: string}> = ({x, y, text = 'VALORES DE EXEMPLO'}) => <Abs style={{left: x, top: y, fontFamily: FD, fontWeight: 800, fontSize: 20, letterSpacing: '0.2em', color: 'rgba(255,255,255,.42)', zIndex: 70}}>{text}</Abs>;
export const Chk: React.FC<{c: string; s?: number}> = ({c, s = 34}) => <div style={{width: s, height: s, borderRadius: '50%', background: c, flex: 'none', position: 'relative'}}><div style={{position: 'absolute', left: s * 0.36, top: s * 0.2, width: s * 0.24, height: s * 0.46, borderRight: `${s * 0.11}px solid #fff`, borderBottom: `${s * 0.11}px solid #fff`, borderRadius: s * 0.03, transform: 'rotate(42deg)'}} /></div>;
/* cartão escuro com borda de luz */
export const Card: React.FC<{x: number; y: number; w: number; h?: number; ac: string; k?: number; z?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, ac, k = 1, z = 30, style, children}) =>
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, zIndex: z, borderRadius: 34, background: 'linear-gradient(160deg,#1d1e24,#101116)', border: '1.5px solid rgba(255,255,255,.10)', boxShadow: `0 40px 90px -30px rgba(0,0,0,.8), 0 0 0 1px ${ac}22, 0 0 60px -20px ${ac}66`, opacity: cl(k * 1.6), transform: `translateY(${(1 - cl(k)) * 80}px) scale(${lerp(0.9, 1, Math.min(1, k))})`, fontFamily: FD, color: '#fff', overflow: 'hidden', ...style}}>{children}</div>;
/* celular escuro (tela 396×836) */
export const DPhone: React.FC<{cx: number; cy: number; s: number; rx?: number; ry?: number; rz?: number; z?: number; screen?: string; children?: React.ReactNode}> = ({cx, cy, s, rx = 0, ry = 0, rz = 0, z = 30, screen = '#0d0e12', children}) =>
  <div style={{position: 'absolute', left: cx - 210, top: cy - 430, width: 420, height: 860, zIndex: z, transform: `perspective(2200px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 66, background: 'linear-gradient(145deg,#3a3b44,#0b0b0f)', boxShadow: '0 70px 140px -20px rgba(0,0,0,.75), inset 0 0 0 2px rgba(255,255,255,.16)'}} />
    <div style={{position: 'absolute', left: 12, top: 12, width: 396, height: 836, borderRadius: 54, overflow: 'hidden', background: screen}}>{children}</div>
    <div style={{position: 'absolute', left: 150, top: 24, width: 120, height: 32, borderRadius: 16, background: '#000', zIndex: 5}} />
  </div>;
/* toque do dedo */
export const Tap: React.FC<{t: number; at: number; x: number; y: number; c: string}> = ({t, at, x, y, c}) => { const d = t - at; if (d < -0.35 || d > 0.6) return null;
  const k = cl((d + 0.35) / 0.35); const r = d > 0 ? 30 + d * 160 : 30;
  return <><Abs style={{left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', background: 'rgba(255,255,255,.9)', boxShadow: '0 6px 20px rgba(0,0,0,.4)', zIndex: 90, opacity: d > 0.2 ? 1 - (d - 0.2) / 0.4 : k, transform: `scale(${d > 0 && d < 0.12 ? 0.8 : 1})`}} />
    {d > 0 && <Abs style={{left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `4px solid ${c}`, zIndex: 89, opacity: 1 - d / 0.6}} />}</>; };
/* contador */
export const Count: React.FC<{t: number; a: number; b: number; to: number; fmt?: (v: number) => string; style: React.CSSProperties}> = ({t, a, b, to, fmt = (v) => String(Math.round(v)), style}) => <Abs style={{fontFamily: FD, fontWeight: 900, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums', zIndex: 40, ...style}}>{fmt(to * P(t, a, b, E.out))}</Abs>;
export const brl = (v: number) => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/* CTA mágico escuro */
export const CtaD: React.FC<{t: number; a: number; pressAt: number; callAt: number; handle: string; th: Th; logo: string; logoScale?: number; logoBg?: string; title: string; sub: string; call: string}> = ({t, a, pressAt, callAt, handle, th, logo, logoScale = 1, logoBg, title, sub, call}) => {
  if (t < a - 0.02) return null;
  const ki = P(t, a, a + 0.4, E.io); const tt = t - a; const ts = a + 0.4, te = Math.max(ts + 0.4, pressAt - 0.2);
  const n = Math.min(handle.length, Math.max(0, Math.floor(handle.length * cl((t - ts) / (te - ts)))));
  const pt = t - pressAt; const press = pt >= 0 && pt < 0.15, done = pt >= 0.15;
  return <AbsoluteFill style={{zIndex: 700, opacity: cl(ki * 1.5), fontFamily: FD}}>
    <Abs style={{left: 390, top: 260, width: 300, height: 300, borderRadius: 70, overflow: 'hidden', background: logoBg, boxShadow: `0 0 0 2px ${th.ac}55, 0 30px 90px ${th.ac}77`, transform: `scale(${Math.min(1.04, P(tt, 0.05, 0.5, E.back))}) rotate(${(1 - cl(P(tt, 0.05, 0.5))) * -12}deg)`}}><Img src={staticFile(logo)} style={{width: 300, height: 300, objectFit: logoBg ? 'contain' : 'cover', padding: logoBg ? 50 : 0, boxSizing: 'border-box', transform: `scale(${logoScale})`}} /></Abs>
    <Abs style={{left: 0, right: 0, top: 610, textAlign: 'center', color: th.ink, fontWeight: 900, fontSize: 76, letterSpacing: '0.01em', opacity: P(tt, 0.2, 0.5)}}>{title}</Abs>
    <Abs style={{left: 0, right: 0, top: 710, textAlign: 'center', color: th.mute, fontWeight: 600, fontSize: 36, opacity: P(tt, 0.3, 0.6)}}>{sub}</Abs>
    <Abs style={{left: 100, top: 820, width: 880, height: 110, borderRadius: 55, background: 'rgba(255,255,255,.08)', border: '1.5px solid rgba(255,255,255,.22)', backdropFilter: 'blur(14px)', boxShadow: '0 24px 60px -18px rgba(0,0,0,.6)', display: 'flex', alignItems: 'center', padding: '0 14px 0 36px', boxSizing: 'border-box', transform: `scale(${Math.min(1, P(tt, 0.3, 0.6, E.back))})`}}>
      <span style={{fontSize: 42, color: '#fff', flex: 1, fontWeight: 600}}>🔍 {handle.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: th.ac}}>|</span></span>
      <span style={{fontWeight: 800, fontSize: 38, color: done ? '#fff' : '#fff', background: done ? 'rgba(255,255,255,.16)' : th.ac, borderRadius: 40, padding: '18px 36px', transform: `scale(${press ? 0.9 : 1})`}}>{done ? 'Seguindo' : 'Seguir'}</span>
    </Abs>
    {pt >= 0 && pt < 0.4 && <Abs style={{left: 790 - pt * 300, top: 875 - pt * 300, width: pt * 600, height: pt * 600, borderRadius: '50%', border: `5px solid ${th.ac}`, opacity: 1 - pt / 0.4}} />}
    <Abs style={{left: 0, right: 0, top: 1000, textAlign: 'center', color: th.mute, fontWeight: 700, fontSize: 50, opacity: P(t, callAt - 0.1, callAt + 0.15)}}>Comenta</Abs>
    <Abs style={{left: 0, right: 0, top: 1070, textAlign: 'center', color: th.ac, fontWeight: 900, fontSize: call.length > 8 ? 120 : 140, letterSpacing: '-0.04em', textShadow: `0 0 40px ${th.ac}88`, transform: `scale(${P(t, callAt + 0.2, callAt + 0.55, E.back)})`}}>{call}</Abs>
  </AbsoluteFill>;
};

/* moldura de cada vídeo: fundo, cenas com transição chicote, CTA, grão e fade nas pontas */
export const Shell: React.FC<{tl: TL; th: Th; scenes: [number, React.FC<{t: number; tm: Tm}>][]; cta: {handle: string; logo: string; logoScale?: number; logoBg?: string; title: string; sub: string; call: string; pressWord: string}}> = ({tl, th, scenes, cta}) => {
  const t = useCurrentFrame() / FPS; const tm = mk(tl); const end = tl.total; const n = tl.lines.length - 1;
  const starts = scenes.map(([i]) => (i === 0 ? 0 : tm.L(i) - 0.15));
  const ctaA = tm.L(n) - 0.15;
  return <AbsoluteFill style={{background: th.bg, overflow: 'hidden'}}>
    <DBg t={t} th={th} />
    {scenes.map(([, C], j) => <Sc key={j} t={t} a={starts[j]} b={j + 1 < scenes.length ? starts[j + 1] : ctaA} id={`m${j}`} first={j === 0}><C t={t} tm={tm} /></Sc>)}
    <Sc t={t} a={ctaA} b={end + 1} id="cta" last>
      <CtaD t={t} a={tm.L(n) - 0.1} pressAt={tm.W(n, cta.pressWord) + 0.5} callAt={tm.W(n, 'comenta')} handle={cta.handle} th={th} logo={cta.logo} logoScale={cta.logoScale} logoBg={cta.logoBg} title={cta.title} sub={cta.sub} call={cta.call} />
    </Sc>
    <Grain />
    <AbsoluteFill style={{background: '#000', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.15), P(t, end - 0.35, end))}} />
  </AbsoluteFill>;
};
