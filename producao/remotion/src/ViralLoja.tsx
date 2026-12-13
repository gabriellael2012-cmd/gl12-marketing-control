import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {Abs, E, FONT, lerp, prog, rnd} from './lib';
import D from './loja.json';

const lines = D.lines as {start: number; dur: number; words: {w: string; s: number; e: number}[]}[];
const LS = lines.map((l) => Math.round(l.start * 30));
export const VLJ_TOTAL = Math.round(D.total * 30);
const BLUE = '#1540E6', ACC = '#4f7bff', GOLD = '#ffd66b', MONO = 'ui-monospace,Menlo,Consolas,monospace';
const ERA = [{at: 0, t: 'DIA 1', k: 1, cust: 2}, {at: 4, t: 'ANO 1', k: 1.1, cust: 4}, {at: 5, t: 'ANO 5', k: 1.25, cust: 7}, {at: 6, t: 'ANO 10', k: 1.45, cust: 11}];
const Stick: React.FC<{x: number; y: number; s: number; walk: number; col?: string}> = ({x, y, s, walk, col = '#e8ecff'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={col} strokeWidth={9} strokeLinecap="round" fill="none">
    <line x1="0" y1="-120" x2="0" y2="-50" /><line x1="0" y1="-105" x2={-30 * Math.sin(walk)} y2="-70" /><line x1="0" y1="-105" x2={30 * Math.sin(walk)} y2="-70" />
    <line x1="0" y1="-50" x2={-26 * Math.sin(walk)} y2="0" /><line x1="0" y1="-50" x2={26 * Math.sin(walk)} y2="0" /><circle cx="0" cy="-152" r="30" fill="#0e1430" />
  </g>
);
const Shop: React.FC<{x: number; y: number; k: number; on: boolean; label: string}> = ({x, y, k, on, label}) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <rect x="-130" y="-190" width="260" height="190" fill={on ? '#16306e' : '#2a2d3a'} stroke={on ? ACC : '#555a70'} strokeWidth="6" />
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={-130 + i * 32.5} y="-230" width="32.5" height="52" fill={i % 2 ? '#fff' : (on ? '#ffd66b' : '#888')} />)}
    <rect x="-34" y="-120" width="68" height="120" fill={on ? '#0b1a46' : '#1c1e28'} />
    <rect x="62" y="-150" width="52" height="60" fill={on ? '#9fb7ff' : '#3a3d4c'} />
    <text y="-262" fontSize="34" fontWeight="900" fill={on ? GOLD : '#888'} textAnchor="middle" fontFamily="Inter,sans-serif">{label}</text>
  </g>
);
export const ViralLoja: React.FC = () => {
  const f = useCurrentFrame();
  let eraI = 0; ERA.forEach((e, i) => { if (i === 0) return; if (f >= LS[e.at]) eraI = i; });
  const era = ERA[eraI], eraStart = eraI === 0 ? 0 : LS[era.at];
  const prevK = eraI === 0 ? 1 : ERA[eraI - 1].k, kB = lerp(prevK, era.k, E.out(Math.min(1, (f - eraStart) / 24)));
  const showCust = f >= LS[3] ? era.cust : (f >= LS[0] ? 2 : 0);
  const motionAt = LS[7] + Math.round(lines[7].dur * 30) + 14, ctaAt = LS[8] - 6;
  const inMain = f < motionAt;
  const lineIdx = (() => { let li = -1; lines.forEach((l, i) => { if (f >= LS[i] - 2) li = i; }); return li; })();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 25%,#16204a 0%,#070b1d 75%)'}}>
      {inMain && <>
        <Abs style={{left: 0, top: 70, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#9fb0ff', letterSpacing: '0.04em'}}>MESMA LOJA. DOIS CAMINHOS.</Abs>
        <Abs style={{left: 0, top: 150, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 170, color: '#fff', letterSpacing: '-0.04em', lineHeight: 1, transform: `scale(${1 + 0.25 * Math.max(0, 1 - (f - eraStart) / 10)})`}}>{era.t}</Abs>
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {/* faixas */}
          <rect x="30" y="400" width="1020" height="420" rx="30" fill="rgba(255,255,255,.04)" stroke="#2a3355" strokeWidth="3" />
          <rect x="30" y="1000" width="1020" height="420" rx="30" fill="rgba(79,123,255,.10)" stroke={ACC} strokeWidth="3" />
          <text x="60" y="450" fontSize="40" fontWeight="900" fill="#8a90a8" fontFamily="Inter,sans-serif">SEM SITE</text>
          <text x="60" y="1050" fontSize="40" fontWeight="900" fill={ACC} fontFamily="Inter,sans-serif">COM SITE</text>
          <line x1="60" y1="800" x2="1020" y2="800" stroke="#2a3355" strokeWidth="4" /><line x1="60" y1="1400" x2="1020" y2="1400" stroke="#2a4a99" strokeWidth="4" />
          <Shop x={860} y={800} k={1} on={false} label="LOJA A" />
          <Shop x={860} y={1400} k={kB} on label="LOJA B" />
          {/* clientes */}
          {Array.from({length: showCust}).map((_, i) => {
            const cyc = 150, ph = ((f * 1.1 + i * (cyc / Math.max(1, showCust))) % cyc) / cyc, x = lerp(80, 700, ph);
            const toB = f >= LS[3] ? true : i % 2 === 1;
            const toA = f < LS[3] && i % 2 === 0;
            return <React.Fragment key={i}>
              {(toA || (f < LS[3] && i % 2 === 0)) && f >= LS[0] && <g opacity={Math.min(1, ph * 6) * (1 - prog(ph, 0.9, 1, (t) => t))}><Stick x={x} y={790} s={0.9} walk={f * 0.35 + i} /></g>}
              {toB && f >= LS[0] && <g opacity={Math.min(1, ph * 6) * (1 - prog(ph, 0.9, 1, (t) => t))}><Stick x={x} y={1390} s={0.9} walk={f * 0.35 + i} col="#9fb7ff" /></g>}
            </React.Fragment>;
          })}
          {f >= LS[3] && eraI === 0 && Array.from({length: 2}).map((_, i) => <text key={i} x={140 + i * 120} y="760" fontSize="70" opacity={0.7}>👀</text>)}
          {/* dinheiro */}
          {Array.from({length: [1, 2, 4, 6][eraI]}).map((_, i) => <text key={'a' + i} x={940} y={730 - 0} fontSize="0" />)}
          {Array.from({length: 1}).map((_, i) => <text key={'ma' + i} x={60 + i * 60} y={760} fontSize="64">💰</text>)}
          {Array.from({length: [1, 3, 6, 10][eraI]}).map((_, i) => <text key={'mb' + i} x={60 + (i % 5) * 62} y={1360 - Math.floor(i / 5) * 62 + (f > eraStart + i * 3 ? 0 : -200)} fontSize="58" opacity={f > eraStart + i * 3 ? 1 : 0}>💰</text>)}
        </svg>
        {/* google */}
        {f >= LS[2] - 4 && f < LS[4] && (
          <Abs style={{left: 120, top: 835, width: 840, height: 140, borderRadius: 70, background: '#fff', boxShadow: '0 20px 60px rgba(0,0,0,.5)', transform: `scale(${spring({frame: f - LS[2], fps: 30, config: {damping: 10, stiffness: 150}})})`, zIndex: 5}}>
            <div style={{position: 'absolute', left: 36, top: 40, fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#222'}}>🔍 padaria perto de mim</div>
            {f >= LS[3] && <div style={{position: 'absolute', left: 36, top: 152, width: 768, height: 70, borderRadius: 20, background: '#e9f0ff', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: BLUE, display: 'flex', alignItems: 'center', paddingLeft: 24, boxShadow: '0 10px 30px rgba(0,0,0,.4)', transform: `scale(${spring({frame: f - LS[3], fps: 30, config: {damping: 9, stiffness: 170}})})`}}>★ Loja B — ver site</div>}
          </Abs>
        )}
        {/* legenda */}
        {lineIdx >= 0 && (() => { const L = lines[lineIdx], t = f / 30 - L.start; const n = L.words.length, half = Math.ceil(n / 2), rows = n > 4 ? [L.words.slice(0, half), L.words.slice(half)] : [L.words]; return <Abs style={{left: 40, top: 1450, width: 1000, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.12, letterSpacing: '-0.03em', zIndex: 50}}>{rows.map((r, ri) => <div key={ri}>{r.map((w, k) => { const on = t >= w.s - 0.02 && t < w.e + 0.1, past = t >= w.e + 0.1; return <span key={k} style={{color: on ? GOLD : '#fff', opacity: past || on ? 1 : 0.5, WebkitTextStroke: '9px #05070f', paintOrder: 'stroke fill', margin: '0 10px', display: 'inline-block', transform: on ? 'scale(1.1) rotate(-1.5deg)' : 'none'}}>{w.w.replace(/[.,?!]/g, '')}</span>; })}</div>)}</Abs>; })()}
      </>}
      {/* ---- MOTION (corte) ---- */}
      {f >= motionAt - 12 && (() => {
        const t = f - motionAt, cta = f >= ctaAt; const ks = prog(f, motionAt - 12, motionAt + 4, E.io);
        const LN = ['$ criar-site --cliente "sua loja"', '> montando layout ......... ok', '> versão para celular .... ok', '> botão de contato ....... ok', '> publicando ............. no ar'];
        const ats = [0, 20, 44, 68, 92];
        return (
          <AbsoluteFill style={{clipPath: `circle(${lerp(0, 1500, ks)}px at 540px 960px)`, background: 'radial-gradient(circle at 50% 20%,#10261f 0%,#050a09 75%)'}}>
            {!cta && <>
              <Abs style={{left: 0, top: 150, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 100, color: '#fff', letterSpacing: '-0.03em'}}>E SE A SUA LOJA</Abs>
              <Abs style={{left: 0, top: 270, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 120, color: '#3dffa5', letterSpacing: '-0.03em'}}>APARECESSE?</Abs>
              <Abs style={{left: 60, top: 480, width: 960, height: 480, borderRadius: 30, background: '#0a1210', border: '3px solid #1d3a30', overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,.6)'}}>
                {LN.map((l, i) => t >= ats[i] ? <div key={i} style={{position: 'absolute', left: 30, top: 40 + i * 78, fontFamily: MONO, fontWeight: 700, fontSize: 33, color: i === 0 ? '#9fb0ff' : i === 4 ? '#3dffa5' : '#bfe8d6', whiteSpace: 'pre'}}>{l.slice(0, Math.floor((t - ats[i]) * 1.8))}</div> : null)}
              </Abs>
              {t > 100 && <Abs style={{left: 120, top: 1020, width: 840, height: 520, borderRadius: 26, background: '#fff', overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,.6)', transform: `scale(${spring({frame: f - motionAt - 100, fps: 30, config: {damping: 11, stiffness: 140}})})`}}>
                <Abs style={{left: 0, top: 0, width: 840, height: 54, background: '#eef0f6'}}><div style={{position: 'absolute', left: 190, top: 12, width: 460, height: 30, borderRadius: 15, background: '#fff', fontFamily: FONT, fontSize: 20, fontWeight: 700, color: '#8a8a92', textAlign: 'center', lineHeight: '30px'}}>sualoja.com.br</div></Abs>
                <Abs style={{left: 30, top: 76, width: 780 * prog(f, motionAt + 104, motionAt + 124), height: 200, borderRadius: 18, background: BLUE}} />
                {[0, 1, 2].map((i) => <Abs key={i} style={{left: 30 + i * 266, top: 300, width: 250 * prog(f, motionAt + 112 + i * 8, motionAt + 132 + i * 8), height: 150, borderRadius: 14, background: '#cfd6f5'}} />)}
                <Abs style={{left: 60, top: 150, width: 260, height: 60, borderRadius: 30, background: GOLD, fontFamily: FONT, fontWeight: 900, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#111', opacity: prog(f, motionAt + 130, motionAt + 142)}}>Fale conosco</Abs>
              </Abs>}
            </>}
            {cta && (() => { const a = ctaAt, W = lines[8].words, tw = (i: number) => Math.max(0, spring({frame: f - Math.round((lines[8].start + (W[i] ? W[i].s : 9)) * 30), fps: 30, config: {damping: 9, stiffness: 190}}));
              return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%,#3a63ee 0%,${BLUE} 40%,#07124f 100%)`, opacity: prog(f, a, a + 8)}}>
                <Abs style={{left: 540 - 140, top: 190, width: 280, height: 280, borderRadius: 64, background: BLUE, border: '8px solid #fff', boxShadow: '0 0 110px rgba(255,255,255,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${spring({frame: f - a, fps: 30, config: {damping: 10, stiffness: 140}})})`}}><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 110, color: '#fff', letterSpacing: '-0.06em'}}>GL12</div></Abs>
                {['SITES', 'EDIÇÕES', 'CONSULTORIA'].map((w, i) => <div key={w} style={{position: 'absolute', left: 0, top: 560 + i * 150, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: i === 2 ? 118 : 138, letterSpacing: '-0.03em', color: i === 1 ? GOLD : '#fff', transform: `scale(${tw(i)})`, opacity: Math.min(1, tw(i) * 2)}}>{w}</div>)}
                <Abs style={{left: 540 - 420, top: 1080, width: 840, height: 130, borderRadius: 65, background: GOLD, color: '#0d0d0f', fontFamily: FONT, fontWeight: 900, fontSize: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${tw(3)})`}}>tudo aqui na GL12</Abs>
                <Abs style={{left: 540 - 330, top: 1250, width: 660, height: 100, borderRadius: 50, background: '#fff', color: BLUE, fontFamily: FONT, fontWeight: 900, fontSize: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${tw(Math.min(7, W.length - 1))})`}}>Siga @gl12studios</Abs>
              </AbsoluteFill>; })()}
          </AbsoluteFill>
        );
      })()}
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - prog(f, 0, 5), prog(f, VLJ_TOTAL - 12, VLJ_TOTAL)), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
