import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {Abs, E, FONT, lerp, prog, rnd} from './lib';
import D from './bala.json';

const lines = D.lines as {start: number; dur: number; words: {w: string; s: number; e: number}[]}[];
const LS = lines.map((l) => Math.round(l.start * 30));
export const VBL_TOTAL = Math.round(D.total * 30);
const BLUE = '#2F6BFF', DK = '#0b1020';
const Bullet: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}><path d="M-70 -22 L20 -22 Q70 -22 84 0 Q70 22 20 22 L-70 22 Z" fill="#d9a441" stroke="#5a3d10" strokeWidth="6" /><rect x="-76" y="-24" width="18" height="48" fill="#8a6a2a" stroke="#5a3d10" strokeWidth="6" /><path d="M20 -22 Q70 -22 84 0 Q70 22 20 22 Z" fill="#b8742a" stroke="#5a3d10" strokeWidth="6" /></g>
);
const Armor: React.FC<{dent: number; shake: number}> = ({dent, shake}) => (
  <g transform={`translate(${Math.sin(shake * 2) * shake * 6},0)`}>
    <rect x="-14" y="260" width="28" height="200" fill="#6b4a32" /><rect x="-110" y="450" width="220" height="26" rx="10" fill="#6b4a32" />
    <path d="M-120 -40 L-60 -80 L60 -80 L120 -40 L130 120 L90 260 L-90 260 L-130 120 Z" fill="#aab4c4" stroke="#394152" strokeWidth="10" />
    <path d="M-60 -80 L-50 -160 Q0 -230 50 -160 L60 -80 Z" fill="#c4cddb" stroke="#394152" strokeWidth="10" /><rect x="-40" y="-150" width="80" height="14" fill="#1a1f2b" />
    <path d="M0 -80 L0 260" stroke="#394152" strokeWidth="6" />
    <ellipse cx="40" cy="60" rx={40 * dent} ry={52 * dent} fill="#7d8799" stroke="#394152" strokeWidth="6" opacity={dent > 0 ? 1 : 0} />
  </g>
);
const Cap: React.FC<{f: number; top: number}> = ({f, top}) => {
  let li = -1; lines.forEach((l, i) => { if (f >= LS[i] - 2) li = i; }); if (li < 0) return null;
  const L = lines[li], t = f / 30 - L.start, n = L.words.length, half = Math.ceil(n / 2), rows = n > 4 ? [L.words.slice(0, half), L.words.slice(half)] : [L.words];
  return <Abs style={{left: 40, top, width: 1000, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 1.12, letterSpacing: '-0.03em', zIndex: 60}}>{rows.map((r, ri) => <div key={ri}>{r.map((w, k) => { const on = t >= w.s - 0.02 && t < w.e + 0.1, past = t >= w.e + 0.1; return <span key={k} style={{color: on ? '#ffd66b' : '#fff', opacity: past || on ? 1 : 0.5, WebkitTextStroke: '10px #0b0b12', paintOrder: 'stroke fill', margin: '0 12px', display: 'inline-block', transform: on ? 'scale(1.1) rotate(-1.5deg)' : 'none'}}>{w.w.replace(/[.,?!…]/g, '')}</span>; })}</div>)}</Abs>;
};
const Building: React.FC<{x: number; w: number; h: number; c: string; k: number}> = ({x, w, h, c, k}) => (
  <g><rect x={x} y={1400 - h} width={w} height={h} fill={c} />{Array.from({length: Math.floor(h / 70)}).map((_, r) => Array.from({length: Math.floor(w / 60)}).map((__, q) => <rect key={r + '-' + q} x={x + 14 + q * 60} y={1400 - h + 20 + r * 70} width="30" height="38" fill={rnd(k + r * 7 + q) > 0.4 ? '#ffe9a0' : '#3a4a6a'} />))}</g>
);
export const VBala: React.FC = () => {
  const f = useCurrentFrame();
  const sp = (a: number, d = 9, st = 170) => spring({frame: f - a, fps: 30, config: {damping: d, stiffness: st}});
  const hit = LS[2] + 8;
  const phase = f < LS[3] ? 0 : f < LS[5] ? 1 : f < LS[6] - 4 ? 2 : f < LS[7] + 52 ? 3 : f < LS[8] - 6 ? 4 : 5;
  const kmh = Math.round(lerp(0, 1240, E.out(prog(f, LS[0] + 4, LS[0] + 40))));
  // fase 0: bala + armadura
  const s0 = () => {
    const bx = f < hit ? lerp(-200, 560, prog(f, LS[0] + 6, hit, E.out) * 0 + prog(f, LS[0] + 6, hit, (t) => t * t * 0.6 + t * 0.4)) : lerp(560, 300, prog(f, hit, hit + 14, E.out)), by = f < hit ? 760 : lerp(760, 560, prog(f, hit, hit + 14, E.out));
    const dent = f >= hit ? Math.min(1, (f - hit) / 5) : 0, sh = f >= hit && f < hit + 16 ? 16 - (f - hit) : 0;
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#d9c6a4,#a58d68)'}}>
        <Abs style={{left: 0, top: 1300, width: 1080, height: 620, background: '#6e5a40'}} />
        {Array.from({length: 5}).map((_, k) => <Abs key={k} style={{left: 60 + k * 220, top: 300, width: 80, height: 700, background: 'rgba(0,0,0,.08)'}} />)}
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <g transform="translate(720 760)"><Armor dent={dent} shake={sh} /></g>
          {f >= LS[0] + 6 && f < hit && Array.from({length: 6}).map((_, k) => <rect key={k} x={bx - 140 - k * 70} y={760 - 4 + (k % 3) * 10 - 10} width={90} height={5} fill="#fff" opacity={0.7 - k * 0.1} />)}
          <g transform={`translate(${bx},${by}) rotate(${f >= hit ? -30 + (f - hit) * 6 : 0})`}><Bullet s={0.9} /></g>
          {f >= hit && f < hit + 14 && <g><circle cx="680" cy="760" r={(f - hit) * 18} fill="none" stroke="#fff" strokeWidth="14" opacity={1 - (f - hit) / 14} />{Array.from({length: 10}).map((_, k) => <circle key={k} cx={680 + Math.cos(k * 0.63) * (f - hit) * 22} cy={760 + Math.sin(k * 0.63) * (f - hit) * 22} r="8" fill="#ffd66b" opacity={1 - (f - hit) / 14} />)}</g>}
        </svg>
        {f >= LS[0] + 4 && f < hit && <Abs style={{left: 60, top: 130, width: 560, height: 160, borderRadius: 30, background: 'rgba(0,0,0,.45)', transform: `scale(${sp(LS[0] + 4)})`}}><div style={{position: 'absolute', left: 26, top: 12, fontFamily: FONT, fontWeight: 900, fontSize: 92, color: '#fff'}}>{kmh.toLocaleString('pt-BR')}</div><div style={{position: 'absolute', left: 28, top: 112, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#ffd66b'}}>km/h</div></Abs>}
        {f >= LS[1] && f < LS[2] && <Abs style={{left: 0, top: 330, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 90, color: '#2b2420', transform: `scale(${sp(LS[1])})`}}>ARMADURA MEDIEVAL 🛡️</Abs>}
        {f >= hit && <Abs style={{left: 0, top: 330, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 130, color: '#e23b2e', transform: `scale(${sp(hit)}) rotate(-4deg)`}}>CLANG!</Abs>}
      </AbsoluteFill>
    );
  };
  // fase 1/2: cidade — bala atravessa
  const city = (from: number, to: number) => {
    const t = prog(f, from, to), cx = (f % 400) * 0;
    const bx = lerp(-120, 1200, E.io(t)), by = 700 + Math.sin(t * Math.PI * 3) * 200 - t * 100;
    const scroll = -t * 500;
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#5aa8ff,#d6ecff)'}}>
        <Abs style={{left: 780, top: 140, width: 140, height: 140, borderRadius: 70, background: '#ffe27a'}} />
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <g transform={`translate(${scroll} 0)`}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <Building key={i} x={i * 240 - 100} w={200} h={300 + rnd(i * 3) * 520} c={['#3d4f78', '#506ba0', '#2d3a5c'][i % 3]} k={i} />)}
            {[1, 3, 5].map((i) => <g key={'t' + i}><rect x={i * 240 + 70} y="1280" width="20" height="120" fill="#6b4a32" /><circle cx={i * 240 + 80} cy="1250" r="70" fill="#3ec878" /></g>)}
          </g>
          <rect x="0" y="1400" width="1080" height="520" fill="#444a58" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={((i * 260 + scroll * 2) % 1400 + 1400) % 1400 - 200} y="1640" width="150" height="14" fill="#f5f5f5" />)}
          <g transform={`translate(${bx},${by}) rotate(${(Math.cos(t * Math.PI * 3)) * 25})`}>{[0, 1, 2, 3].map((k) => <rect key={k} x={-190 - k * 70} y={-3 + k * 4} width="100" height="5" fill="#fff" opacity={0.7 - k * 0.15} />)}<Bullet s={0.8} /></g>
        </svg>
        {f >= LS[3] && f < LS[3] + 30 && <Abs style={{left: 60, top: 130, fontFamily: FONT, fontWeight: 900, fontSize: 100, color: '#fff', WebkitTextStroke: '8px #0b0b12', paintOrder: 'stroke fill', transform: `scale(${sp(LS[3])}) rotate(-4deg)`}}>BOIIING!</Abs>}
        {f >= LS[4] && f < LS[5] && <Abs style={{left: 0, top: 250, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 100, color: '#fff', WebkitTextStroke: '8px #0b0b12', paintOrder: 'stroke fill'}}>{f < LS[4] + 36 ? '🏢 PRÉDIOS' : '🌳 PRAÇAS'}</Abs>}
      </AbsoluteFill>
    );
  };
  // fase 3: loja com site
  const impact = LS[6] + 16, ai = f - impact, shk = ai >= 0 && ai < 12 ? (1 - ai / 12) * 18 : 0;
  const shop = () => {
    const bx = lerp(-100, 540, prog(f, LS[5] + 8, impact, (t) => t * t)), by = lerp(500, 860, prog(f, LS[5] + 8, impact, (t) => t * t));
    const screenOn = f >= LS[7] - 2;
    return (
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#9ec9ff,#e8f3ff)', transform: `translate(${Math.sin(f * 7) * shk}px,${Math.cos(f * 6) * shk}px)`}}>
        <Abs style={{left: 0, top: 1300, width: 1080, height: 620, background: '#6b6f7a'}} />
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <rect x="120" y="760" width="840" height="540" fill="#eaf0ff" stroke="#2a3a6a" strokeWidth="8" />
          {Array.from({length: 10}).map((_, i) => <rect key={i} x={120 + i * 84} y="700" width="84" height="80" fill={i % 2 ? '#fff' : BLUE} />)}
          <rect x="180" y="860" width="460" height="340" rx="14" fill={screenOn ? '#0f1630' : '#a9c3e8'} stroke="#2a3a6a" strokeWidth="8" />
          {screenOn && <g><rect x="200" y="880" width="420" height="40" rx="8" fill={BLUE} /><rect x="200" y="940" width="200" height="120" rx="8" fill="#1d2a5a" /><rect x="420" y="940" width="200" height="50" rx="8" fill="#1d2a5a" /><rect x="420" y="1000" width="200" height="60" rx="8" fill={BLUE} /><rect x="200" y="1080" width="420" height="30" rx="6" fill="#1d2a5a" /></g>}
          <rect x="720" y="880" width="180" height="420" fill="#2a3a6a" />
          {f >= LS[5] + 8 && f < impact + 2 && <g transform={`translate(${bx},${by}) rotate(48)`}><Bullet s={0.9} /></g>}
          {ai >= 0 && ai < 20 && <circle cx="540" cy="880" r={ai * 36} fill="none" stroke="#fff" strokeWidth="20" opacity={1 - ai / 20} />}
        </svg>
        <Abs style={{left: 190, top: 520, width: 700, height: 150, borderRadius: 24, background: DK, border: `8px solid ${BLUE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontFamily: FONT, fontWeight: 900, fontSize: 80, color: '#fff', transform: `scale(${f >= LS[7] - 4 ? sp(LS[7] - 4) : 1})`}}><span style={{background: BLUE, borderRadius: 18, padding: '0 22px'}}>GL12</span>STUDIOS</Abs>
        {ai >= 0 && ai < 6 && <AbsoluteFill style={{background: '#fff', opacity: 0.8 * (1 - ai / 6)}} />}
        {f >= LS[6] + 20 && f < LS[7] && <Abs style={{left: 0, top: 1380, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 80, color: '#0b1020'}}>🌐 LOJA QUE FAZ SITES</Abs>}
      </AbsoluteFill>
    );
  };
  // fase 4: motion de site sendo montado
  const motion = () => {
    const m = f - (LS[7] + 56), tl = Math.max(0, m);
    const code = ['<header>', '  <h1>Sua marca</h1>', '</header>', '<section class="hero">', '  <button>Quero um site</button>', '</section>'];
    const nChars = Math.floor(tl * 3);
    let used = 0;
    return (
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%,#14204a,${DK})`}}>
        <Abs style={{left: 70, top: 160, width: 940, height: 640, borderRadius: 30, background: '#0a0f22', border: `4px solid ${BLUE}`, padding: 36, fontFamily: 'monospace', fontSize: 42, color: '#9fc0ff', transform: `scale(${sp(LS[7] + 52)})`}}>
          {code.map((l, i) => { const take = Math.max(0, Math.min(l.length, nChars - used)); used += l.length; return <div key={i} style={{whiteSpace: 'pre', height: 80}}>{l.slice(0, take)}{take > 0 && take < l.length && <span style={{color: '#fff'}}>▌</span>}</div>; })}
        </Abs>
        <Abs style={{left: 120, top: 880, width: 840, height: 640, borderRadius: 40, background: '#fff', overflow: 'hidden', transform: `translateY(${(1 - E.out(prog(m, 30, 56))) * 900}px)`, boxShadow: '0 40px 120px rgba(47,107,255,.5)'}}>
          <div style={{height: 70, background: BLUE, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', padding: '0 30px'}}>SUA MARCA</div>
          <div style={{padding: 40, fontFamily: FONT, fontWeight: 900, fontSize: 70, color: DK, lineHeight: 1.05}}>Seu site<br />no ar.</div>
          <div style={{margin: '0 40px', height: 130, borderRadius: 20, background: '#e8efff'}} />
          <div style={{margin: '30px 40px', width: 380, height: 90, borderRadius: 45, background: BLUE, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.05 * Math.sin(f * 0.4)})`}}>Quero um site</div>
        </Abs>
      </AbsoluteFill>
    );
  };
  // fase 5: CTA
  const cta = () => (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%,#1a2c6e,${DK})`, alignItems: 'center', justifyContent: 'center'}}>
      <Abs style={{left: 0, top: 260, width: 1080, display: 'flex', justifyContent: 'center', transform: `scale(${sp(LS[8] - 6)})`}}><div style={{background: BLUE, borderRadius: 60, padding: '10px 70px', fontFamily: FONT, fontWeight: 900, fontSize: 260, color: '#fff', letterSpacing: '-0.05em'}}>GL12</div></Abs>
      <Abs style={{left: 0, top: 640, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 100, color: '#fff'}}>STUDIOS</Abs>
      {['SITES', 'EDIÇÕES', 'CONSULTORIA'].map((t, i) => <Abs key={t} style={{left: 140, top: 860 + i * 130, width: 800, height: 100, borderRadius: 50, background: 'rgba(255,255,255,.1)', border: `3px solid ${BLUE}`, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sp(LS[8] + 8 + i * 12)})`}}>{t}</Abs>)}
      <Abs style={{left: 0, top: 1300, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#ffd66b', opacity: prog(f, LS[8] + 40, LS[8] + 52)}}>Siga @gl12studios</Abs>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {phase === 0 && s0()}{phase === 1 && city(LS[3], LS[5])}{phase === 2 && shop()}{phase === 3 && shop()}{phase === 4 && motion()}{phase === 5 && cta()}
      {phase < 4 && <Cap f={f} top={phase === 2 || phase === 3 ? 1480 : 1500} />}
      {phase === 5 && f < LS[8] + 90 && <Cap f={f} top={1520} />}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - prog(f, 0, 5), prog(f, VBL_TOTAL - 12, VBL_TOTAL)), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
