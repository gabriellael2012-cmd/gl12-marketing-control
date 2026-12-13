import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, FONT, lerp, prog, rnd} from './lib';
import D from './kg.json';

const lines = D.lines as {start: number; dur: number; words: {w: string; s: number; e: number}[]}[];
const LS = lines.map((l) => Math.round(l.start * 30));
export const VKG_TOTAL = Math.round(D.total * 30);
const CREAM = '#F6F1E9', ESP = '#2B2420', GOLD = '#C49A3C', ORANGE = '#F26B1D';
const G = 2.4;
const drop = (dt: number, h0: number, e = 0.35) => { // altura acima do alvo
  if (dt < 0) return h0;
  const T = Math.sqrt((2 * h0) / G); if (dt < T) return h0 - 0.5 * G * dt * dt;
  let t = dt - T, v = G * T * e;
  for (let i = 0; i < 5; i++) { const Tb = (2 * v) / G; if (t < Tb) return v * t - 0.5 * G * t * t; t -= Tb; v *= e; }
  return 0;
};
const Stick: React.FC<{s: number; mood?: string; arms?: number}> = ({s, mood = 'smile', arms = 0}) => (
  <g transform={`scale(${s})`} stroke="#1a1a22" strokeWidth={9} strokeLinecap="round" fill="none">
    <line x1="0" y1="-120" x2="0" y2="-50" /><line x1="0" y1="-105" x2={-46} y2={-75 - arms * 40} /><line x1="0" y1="-105" x2={46} y2={-75 - arms * 40} />
    <line x1="0" y1="-50" x2="-30" y2="0" /><line x1="0" y1="-50" x2="30" y2="0" />
    <circle cx="0" cy="-152" r="32" fill="#fff" />
    <circle cx="-11" cy="-158" r="3.5" fill="#1a1a22" stroke="none" /><circle cx="11" cy="-158" r="3.5" fill="#1a1a22" stroke="none" />
    {mood === 'smile' ? <path d="M-14 -142 Q0 -128 14 -142" strokeWidth={5} /> : <ellipse cx="0" cy="-138" rx="7" ry="9" fill="#1a1a22" stroke="none" />}
  </g>
);
const ITEMS = [
  {line: 2, kg: 4, x: 420, y: 0, kind: 'cat', label: 'GATO · 4 KG'},
  {line: 3, kg: 26, x: 660, y: 0, kind: 'dog', label: 'CACHORRO · 26 KG'},
  {line: 4, kg: 30, x: 380, y: -170, kind: 'kid', label: 'CRIANÇA · 30 KG'},
  {line: 5, kg: 70, x: 540, y: -340, kind: 'adult', label: 'ADULTO · 70 KG'},
  {line: 6, kg: 30, x: 700, y: -170, kind: 'kid', label: 'CRIANÇA · 30 KG'},
];
const Cap: React.FC<{f: number}> = ({f}) => {
  let li = -1; lines.forEach((l, i) => { if (f >= LS[i] - 2) li = i; }); if (li < 0) return null;
  const L = lines[li], t = f / 30 - L.start, n = L.words.length;
  const half = Math.ceil(n / 2), rows = n > 4 ? [L.words.slice(0, half), L.words.slice(half)] : [L.words];
  let idx = 0;
  return (
    <Abs style={{left: 40, top: 290, width: 1000, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 82, lineHeight: 1.12, letterSpacing: '-0.03em', zIndex: 50, transform: `scale(${lerp(0.9, 1, E.out(Math.min(1, Math.max(0, t * 8))))})`}}>
      {rows.map((r, ri) => <div key={ri}>{r.map((w, k) => { const gi = idx++; const on = t >= w.s - 0.02 && t < w.e + 0.1, past = t >= w.e + 0.1; return <span key={k} style={{color: on ? '#ffd66b' : '#fff', opacity: past || on ? 1 : 0.55, WebkitTextStroke: '10px #0b0b12', paintOrder: 'stroke fill', margin: '0 12px', display: 'inline-block', transform: on ? 'scale(1.1) rotate(-1.5deg)' : 'none'}}>{w.w.replace(/[.,?!]/g, '')}</span>; })}</div>)}
    </Abs>
  );
};
export const ViralKg: React.FC = () => {
  const f = useCurrentFrame();
  // --- peso acumulado ---
  let target = 0, since = LS[0]; ITEMS.forEach((it) => { if (f >= LS[it.line]) { target += it.kg; since = LS[it.line]; } });
  const prev = target - (ITEMS.filter((it) => f >= LS[it.line]).slice(-1)[0]?.kg ?? 0);
  const kg = f < LS[1] ? 160 : Math.round(lerp(prev, target, E.out(Math.min(1, (f - since) / 14))));
  const done = f >= LS[7];
  const sy = 1 - 0.0016 * (f < LS[1] ? 0 : kg), sq = Math.max(0, 1 - (f - since) / 8) * 0.05 * (f >= LS[2] ? 1 : 0);
  const revealK = prog(f, LS[8] - 14, LS[8] + 2, E.io);
  const hook = f < LS[1];
  const wig = f >= LS[7] && f < LS[8] ? Math.sin(f * 0.5) * 0.03 : 0;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%,#fff3df 0%,${CREAM} 55%,#e3d3b8 100%)`}}>
      {Array.from({length: 22}).map((_, k) => <Abs key={k} style={{left: rnd(k) * 1080, top: 1900 - ((f * (0.5 + rnd(k + 5) * 1.2) + rnd(k + 9) * 1900) % 1950), width: 6 + rnd(k + 3) * 10, height: 6 + rnd(k + 3) * 10, borderRadius: '50%', background: GOLD, opacity: 0.18 + rnd(k + 7) * 0.25}} />)}
      {/* contador */}
      <Abs style={{left: 0, top: hook ? 640 : 80, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: done ? '#1fa85a' : ESP, letterSpacing: '-0.05em', lineHeight: 1, fontSize: hook ? 380 : 190, transform: `scale(${hook ? 1 + 0.04 * Math.sin(f * 0.4) : 1 + (f >= LS[7] ? wig * 3 : 0)})`}}>
        {kg}<span style={{fontSize: hook ? 120 : 80, color: GOLD, marginLeft: 14}}>KG</span>
      </Abs>
      {f >= LS[1] && f < LS[2] && <Abs style={{left: 0, top: 560, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 250, color: GOLD, opacity: 0.9, transform: `scale(${1 + 0.05 * Math.sin(f * 0.5)})`}}>?</Abs>}
      {/* puff + pilha */}
      <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs><linearGradient id="pf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF9A4A" /><stop offset="1" stopColor="#E5560C" /></linearGradient></defs>
        <g transform="translate(540 1650) scale(1.2) translate(-540 -1650)"><g transform="translate(0 80)">
        <ellipse cx="540" cy="1580" rx="330" ry="26" fill="rgba(0,0,0,.22)" />
        <g transform={`translate(540,1570) scale(${1 + sq + wig},${sy - sq + wig * 0.4}) translate(-300,-520)`}>
          <path d="M300 0 C360 0 400 80 450 200 C520 330 600 420 600 470 C600 510 560 520 300 520 C40 520 0 510 0 470 C0 420 80 330 150 200 C200 80 240 0 300 0 Z" fill="url(#pf)" stroke="#9a3a08" strokeWidth="8" />
          <path d="M300 30 C250 150 200 330 150 480" stroke="#b8470b" strokeWidth="5" fill="none" opacity=".6" />
          <ellipse cx="190" cy="250" rx="60" ry="100" fill="#fff" opacity=".18" transform="rotate(18 190 250)" />
        </g>
        {ITEMS.map((it, i) => {
          const at = LS[it.line]; if (f < at - 1) return null;
          const dy = drop(f - at, 900), shift = 520 * (1 - sy);
          const baseY = 1250 + it.y + shift;
          const nextAt = i < ITEMS.length - 1 ? LS[ITEMS[i + 1].line] : LS[7]; const lab = f >= nextAt ? 0 : prog(f, at + 18, at + 28);
          return (
            <g key={i} transform={`translate(${it.x},${baseY - dy}) rotate(${Math.sin((f - at) * 0.6) * 4 * Math.exp(-(f - at) / 20)})`}>
              {it.kind === 'cat' && <text x="0" y="0" fontSize="130" textAnchor="middle">🐈</text>}
              {it.kind === 'dog' && <text x="0" y="0" fontSize="190" textAnchor="middle">🐕</text>}
              {it.kind === 'kid' && <Stick s={1.0} arms={0.4} />}
              {it.kind === 'adult' && <Stick s={1.5} mood={f >= LS[7] ? 'smile' : 'smile'} arms={0.6} />}
              {lab > 0 && <g opacity={lab} transform={`translate(0,${it.kind === 'adult' ? -300 : it.kind === 'kid' ? -230 : -150})`}><rect x="-110" y="-26" width="220" height="48" rx="24" fill={ESP} /><text y="8" fontSize="26" fontWeight="900" fill="#fff" textAnchor="middle" fontFamily="Inter,sans-serif">{it.label}</text></g>}
            </g>
          );
        })}
        {f >= LS[7] && f < LS[8] && <g>{Array.from({length: 26}).map((_, q) => { const t = (f - LS[7]) / 30, a = rnd(q) * Math.PI * 2, r = 120 + 520 * t * (0.5 + rnd(q + 3)); return <rect key={q} x={540 + Math.cos(a) * r} y={900 + Math.sin(a) * r * 0.8 + 200 * t * t} width="14" height="22" fill={['#ffd66b', '#F26B1D', '#1fa85a', '#fff', '#C49A3C'][q % 5]} opacity={1 - t * 0.7} transform={`rotate(${q * 40 + t * 300} ${540 + Math.cos(a) * r} ${900 + Math.sin(a) * r * 0.8})`} />; })}</g>}
      </g></g></svg>
      {f < LS[8] - 3 && <Cap f={f} />}
      {/* ---- REVEAL (corte) ---- */}
      {revealK > 0 && (
        <AbsoluteFill style={{clipPath: `circle(${lerp(0, 1500, revealK)}px at 540px 1100px)`, background: `radial-gradient(circle at 50% 30%,#fff7ea 0%,${CREAM} 60%,#e9d9bd 100%)`}}>
          <Abs style={{left: 0, top: 110, width: 1080, textAlign: 'center', opacity: prog(f, LS[8], LS[8] + 12)}}><Img src={staticFile('surgilar.png')} style={{width: 560, height: 'auto'}} /></Abs>
          <Abs style={{left: 0, top: 290, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 120, letterSpacing: '-0.04em', color: ESP, transform: `scale(${spring({frame: f - LS[8], fps: 30, config: {damping: 9, stiffness: 160}})})`}}>PUFF COMFY</Abs>
          <Abs style={{left: 90, top: 470, width: 900, height: 1180, borderRadius: 48, overflow: 'hidden', boxShadow: '0 40px 100px rgba(43,36,32,.45)', border: `8px solid ${GOLD}`, transform: `scale(${lerp(0.92, 1, E.out(prog(f, LS[8], LS[8] + 14)))}) rotate(${Math.sin(f * 0.03) * 0.6}deg)`}}>
            <Sequence from={LS[8]} durationInFrames={LS[9] - LS[8]}><OffthreadVideo src={staticFile('clipA.mp4')} muted startFrom={0} style={{width: 900, height: 1180, objectFit: 'cover', filter: 'contrast(1.08) saturate(1.12)'}} /></Sequence>
            <Sequence from={LS[9]} durationInFrames={LS[10] - LS[9]}><OffthreadVideo src={staticFile('clipB.mp4')} muted startFrom={15} style={{width: 900, height: 1180, objectFit: 'cover', objectPosition: '30% 50%', filter: 'contrast(1.08) saturate(1.12)'}} /></Sequence>
            <Sequence from={LS[10]}><OffthreadVideo src={staticFile('clipA.mp4')} muted startFrom={120} style={{width: 900, height: 1180, objectFit: 'cover', filter: 'contrast(1.08) saturate(1.12)'}} /></Sequence>
          </Abs>
          {f >= LS[9] && f < LS[10] && ['400 LITROS', 'COURO · CORANO', 'ZÍPER DISCRETO'].map((t, i) => <Abs key={t} style={{left: 540 - 300, top: 1380 + i * 0, width: 600}}>{null}</Abs>)}
          {f >= LS[9] && f < LS[10] && <Abs style={{left: 0, top: 1690, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: ESP, opacity: prog(f, LS[9], LS[9] + 10)}}>400 L · corano resistente · zíper discreto</Abs>}
          {f >= LS[10] && <Abs style={{left: 540 - 330, top: 1690, width: 660, height: 100, borderRadius: 50, background: GOLD, color: ESP, fontFamily: FONT, fontWeight: 900, fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${spring({frame: f - LS[10], fps: 30, config: {damping: 9, stiffness: 170}})})`}}>Chame no direct</Abs>}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - prog(f, 0, 5), prog(f, VKG_TOTAL - 12, VKG_TOTAL)), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
