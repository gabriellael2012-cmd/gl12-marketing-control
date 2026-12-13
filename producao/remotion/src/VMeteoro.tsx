import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, FONT, lerp, prog, rnd} from './lib';
import D from './meteoro.json';

const lines = D.lines as {start: number; dur: number; words: {w: string; s: number; e: number}[]}[];
const LS = lines.map((l) => Math.round(l.start * 30));
export const VMT_TOTAL = Math.round(D.total * 30);
const CREAM = '#F6F1E9', ESP = '#2B2420', GOLD = '#C49A3C';
const lin = (t: number) => t;
const Rock: React.FC<{s: number; rot: number}> = ({s, rot}) => (
  <g transform={`scale(${s}) rotate(${rot})`}><path d="M-60 -20 L-30 -62 L20 -66 L62 -30 L58 24 L20 60 L-34 54 L-66 20 Z" fill="#6b5240" stroke="#2a1c12" strokeWidth="7" /><circle cx="-14" cy="-12" r="12" fill="#4a3628" /><circle cx="22" cy="20" r="9" fill="#4a3628" /><circle cx="26" cy="-30" r="7" fill="#8a6c52" /></g>
);
const Flame: React.FC<{len: number; f: number; w?: number}> = ({len, f, w = 60}) => (
  <g>{[0, 1, 2].map((i) => <path key={i} d={`M${-w * (1 - i * 0.28)} 0 Q${-len * 0.6} ${Math.sin(f * 0.7 + i) * w * 0.5} ${-len * (1 - i * 0.2)} ${Math.sin(f * 0.5 + i * 2) * 14} Q${-len * 0.6} ${-Math.sin(f * 0.6 + i) * w * 0.5} ${-w * (1 - i * 0.28)} 0 Z`} fill={['#ff5a1a', '#ffa21a', '#fff1a0'][i]} opacity={0.85} />)}</g>
);
const Cap: React.FC<{f: number; top: number; end?: number}> = ({f, top, end = 99999}) => {
  let li = -1; lines.forEach((l, i) => { if (f >= LS[i] - 2) li = i; }); if (li < 0 || f > end) return null;
  const L = lines[li], t = f / 30 - L.start, n = L.words.length, half = Math.ceil(n / 2), rows = n > 4 ? [L.words.slice(0, half), L.words.slice(half)] : [L.words];
  return <Abs style={{left: 40, top, width: 1000, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 1.12, letterSpacing: '-0.03em', zIndex: 60}}>{rows.map((r, ri) => <div key={ri}>{r.map((w, k) => { const on = t >= w.s - 0.02 && t < w.e + 0.1, past = t >= w.e + 0.1; return <span key={k} style={{color: on ? '#ffd66b' : '#fff', opacity: past || on ? 1 : 0.5, WebkitTextStroke: '10px #0b0b12', paintOrder: 'stroke fill', margin: '0 10px', display: 'inline-block', transform: on ? 'scale(1.1) rotate(-1.5deg)' : 'none'}}>{w.w.replace(/[.,?!…]/g, '')}</span>; })}</div>)}</Abs>;
};
export const VMeteoro: React.FC = () => {
  const f = useCurrentFrame();
  const phase = f < LS[5] ? 0 : f < LS[6] ? 1 : f < LS[7] ? 2 : 3;
  const sp = (a: number, d = 9, st = 170) => spring({frame: f - a, fps: 30, config: {damping: d, stiffness: st}});
  // ---------- ESPAÇO ----------
  const space = () => {
    const tm = prog(f, LS[0] + 6, LS[4] + 20, lin), zoom = lerp(1, 2.6, E.io(prog(f, LS[4], LS[5])));
    const mx = lerp(930, 560, tm), my = lerp(150, 1230, tm), ms = lerp(0.35, 1.5, tm);
    const burning = f >= LS[2], frag = f >= LS[3];
    const kmh = Math.round(lerp(0, 41200, E.out(prog(f, LS[1], LS[1] + 40))));
    return (
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 70%,#0b1a4a 0%,#04060f 75%)'}}>
        {Array.from({length: 70}).map((_, k) => <Abs key={k} style={{left: rnd(k) * 1080, top: rnd(k + 50) * 1500, width: 3 + rnd(k + 9) * 5, height: 3 + rnd(k + 9) * 5, borderRadius: '50%', background: '#fff', opacity: 0.3 + 0.5 * Math.abs(Math.sin(f * 0.05 + k))}} />)}
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <g transform={`translate(540 1500) scale(${zoom}) translate(-540 -1500)`}>
            <circle cx="540" cy="2350" r="1000" fill="#2a8ad6" /><circle cx="540" cy="2350" r="1000" fill="none" stroke="#7fd0ff" strokeWidth="26" opacity=".55" />
            <path d="M-200 1530 Q200 1480 520 1560 T1250 1520 L1250 2000 L-200 2000Z" fill="#2f9e5b" opacity=".9" /><path d="M300 1620 Q420 1580 560 1640 T800 1650 L800 1800 L300 1800Z" fill="#3ec878" opacity=".9" />
            <circle cx="540" cy="2350" r="1060" fill="none" stroke={burning ? '#ff8a3a' : '#7fd0ff'} strokeWidth="60" opacity={burning ? 0.25 + 0.15 * Math.sin(f * 0.5) : 0.18} />
            {f < LS[4] + 20 && <g transform={`translate(${mx},${my}) rotate(${-62})`}>
              {burning && <Flame len={lerp(60, 520, prog(f, LS[2], LS[2] + 30))} f={f} w={46 * ms} />}
              <Rock s={ms * (frag ? lerp(1, 0.55, prog(f, LS[3], LS[3] + 30)) : 1)} rot={f * 3} />
            </g>}
            {frag && Array.from({length: 14}).map((_, k) => { const tt = (f - LS[3]) / 30, a = -62 * Math.PI / 180 + (rnd(k) - 0.5) * 1.6, r = tt * (120 + rnd(k + 4) * 260); return <circle key={k} cx={mx + Math.cos(a + Math.PI) * -r * 0.4 + (rnd(k + 8) - 0.5) * 160 * tt} cy={my + Math.sin(a) * r * -0.3 + 120 * tt * tt * 3} r={16 * (1 - Math.min(1, tt / 1.5)) + 3} fill={['#ff7a2a', '#ffd04a', '#ffeaa0'][k % 3]} opacity={Math.max(0, 1 - tt / 1.4)} />; })}
          </g>
        </svg>
        {f >= LS[1] && f < LS[4] && <Abs style={{left: 60, top: 120, width: 520, height: 150, borderRadius: 30, background: 'rgba(255,255,255,.1)', border: '3px solid #7fd0ff', transform: `scale(${sp(LS[1])})`}}><div style={{position: 'absolute', left: 24, top: 14, fontFamily: FONT, fontWeight: 900, fontSize: 84, color: '#fff', letterSpacing: '-0.04em'}}>{kmh.toLocaleString('pt-BR')}</div><div style={{position: 'absolute', left: 26, top: 104, fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#7fd0ff'}}>km/h</div></Abs>}
        {burning && f < LS[4] && <Abs style={{left: 580, top: 170, fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#ff8a3a', transform: `scale(${sp(LS[2])}) rotate(-4deg)`}}>ATRITO!</Abs>}
        {frag && f < LS[4] && <Abs style={{left: 60, top: 330, fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#ffd66b', opacity: prog(f, LS[3] + 20, LS[3] + 34), transform: 'rotate(-3deg)'}}>VIRA CINZA ✨</Abs>}
        {f >= LS[4] && <Abs style={{left: 0, top: 360, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 230, color: '#ffd66b', opacity: 0.9, transform: `scale(${1 + 0.06 * Math.sin(f * 0.4)})`}}>???</Abs>}
      </AbsoluteFill>
    );
  };
  // ---------- MAPA ----------
  const map = () => (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#1d6a46,#0f3d2a)'}}>
      {Array.from({length: 14}).map((_, k) => <Abs key={k} style={{left: 0, top: 120 + k * 120, width: 1080, height: 3, background: 'rgba(255,255,255,.10)'}} />)}
      {Array.from({length: 10}).map((_, k) => <Abs key={'v' + k} style={{left: 60 + k * 110, top: 0, width: 3, height: 1800, background: 'rgba(255,255,255,.10)'}} />)}
      <Abs style={{left: 0, top: 200, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 90, color: '#bfffd9', letterSpacing: '0.06em', opacity: prog(f, LS[5], LS[5] + 10)}}>PARANÁ</Abs>
      <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d="M120 520 L420 430 L720 470 L960 600 L900 900 L680 1100 L380 1080 L160 880 Z" fill="#3ec878" stroke="#bfffd9" strokeWidth="8" opacity=".9" />
        <ellipse cx="620" cy={960 + 10} rx={70 * prog(f, LS[5] + 14, LS[5] + 24)} ry={22 * prog(f, LS[5] + 14, LS[5] + 24)} fill="rgba(0,0,0,.35)" />
      </svg>
      <Abs style={{left: 540 + 20, top: 630 + 260 * (1 - E.out(prog(f, LS[5] + 2, LS[5] + 18))) * -2 + (f < LS[5] + 18 ? -700 * (1 - E.out(prog(f, LS[5] + 2, LS[5] + 18))) : 0), fontSize: 220, transform: `scale(${1 + 0.15 * Math.max(0, 1 - (f - LS[5] - 18) / 8)})`}}>📍</Abs>
      {f >= LS[5] + 16 && <Abs style={{left: 0, top: 1130, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 120, color: '#fff', letterSpacing: '-0.03em', transform: `scale(${sp(LS[5] + 16)})`}}>ARAUCÁRIA</Abs>}
    </AbsoluteFill>
  );
  // ---------- LOJA / IMPACTO ----------
  const impact = LS[6] + 17;
  const store = () => {
    const ti = prog(f, LS[6] + 2, impact, (t) => t * t), after = f - impact, shake = after >= 0 && after < 14 ? (1 - after / 14) * 22 : 0;
    const rx = lerp(1100, 540, ti), ry = lerp(-100, 800, ti);
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#7fc4ff 0%,#dff1ff 70%)', transform: `translate(${Math.sin(f * 7) * shake}px,${Math.cos(f * 6) * shake}px)`}}>
        <Abs style={{left: 790, top: 160, width: 150, height: 150, borderRadius: 75, background: '#ffe27a'}} />
        <Abs style={{left: 0, top: 1280, width: 1080, height: 640, background: '#6b6f7a'}} /><Abs style={{left: 0, top: 1280, width: 1080, height: 16, background: '#4a4d56'}} />
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <rect x="150" y="780" width="780" height="500" fill="#e9dcc4" stroke="#7a6a50" strokeWidth="8" />
          {Array.from({length: 10}).map((_, i) => <rect key={i} x={150 + i * 78} y="720" width="78" height="80" fill={i % 2 ? '#fff' : '#C49A3C'} />)}
          <rect x="220" y="860" width="260" height="320" fill="#a9d3ec" stroke="#7a6a50" strokeWidth="6" /><rect x="560" y="880" width="170" height="400" fill="#6b4a32" stroke="#4a3220" strokeWidth="6" />
          <rect x="480" y="1010" width="40" height="110" fill="#8a5f40" /><ellipse cx="300" cy="1140" rx="70" ry="38" fill="#F26B1D" />
        </svg>
        <Abs style={{left: 250, top: 510, width: 580, height: 190, borderRadius: 22, background: CREAM, border: `8px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${after >= 0 ? Math.sin(after * 0.8) * 5 * Math.exp(-after / 10) : 0}deg)`}}><Img src={staticFile('surgilar.png')} style={{width: 470, height: 'auto'}} /></Abs>
        {f >= LS[6] && f < impact + 2 && <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><g transform={`translate(${rx},${ry}) rotate(-52)`}><Flame len={320} f={f} w={46} /><Rock s={0.9} rot={f * 4} /></g></svg>}
        {after >= 0 && after < 24 && <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><circle cx="540" cy="800" r={after * 40} fill="none" stroke="#fff" strokeWidth="24" opacity={1 - after / 24} />{Array.from({length: 14}).map((_, k) => <circle key={k} cx={540 + Math.cos(k) * after * 38} cy={800 + Math.sin(k * 1.7) * after * 30 - after * 4} r={20 - after * 0.5} fill={['#888', '#aaa', '#ff8a3a'][k % 3]} opacity={1 - after / 24} />)}</svg>}
        {after >= 0 && after < 6 && <AbsoluteFill style={{background: '#fff', opacity: 0.85 * (1 - after / 6)}} />}
        {after >= 14 && <Abs style={{left: 0, top: 1000, width: 1080, textAlign: 'center', fontSize: 130}}>💥</Abs>}
      </AbsoluteFill>
    );
  };
  // ---------- REVEAL ----------
  const revealK = prog(f, LS[7] - 12, LS[7] + 2, E.io);
  const reveal = (
    <AbsoluteFill style={{clipPath: `circle(${lerp(0, 1500, revealK)}px at 540px 960px)`, background: `radial-gradient(circle at 50% 30%,#fff7ea 0%,${CREAM} 60%,#e9d9bd 100%)`}}>
      <Abs style={{left: 0, top: 100, width: 1080, textAlign: 'center'}}><Img src={staticFile('surgilar.png')} style={{width: 540, height: 'auto'}} /></Abs>
      <Abs style={{left: 0, top: 270, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 118, letterSpacing: '-0.04em', color: ESP, transform: `scale(${sp(LS[7])})`}}>PUFF COMFY</Abs>
      <Abs style={{left: 90, top: 450, width: 900, height: 1150, borderRadius: 48, overflow: 'hidden', boxShadow: '0 40px 100px rgba(43,36,32,.45)', border: `8px solid ${GOLD}`}}>
        <Sequence from={LS[7]} durationInFrames={LS[8] - LS[7]}><OffthreadVideo src={staticFile('clipB.mp4')} muted startFrom={20} style={{width: 900, height: 1150, objectFit: 'cover', objectPosition: '30% 50%', filter: 'contrast(1.08) saturate(1.12)'}} /></Sequence>
        <Sequence from={LS[8]} durationInFrames={LS[9] - LS[8]}><OffthreadVideo src={staticFile('clipA.mp4')} muted startFrom={0} style={{width: 900, height: 1150, objectFit: 'cover', filter: 'contrast(1.08) saturate(1.12)'}} /></Sequence>
        <Sequence from={LS[9]}><OffthreadVideo src={staticFile('clipB.mp4')} muted startFrom={190} style={{width: 900, height: 1150, objectFit: 'cover', objectPosition: '60% 50%', filter: 'contrast(1.08) saturate(1.12)'}} /></Sequence>
      </Abs>
      {f >= LS[7] && f < LS[8] && <Abs style={{left: 0, top: 1640, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 56, color: ESP, opacity: prog(f, LS[7] + 6, LS[7] + 16)}}>amorteceu a queda 🛋️</Abs>}
      {f >= LS[8] && f < LS[9] && <Abs style={{left: 0, top: 1640, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: ESP}}>aguenta até 160 kg · meteoro: não testamos</Abs>}
      {f >= LS[9] && <Abs style={{left: 540 - 330, top: 1640, width: 660, height: 100, borderRadius: 50, background: GOLD, color: ESP, fontFamily: FONT, fontWeight: 900, fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sp(LS[9])})`}}>Chame no direct</Abs>}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {phase === 0 && space()}{phase === 1 && map()}{phase === 2 && store()}{phase === 3 && store()}
      {revealK > 0 && reveal}
      {f < LS[7] - 4 && <Cap f={f} top={phase === 0 ? 1450 : 1480} />}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - prog(f, 0, 5), prog(f, VMT_TOTAL - 12, VMT_TOTAL)), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
