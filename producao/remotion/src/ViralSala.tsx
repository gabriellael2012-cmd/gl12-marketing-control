import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, FONT, lerp, prog, rnd} from './lib';
import D from './sala.json';

const lines = D.lines as {start: number; dur: number; words: {w: string; s: number; e: number}[]}[];
const LS = lines.map((l) => Math.round(l.start * 30));
export const VSA_TOTAL = Math.round(D.total * 30);
const CREAM = '#F6F1E9', ESP = '#2B2420', GOLD = '#C49A3C';
const Stand: React.FC<{x: number; y: number; s: number; col: string; w: number}> = ({x, y, s, col, w}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={col} strokeWidth={9} strokeLinecap="round" fill="none">
    <line x1="0" y1="-120" x2="0" y2="-50" /><line x1="0" y1="-105" x2={-34} y2={-70 + Math.sin(w) * 6} /><line x1="0" y1="-105" x2={34} y2={-70 - Math.sin(w) * 6} /><line x1="0" y1="-50" x2="-24" y2="0" /><line x1="0" y1="-50" x2="24" y2="0" /><circle cx="0" cy="-152" r="30" fill="#2a2018" />
    <path d="M-12 -140 Q0 -150 12 -140" strokeWidth={5} /><circle cx="-10" cy="-158" r="3" fill={col} stroke="none" /><circle cx="10" cy="-158" r="3" fill={col} stroke="none" />
  </g>
);
const Sit: React.FC<{x: number; y: number; s: number; col: string}> = ({x, y, s, col}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={col} strokeWidth={9} strokeLinecap="round" fill="none">
    <line x1="0" y1="-120" x2="0" y2="-55" /><line x1="0" y1="-105" x2="34" y2="-72" /><line x1="0" y1="-55" x2="42" y2="-55" /><line x1="42" y1="-55" x2="42" y2="-5" /><circle cx="0" cy="-152" r="30" fill="#2a2018" />
    <path d="M-10 -140 Q2 -128 14 -142" strokeWidth={5} />
  </g>
);
const Sofa: React.FC<{x: number; y: number}> = ({x, y}) => <g transform={`translate(${x},${y})`}><rect x="-150" y="-110" width="300" height="70" rx="22" fill="#6b4a32" /><rect x="-170" y="-80" width="340" height="80" rx="24" fill="#8a5f40" stroke="#4a3220" strokeWidth="5" /><rect x="-160" y="-30" width="30" height="40" fill="#4a3220" /><rect x="130" y="-30" width="30" height="40" fill="#4a3220" /></g>;
const PuffS: React.FC<{x: number; y: number; w: number; c: string}> = ({x, y, w, c}) => <g transform={`translate(${x},${y}) scale(${w / 600})`}><path d="M300 -520 C360 -520 400 -440 450 -320 C520 -190 600 -100 600 -50 C600 -10 560 0 300 0 C40 0 0 -10 0 -50 C0 -100 80 -190 150 -320 C200 -440 240 -520 300 -520 Z" transform="translate(-300 0)" fill={c} stroke="rgba(0,0,0,.35)" strokeWidth="10" /></g>;
const ERAS = [{g: 4, t: '4 CONVIDADOS', at: 2}, {g: 8, t: '8 CONVIDADOS', at: 3}, {g: 12, t: '12 CONVIDADOS', at: 4}];
const PCOL = ['#F26B1D', '#C8102E', '#6A3DE8', '#0AA8B8', '#B07A45'];
export const ViralSala: React.FC = () => {
  const f = useCurrentFrame();
  let ei = -1; ERAS.forEach((e, i) => { if (f >= LS[e.at]) ei = i; });
  const g = ei < 0 ? 0 : ERAS[ei].g, eraStart = ei < 0 ? 0 : LS[ERAS[ei].at];
  const revealAt = LS[7], revealK = prog(f, revealAt - 14, revealAt + 2, E.io);
  const li = (() => { let x = -1; lines.forEach((l, i) => { if (f >= LS[i] - 2) x = i; }); return x; })();
  const seatX = [-90, 0, 90];
  const lane = (cy: number, withPuffs: boolean) => {
    const guests = Array.from({length: g}).map((_, i) => {
      const at = eraStart + i * 3, k = prog(f, at, at + 14), prevG = ei > 0 ? ERAS[ei - 1].g : 0;
      const arrived = i < prevG ? 1 : k;
      return {i, arrived};
    });
    return (
      <g key={cy}>
        <Sofa x={700} y={cy} />
        {withPuffs && Array.from({length: Math.max(0, g - 3)}).map((_, i) => <PuffS key={i} x={330 + (i % 6) * 70 + Math.floor(i / 6) * 30} y={cy + (Math.floor(i / 6)) * 8} w={92} c={PCOL[i % 5]} />)}
        {guests.map(({i, arrived}) => {
          if (arrived <= 0) return null;
          const sitSofa = i < 3, sitPuff = withPuffs && i >= 3;
          if (sitSofa) return <Sit key={i} x={700 + seatX[i]} y={cy - 70 - (1 - arrived) * 200} s={0.75} col="#fff" />;
          if (sitPuff) { const pi = i - 3; return <Sit key={i} x={330 + (pi % 6) * 70 + Math.floor(pi / 6) * 30 - 6} y={cy - 40 + Math.floor(pi / 6) * 8 - (1 - arrived) * 200} s={0.55} col="#ffd66b" />; }
          const si = i - 3; return <Stand key={i} x={110 + (si % 7) * 62} y={cy - (1 - arrived) * 200 - Math.floor(si / 7) * 4} s={0.62} col="#cfd3e6" w={f * 0.1 + i} />;
        })}
        {!withPuffs && g > 4 && <text x="380" y={cy - 190} fontSize="64">😬</text>}
        {withPuffs && g > 4 && <text x="380" y={cy - 190} fontSize="64">😄</text>}
      </g>
    );
  };
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 25%,#3a2a20 0%,#14100d 75%)'}}>
      {f < revealAt + 4 && <>
        <Abs style={{left: 0, top: 70, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 50, color: GOLD, letterSpacing: '0.04em'}}>MESMA SALA. DOIS CAMINHOS.</Abs>
        <Abs style={{left: 0, top: 150, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: ei < 0 ? 120 : 130, color: '#fff', letterSpacing: '-0.04em', lineHeight: 1, transform: `scale(${1 + 0.2 * Math.max(0, 1 - (f - eraStart) / 10)})`}}>{ei < 0 ? 'A FESTA' : ERAS[ei].t}</Abs>
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <rect x="30" y="400" width="1020" height="440" rx="30" fill="rgba(255,255,255,.05)" stroke="#5a4635" strokeWidth="3" />
          <rect x="30" y="960" width="1020" height="440" rx="30" fill="rgba(242,107,29,.10)" stroke="#F26B1D" strokeWidth="3" />
          <text x="60" y="450" fontSize="40" fontWeight="900" fill="#a89888" fontFamily="Inter,sans-serif">SÓ O SOFÁ</text>
          <text x="60" y="1010" fontSize="40" fontWeight="900" fill="#F26B1D" fontFamily="Inter,sans-serif">SOFÁ + PUFFS</text>
          <line x1="60" y1="810" x2="1020" y2="810" stroke="#5a4635" strokeWidth="4" /><line x1="60" y1="1370" x2="1020" y2="1370" stroke="#8a4a1a" strokeWidth="4" />
          {f >= LS[0] && lane(810, false)}
          {f >= LS[0] && lane(1370, true)}
        </svg>
        {li >= 0 && (() => { const L = lines[li], t = f / 30 - L.start; const n = L.words.length, half = Math.ceil(n / 2), rows = n > 4 ? [L.words.slice(0, half), L.words.slice(half)] : [L.words]; return f < revealAt - 3 ? <Abs style={{left: 40, top: 1440, width: 1000, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.12, letterSpacing: '-0.03em', zIndex: 50}}>{rows.map((r, ri) => <div key={ri}>{r.map((w, k) => { const on = t >= w.s - 0.02 && t < w.e + 0.1, past = t >= w.e + 0.1; return <span key={k} style={{color: on ? '#ffd66b' : '#fff', opacity: past || on ? 1 : 0.5, WebkitTextStroke: '9px #0b0b12', paintOrder: 'stroke fill', margin: '0 10px', display: 'inline-block', transform: on ? 'scale(1.1) rotate(-1.5deg)' : 'none'}}>{w.w.replace(/[.,?!]/g, '')}</span>; })}</div>)}</Abs> : null; })()}
      </>}
      {revealK > 0 && (
        <AbsoluteFill style={{clipPath: `circle(${lerp(0, 1500, revealK)}px at 540px 1100px)`, background: `radial-gradient(circle at 50% 30%,#fff7ea 0%,${CREAM} 60%,#e9d9bd 100%)`}}>
          <Abs style={{left: 0, top: 110, width: 1080, textAlign: 'center'}}><Img src={staticFile('surgilar.png')} style={{width: 560, height: 'auto'}} /></Abs>
          <Abs style={{left: 0, top: 290, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 120, letterSpacing: '-0.04em', color: ESP, transform: `scale(${spring({frame: f - revealAt, fps: 30, config: {damping: 9, stiffness: 160}})})`}}>PUFF COMFY</Abs>
          <Abs style={{left: 90, top: 470, width: 900, height: 1180, borderRadius: 48, overflow: 'hidden', boxShadow: '0 40px 100px rgba(43,36,32,.45)', border: `8px solid ${GOLD}`}}>
            <Sequence from={LS[7]} durationInFrames={LS[8] - LS[7]}><OffthreadVideo src={staticFile('clipB.mp4')} muted startFrom={45} style={{width: 900, height: 1180, objectFit: 'cover', objectPosition: '30% 50%', filter: 'contrast(1.08) saturate(1.12)'}} /></Sequence>
            <Sequence from={LS[8]} durationInFrames={LS[9] - LS[8]}><OffthreadVideo src={staticFile('clipA.mp4')} muted startFrom={0} style={{width: 900, height: 1180, objectFit: 'cover', filter: 'contrast(1.08) saturate(1.12)'}} /></Sequence>
            <Sequence from={LS[9]}><OffthreadVideo src={staticFile('clipB.mp4')} muted startFrom={200} style={{width: 900, height: 1180, objectFit: 'cover', objectPosition: '60% 50%', filter: 'contrast(1.08) saturate(1.12)'}} /></Sequence>
          </Abs>
          {f >= LS[8] && f < LS[9] && <Abs style={{left: 0, top: 1690, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: ESP}}>400 L · aguenta até 160 kg</Abs>}
          {f >= LS[9] && <Abs style={{left: 540 - 330, top: 1690, width: 660, height: 100, borderRadius: 50, background: GOLD, color: ESP, fontFamily: FONT, fontWeight: 900, fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${spring({frame: f - LS[9], fps: 30, config: {damping: 9, stiffness: 170}})})`}}>Chame no direct</Abs>}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - prog(f, 0, 5), prog(f, VSA_TOTAL - 12, VSA_TOTAL)), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
