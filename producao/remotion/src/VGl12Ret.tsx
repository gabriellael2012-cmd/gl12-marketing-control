import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {Abs, E, FONT, lerp, prog} from './lib';
import D from './gl12ret.json';

const lines = D.lines as {start: number; dur: number; words: {w: string; s: number; e: number}[]}[];
const LS = lines.map((l) => Math.round(l.start * 30));
export const VGR_TOTAL = Math.round(D.total * 30);
const BLUE = '#2F6BFF', DK = '#0b1020', RED = '#ff3b4a', GRN = '#34d27b';
const CURVES: number[][] = [
  [1, .45, .32, .28, .25, .22, .2, .18, .16],
  [1, .9, .8, .5, .3, .25, .22, .2, .18],
  [1, .9, .8, .72, .65, .58, .5, .25, .1],
  [1, .82, .7, .64, .6, .57, .55, .54, .52],
];
const curveIdx = (i: number) => (i <= 1 ? 0 : i === 2 ? 1 : i === 3 ? 2 : 3);
const GW = 780, GH = 380;
const pt = (c: number[], k: number) => { const x = k * (c.length - 1), i = Math.min(c.length - 2, Math.floor(x)), t = x - i; return [k * GW, GH - (c[i] + (c[i + 1] - c[i]) * t) * GH * 0.92]; };
const pathOf = (c: number[], upto: number) => { let d = ''; const n = 60; for (let s = 0; s <= n; s++) { const k = (s / n) * upto, [x, y] = pt(c, k); d += (s ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
const Cap: React.FC<{f: number; top: number}> = ({f, top}) => {
  let li = -1; lines.forEach((l, i) => { if (f >= LS[i] - 2) li = i; }); if (li < 0) return null;
  const L = lines[li], t = f / 30 - L.start;
  // mostra no máximo ~5 palavras por vez (janela deslizante)
  const cur = Math.max(0, L.words.findIndex((w) => t < w.e + 0.05)); const idx = cur < 0 ? L.words.length - 1 : cur;
  const start = Math.floor(idx / 5) * 5, win = L.words.slice(start, start + 5);
  return <Abs style={{left: 50, top, width: 880, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 74, lineHeight: 1.12, letterSpacing: '-0.03em', zIndex: 60}}>{win.map((w, k) => { const on = t >= w.s - 0.02 && t < w.e + 0.08; return <span key={k} style={{color: on ? '#ffd66b' : '#fff', WebkitTextStroke: '10px #0b0b12', paintOrder: 'stroke fill', margin: '0 14px', display: 'inline-block', transform: on ? 'scale(1.06) rotate(-1.5deg)' : 'none'}}>{w.w.replace(/[.,?!…]/g, '')}</span>; })}</Abs>;
};
const Bit: React.FC<{f: number; mood: 'worry' | 'happy'; talk: boolean}> = ({f, mood, talk}) => {
  const bob = Math.sin(f * 0.18) * 8, blink = f % 90 < 4 ? 0.1 : 1, mouth = talk ? 8 + Math.abs(Math.sin(f * 0.9)) * 22 : 6;
  const arm = Math.sin(f * 0.25) * 8;
  return (
    <g transform={`translate(0 ${bob})`}>
      <ellipse cx="0" cy="250" rx="150" ry="22" fill="rgba(0,0,0,.35)" transform={`translate(0 ${-bob})`} />
      <path d="M-120 20 Q-130 200 -70 240 L70 240 Q130 200 120 20 Q100 -150 0 -160 Q-100 -150 -120 20Z" fill={BLUE} stroke="#10205a" strokeWidth="10" />
      <rect x="-14" y="-215" width="28" height="55" rx="10" fill="#10205a" /><circle cx="0" cy="-225" r="22" fill={mood === 'happy' ? GRN : RED} />
      <g transform={`translate(0 -20)`}>
        <ellipse cx="-48" cy="0" rx="34" ry={42 * blink} fill="#fff" /><ellipse cx="48" cy="0" rx="34" ry={42 * blink} fill="#fff" />
        <circle cx={-48 + 8} cy={mood === 'worry' ? 8 : 0} r={15 * blink} fill={DK} /><circle cx={48 + 8} cy={mood === 'worry' ? 8 : 0} r={15 * blink} fill={DK} />
        {mood === 'worry' && <g><path d="M-90 -50 L-20 -66" stroke="#10205a" strokeWidth="9" strokeLinecap="round" /><path d="M90 -50 L20 -66" stroke="#10205a" strokeWidth="9" strokeLinecap="round" /></g>}
        {mood === 'happy' && <g><path d="M-90 -62 Q-48 -84 -10 -62" stroke="#10205a" strokeWidth="9" fill="none" strokeLinecap="round" /><path d="M90 -62 Q48 -84 10 -62" stroke="#10205a" strokeWidth="9" fill="none" strokeLinecap="round" /></g>}
        <ellipse cx="0" cy="92" rx={mood === 'happy' ? 46 : 30} ry={mouth} fill={DK} />
      </g>
      <path d={`M100 90 Q190 ${40 + arm} 215 ${-30 + arm}`} stroke="#10205a" strokeWidth="26" fill="none" strokeLinecap="round" /><path d={`M100 90 Q190 ${40 + arm} 215 ${-30 + arm}`} stroke={BLUE} strokeWidth="14" fill="none" strokeLinecap="round" />
      <circle cx="218" cy={-34 + arm} r="22" fill={BLUE} stroke="#10205a" strokeWidth="8" />
    </g>
  );
};
export const VGl12Ret: React.FC = () => {
  const f = useCurrentFrame();
  let li = 0; lines.forEach((l, i) => { if (f >= LS[i]) li = i; });
  const cIdx = curveIdx(li), c = CURVES[cIdx], lt = f - LS[li];
  const draw = prog(f, LS[li] + 2, LS[li] + 26, E.io);
  const sp = (a: number) => spring({frame: f - a, fps: 30, config: {damping: 10, stiffness: 160}});
  const talk = lines.some((l, i) => { const t = f / 30 - l.start; return t >= 0 && t < l.dur; });
  const mood = li >= 4 ? 'happy' : 'worry';
  const arrows: Record<number, {k: number; label: string}> = {1: {k: 0.07, label: 'TOPO'}, 2: {k: 0.44, label: 'MEIO'}, 3: {k: 0.9, label: 'BOTÃO'}};
  const A = arrows[li]; const ap = A ? [pt(c, A.k)[0], pt(c, A.k)[1]] : [0, 0];
  const aIn = A ? prog(f, LS[li] + 18, LS[li] + 30, E.back) : 0;
  const showCta = li >= 5, ctaK = showCta ? sp(LS[5]) : 0;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 25%,#16255e 0%,${DK} 70%)`}}>
      <Abs style={{left: 50, top: 70, fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#9fb8ff', opacity: 0.9}}>Conteúdo gerado por IA</Abs>
      <Abs style={{left: 50, top: 120, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#fff'}}><span style={{background: BLUE, borderRadius: 14, padding: '2px 16px'}}>GL12</span>STUDIOS</Abs>
      {!showCta && <Abs style={{left: 50, top: 230, width: 880, height: 540, borderRadius: 36, background: 'rgba(255,255,255,.06)', border: `3px solid ${BLUE}`, transform: `scale(${sp(2)})`}}>
        <div style={{position: 'absolute', left: 36, top: 22, fontFamily: FONT, fontWeight: 800, fontSize: 30, color: '#cfe0ff'}}>Retenção do visitante</div>
        <div style={{position: 'absolute', right: 30, top: 24, fontFamily: FONT, fontWeight: 800, fontSize: 26, color: '#ffd66b', background: 'rgba(255,214,107,.12)', borderRadius: 12, padding: '2px 14px'}}>exemplo</div>
        <svg width={GW} height={GH} style={{position: 'absolute', left: 50, top: 100, overflow: 'visible'}}>
          {[0, .5, 1].map((g) => <line key={g} x1="0" x2={GW} y1={GH - g * GH * 0.92} y2={GH - g * GH * 0.92} stroke="rgba(255,255,255,.18)" strokeWidth="2" />)}
          <path d={pathOf(c, Math.max(0.001, draw))} fill="none" stroke={cIdx === 3 ? GRN : '#d946ef'} strokeWidth="9" strokeLinecap="round" />
          {A && <g opacity={aIn} transform={`translate(${ap[0]},${ap[1]})`}><circle r={30 + 10 * Math.sin(f * 0.4)} fill="none" stroke={RED} strokeWidth="7" /><path d="M70 -90 L12 -24" stroke={RED} strokeWidth="9" strokeLinecap="round" /><path d="M12 -24 L22 -52 M12 -24 L40 -32" stroke={RED} strokeWidth="9" strokeLinecap="round" /></g>}
        </svg>
        {A && <Abs style={{left: Math.min(580, Math.max(40, 50 + ap[0] - 90)), top: 450, fontFamily: FONT, fontWeight: 900, fontSize: 56, color: RED, opacity: aIn, transform: `scale(${aIn})`}}>✕ {A.label}</Abs>}
        {cIdx === 3 && <Abs style={{left: 40, top: 452, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: GRN, opacity: prog(f, LS[4] + 20, LS[4] + 34)}}>✓ topo  ✓ meio  ✓ botão</Abs>}
      </Abs>}
      {showCta && <Abs style={{left: 50, top: 240, width: 880, height: 520, borderRadius: 36, background: `linear-gradient(160deg,${BLUE},#1a3fbf)`, transform: `scale(${ctaK})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 100, color: '#fff', letterSpacing: '-0.04em'}}>GL12</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 56, color: '#fff'}}>Comenta <span style={{color: '#ffd66b'}}>SITE</span></div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#dbe6ff', background: 'rgba(0,0,0,.25)', borderRadius: 40, padding: '8px 32px'}}>@gl12studios</div>
      </Abs>}
      <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><g transform={`translate(330 1030) scale(1.15) ${lt < 8 && li > 0 ? `scale(${1 + 0.06 * Math.sin(lt / 8 * Math.PI)})` : ''}`}><Bit f={f} mood={mood} talk={talk} /></g></svg>
      <Cap f={f} top={1290} />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - prog(f, 0, 5), prog(f, VGR_TOTAL - 12, VGR_TOTAL)), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
