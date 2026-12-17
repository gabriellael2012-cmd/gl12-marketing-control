/* Anúncios "estilo app": telas escuras com UI brilhando, telas brancas com tipografia
   grande na cor da marca, ícone 3D, CTA branco. Voz ElevenLabs v3 (timeline em adcons/adstud/adsurg.json).
   Tudo que aparece em tela é ilustrativo e genérico (sem clientes, números de venda ou resultados inventados). */
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, cl, E, Grain, lerp, P} from './UiKit';
import tCons from './adcons.json';
import tStud from './adstud.json';
import tSurg from './adsurg.json';

type TL = {total: number; lines: {start: number; dur: number; words: {w: string; s: number; e: number}[]}[]};
const FPS = 60;
export const ADPRO_LEN = (k: 'cons' | 'stud' | 'surg') => Math.ceil(({cons: tCons, stud: tStud, surg: tSurg} as Record<string, TL>)[k].total * FPS);
const FD = '"Inter Display","Inter",Helvetica,Arial,sans-serif';

type Brand = {k: 'cons' | 'stud' | 'surg'; tl: TL; ac: string; ac2: string; dark: string; glow: string; light: string; ink: string; soft: string; icon: string; name: string; handle?: string};
const B: Record<string, Brand> = {
  cons: {k: 'cons', tl: tCons as TL, ac: '#E8322F', ac2: '#FF6A5C', dark: '#09090B', glow: 'rgba(232,50,47,.55)', light: '#FFFFFF', ink: '#0A0A0A', soft: '#F4F1F0', icon: 'marca/gl12-consulting-logo.png', name: 'GL12 Consulting', handle: '@gl12.consulting'},
  stud: {k: 'stud', tl: tStud as TL, ac: '#2F6BFF', ac2: '#6E9BFF', dark: '#040A1C', glow: 'rgba(47,107,255,.62)', light: '#FFFFFF', ink: '#0B1230', soft: '#F1F4FB', icon: 'marca/gl12-studios-logo.png', name: 'GL12 Studios', handle: '@gl12studios.tec'},
  surg: {k: 'surg', tl: tSurg as TL, ac: '#B8892D', ac2: '#E2B95A', dark: '#17110C', glow: 'rgba(184,137,45,.55)', light: '#FBF6EE', ink: '#3A2A20', soft: '#F3EADB', icon: 'marca/surgilar-mark.png', name: 'SurgiLar', handle: '@surgilar'},
};

/* ---------- tempo ---------- */
const mk = (tl: TL) => ({
  L: (i: number) => tl.lines[i].start,
  LE: (i: number) => tl.lines[i].start + tl.lines[i].dur,
  W: (i: number, j: number) => tl.lines[i].start + tl.lines[i].words[Math.min(j, tl.lines[i].words.length - 1)].s,
  Wf: (i: number, w: string) => { const l = tl.lines[i]; const j = l.words.findIndex((x) => x.w.toLowerCase().replace(/[^a-zà-ú0-9]/g, '').startsWith(w.toLowerCase())); return l.start + (j < 0 ? 0 : l.words[j].s); },
});

/* ---------- fundos ---------- */
const DarkBg: React.FC<{t: number; b: Brand; x?: number; y?: number}> = ({t, b, x = 540, y = 820}) => <AbsoluteFill style={{background: b.dark, overflow: 'hidden'}}>
  <div style={{position: 'absolute', left: x - 700 + Math.sin(t * 0.6) * 60, top: y - 700 + Math.cos(t * 0.5) * 50, width: 1400, height: 1400, borderRadius: '50%', background: `radial-gradient(circle, ${b.glow} 0%, transparent 62%)`, filter: 'blur(20px)'}} />
  <div style={{position: 'absolute', left: 60 + Math.cos(t * 0.4) * 80, top: 1350, width: 1000, height: 800, borderRadius: '50%', background: `radial-gradient(circle, ${b.glow.replace(/[\d.]+\)$/, '.28)')} 0%, transparent 65%)`, filter: 'blur(30px)'}} />
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.22}}>
    {Array.from({length: 13}).map((_, i) => <line key={'v' + i} x1={540 + (i - 6) * 40} y1={1300} x2={540 + (i - 6) * 260} y2={1920} stroke={b.ac2} strokeWidth={1.4} />)}
    {Array.from({length: 8}).map((_, i) => { const p = ((i + (t * 0.6) % 1) / 8); const yy = 1300 + p * p * 620; return <line key={'h' + i} x1={0} y1={yy} x2={1080} y2={yy} stroke={b.ac2} strokeWidth={1.2} opacity={p} />; })}
  </svg>
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.65) 100%)'}} />
</AbsoluteFill>;
const LightBg: React.FC<{t: number; b: Brand}> = ({t, b}) => <AbsoluteFill style={{background: b.light, overflow: 'hidden'}}>
  <div style={{position: 'absolute', left: -300 + Math.sin(t * 0.5) * 80, top: 1100, width: 1300, height: 1300, borderRadius: '50%', background: `radial-gradient(circle, ${b.ac}1f 0%, transparent 62%)`}} />
  <div style={{position: 'absolute', left: 500, top: -400 + Math.cos(t * 0.4) * 60, width: 1000, height: 1000, borderRadius: '50%', background: `radial-gradient(circle, ${b.ac}14 0%, transparent 62%)`}} />
</AbsoluteFill>;

/* ---------- transição de cena: entra com zoom + desfoque, sai empurrando ---------- */
const Shot: React.FC<{t: number; a: number; b: number; first?: boolean; last?: boolean; dir?: number; children: React.ReactNode}> = ({t, a, b, first, last, dir = 1, children}) => {
  if (t < a - 0.01 || t > b + 0.3) return null;
  const ki = first ? 1 : P(t, a, a + 0.32, E.out), ko = last ? 0 : P(t, b, b + 0.3, E.inq);
  const sc = lerp(1.22, 1, ki) * lerp(1, 0.86, ko) * lerp(1, 1.035, cl((t - a) / Math.max(0.5, b - a)));
  const bl = (1 - ki) * 18 + ko * 22;
  return <AbsoluteFill style={{transform: `translateY(${ko * -260 * dir}px) scale(${sc})`, filter: bl > 0.3 ? `blur(${bl}px)` : undefined, opacity: cl(ki * 2.2) * (1 - cl((ko - 0.4) / 0.6)), zIndex: Math.round(a * 10)}}>{children}</AbsoluteFill>;
};

/* ---------- texto falado: cada palavra entra no tempo da voz ----------
   segs: [estilo, texto]. "160{3}" = mostra 160 mas consome 3 palavras faladas. */
type Seg = [('g' | 'B' | 's' | 'w' | 'W'), string];
const Spoken: React.FC<{t: number; b: Brand; tl: TL; line: number; segs: Seg[]; top: number; dark?: boolean; sizes?: Partial<Record<Seg[0], number>>; under?: boolean}> = ({t, b, tl, line, segs, top, dark, sizes = {}, under}) => {
  const ws = tl.lines[line].words; let j = 0; const st = tl.lines[line].start;
  const sz = {g: 54, B: 150, s: 70, w: 64, W: 120, ...sizes};
  const col = {g: dark ? 'rgba(255,255,255,.62)' : '#8B8D96', B: b.ac, s: dark ? '#fff' : b.ink, w: '#fff', W: '#fff'};
  return <Abs style={{left: 50, right: 50, top, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 60, fontFamily: FD, textAlign: 'center'}}>
    {segs.map(([k, txt], si) => { const toks = txt.split(' ');
      return <div key={si} style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${sz[k] * 0.24}px`, fontSize: sz[k], fontWeight: k === 'g' ? 700 : 900, letterSpacing: k === 'B' || k === 'W' ? '-0.05em' : '-0.03em', lineHeight: k === 'B' || k === 'W' ? 0.98 : 1.12, color: col[k], position: 'relative', marginTop: k === 'B' || k === 'W' ? 4 : 0}}>
        {toks.map((tok, ti) => { const m = tok.match(/^(.*)\{(\d+)\}$/); const n = m ? +m[2] : 1; const show = m ? m[1] : tok;
          const at = st + (ws[Math.min(j, ws.length - 1)]?.s ?? 0) - 0.06; j += n;
          const k1 = P(t, at, at + (k === 'B' || k === 'W' ? 0.42 : 0.3), E.back); const kk = cl(k1);
          return <span key={ti} style={{display: 'inline-block', opacity: cl(k1 * 2.4), transform: `translateY(${(1 - kk) * sz[k] * 0.55}px) scale(${lerp(k === 'B' || k === 'W' ? 1.35 : 0.9, 1, Math.min(1, k1))})`, filter: kk < 1 ? `blur(${(1 - kk) * 14}px)` : undefined, textShadow: dark && (k === 'B' || k === 'W') ? `0 0 40px ${b.ac}aa` : undefined}}>{show}</span>; })}
        {under && k === 'B' && <svg width={620} height={46} style={{position: 'absolute', left: '50%', marginLeft: -310, bottom: -38}} viewBox="0 0 620 46"><path d="M10 30 C 160 6, 420 6, 610 26" fill="none" stroke={b.ac} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - P(t, st + (ws[Math.max(0, j - 1)]?.s ?? 0) + 0.2, st + (ws[Math.max(0, j - 1)]?.s ?? 0) + 0.6, E.io)} /></svg>}
      </div>; })}
  </Abs>;
};

/* ---------- peças ---------- */
const Phone: React.FC<{cx: number; cy: number; s?: number; rx?: number; ry?: number; rz?: number; z?: number; glow?: string; bg?: string; children?: React.ReactNode}> = ({cx, cy, s = 1, rx = 0, ry = 0, rz = 0, z = 30, glow, bg = '#0E0F14', children}) =>
  <div style={{position: 'absolute', left: cx - 210, top: cy - 430, width: 420, height: 860, zIndex: z, transform: `perspective(2200px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 66, background: 'linear-gradient(145deg,#3a3b44,#0b0b0f)', boxShadow: `0 60px 120px -20px rgba(0,0,0,.6)${glow ? `, 0 0 120px ${glow}` : ''}, inset 0 0 0 2px rgba(255,255,255,.16)`}} />
    <div style={{position: 'absolute', left: 12, top: 12, width: 396, height: 836, borderRadius: 54, overflow: 'hidden', background: bg, fontFamily: FD}}>{children}</div>
    <div style={{position: 'absolute', left: 150, top: 24, width: 120, height: 32, borderRadius: 16, background: '#05050a', zIndex: 5}} />
    <div style={{position: 'absolute', left: 12, top: 12, width: 396, height: 836, borderRadius: 54, background: 'linear-gradient(115deg, rgba(255,255,255,.16) 0%, transparent 32%)', pointerEvents: 'none', zIndex: 6}} />
  </div>;
const Check: React.FC<{c: string; s?: number}> = ({c, s = 34}) => <div style={{width: s, height: s, borderRadius: '50%', background: c, flex: 'none', position: 'relative'}}><div style={{position: 'absolute', left: s * 0.36, top: s * 0.2, width: s * 0.24, height: s * 0.46, borderRight: `${s * 0.11}px solid #fff`, borderBottom: `${s * 0.11}px solid #fff`, borderRadius: s * 0.03, transform: 'rotate(42deg)'}} /></div>;
const Chip: React.FC<{t: number; at: number; x: number; y: number; text: string; b: Brand; rot?: number; light?: boolean}> = ({t, at, x, y, text, b, rot = 0, light}) => { const k = P(t, at, at + 0.45, E.back); if (k <= 0) return null;
  return <Abs style={{left: x, top: y, zIndex: 80, display: 'flex', alignItems: 'center', gap: 16, padding: '20px 30px 20px 22px', borderRadius: 999, background: light ? 'rgba(255,255,255,.92)' : 'linear-gradient(160deg, rgba(255,255,255,.18), rgba(255,255,255,.05))', border: `1.5px solid ${light ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.28)'}`, backdropFilter: 'blur(14px)', boxShadow: light ? '0 24px 50px -16px rgba(30,20,10,.3)' : `0 24px 60px -18px rgba(0,0,0,.7), 0 0 40px ${b.glow.replace(/[\d.]+\)$/, '.25)')}`, fontFamily: FD, fontWeight: 800, fontSize: 40, color: light ? b.ink : '#fff', whiteSpace: 'nowrap', transform: `translateY(${(1 - cl(k)) * 40}px) scale(${Math.min(1.03, k)}) rotate(${rot}deg)`, opacity: cl(k * 2)}}><Check c={b.ac} s={44} />{text}</Abs>; };
const Card: React.FC<{x: number; y: number; w: number; h?: number; k: number; children: React.ReactNode; dark?: boolean; rot?: number; big?: boolean}> = ({x, y, w, h, k, children, dark, rot = 0, big}) =>
  <Abs style={{left: x, top: y, width: w, height: h, zIndex: 50, borderRadius: 36, background: dark ? 'linear-gradient(160deg,#1b1c24,#101118)' : '#fff', border: dark ? '1.5px solid rgba(255,255,255,.12)' : '1.5px solid rgba(0,0,0,.05)', boxShadow: dark ? '0 50px 100px -30px rgba(0,0,0,.8)' : '0 40px 90px -30px rgba(20,20,40,.28)', padding: 34, boxSizing: 'border-box', fontFamily: FD, transformOrigin: '50% 0%', transform: `perspective(1800px) rotateX(${(1 - cl(k)) * 24}deg) translateY(${(1 - cl(k)) * 120}px) scale(${lerp(0.9, 1, Math.min(1, k)) * (big ? 1.12 : 1)}) rotate(${rot}deg)`, opacity: cl(k * 2)}}>{children}</Abs>;
const Toggle: React.FC<{on: number; c: string}> = ({on, c}) => <div style={{width: 76, height: 44, borderRadius: 22, background: on > 0.5 ? c : '#D9DBE1', position: 'relative', flex: 'none'}}><div style={{position: 'absolute', top: 4, left: lerp(4, 36, on), width: 36, height: 36, borderRadius: '50%', background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,.25)'}} /></div>;

/* ícone 3D do app com brilho e anéis */
const Icon3D: React.FC<{t: number; a: number; b: Brand; cy?: number; size?: number}> = ({t, a, b, cy = 820, size = 420}) => { const lt = t - a; if (lt < -0.05) return null;
  const k = P(lt, 0, 0.9, E.back); const ry = lerp(-70, 0, cl(P(lt, 0, 1.0, E.out))) + Math.sin(lt * 1.6) * 6; const rx = lerp(30, 8, cl(P(lt, 0, 1.0))) + Math.cos(lt * 1.3) * 4;
  const surg = b.k === 'surg';
  return <>
    {[0, 1, 2].map((i) => { const p = ((lt * 0.55 + i / 3) % 1); return <Abs key={i} style={{left: 540 - size * 0.75 - p * 300, top: cy - size * 0.75 - p * 300, width: size * 1.5 + p * 600, height: size * 1.5 + p * 600, borderRadius: '50%', border: `3px solid ${b.ac2}`, opacity: (1 - p) * 0.4 * cl(lt * 2), zIndex: 20}} />; })}
    <Abs style={{left: 540 - size, top: cy - size, width: size * 2, height: size * 2, borderRadius: '50%', background: `radial-gradient(circle, ${b.glow} 0%, transparent 60%)`, zIndex: 21, opacity: cl(lt * 2)}} />
    <div style={{position: 'absolute', left: 540 - size / 2, top: cy - size / 2, width: size, height: size, zIndex: 30, transform: `perspective(1600px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${Math.min(1.04, k)})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: size * 0.23, transform: 'translateZ(-30px)', background: '#000', opacity: 0.5, filter: 'blur(30px)', top: 40}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: size * 0.23, overflow: 'hidden', background: surg ? 'linear-gradient(150deg,#FFFDF8,#EFE3CF)' : b.ac, boxShadow: `0 0 0 2px rgba(255,255,255,.35), 0 0 90px ${b.glow}`}}>
        {surg ? <Img src={staticFile(b.icon)} style={{position: 'absolute', left: size * 0.29, top: size * 0.2, height: size * 0.6}} />
          : <Img src={staticFile(b.icon)} style={{width: '100%', height: '100%', transform: b.k === 'stud' ? 'scale(1.0)' : 'scale(1.18)'}} />}
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${120 + ry}deg, rgba(255,255,255,.42) 0%, transparent 38%, transparent 70%, rgba(0,0,0,.18) 100%)`}} />
      </div>
    </div>
  </>;
};

/* ripple de toque */
const Tap: React.FC<{t: number; at: number; x: number; y: number; c?: string}> = ({t, at, x, y, c = '#fff'}) => { const d = t - at; if (d < -0.35 || d > 0.6) return null;
  const hand = d < 0 ? P(d, -0.35, 0, E.out) : 1;
  return <>
    {d >= 0 && <Abs style={{left: x - d * 160, top: y - d * 160, width: d * 320, height: d * 320, borderRadius: '50%', border: `5px solid ${c}`, opacity: 1 - d / 0.6, zIndex: 95}} />}
    <Abs style={{left: x - 30 + (1 - hand) * 120, top: y - 30 + (1 - hand) * 160, width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,.85)', boxShadow: '0 8px 20px rgba(0,0,0,.35)', transform: `scale(${d >= 0 && d < 0.15 ? 0.8 : 1})`, opacity: d > 0.45 ? 1 - (d - 0.45) / 0.15 : hand, zIndex: 96}} />
  </>;
};

/* ================= conteúdo por marca ================= */

/* 1 — três afirmações: celular inclinado + chips */
const Hook: React.FC<{t: number; b: Brand; tm: ReturnType<typeof mk>}> = ({t, b, tm}) => {
  const ws = b.tl.lines[0].words; const cut = [0, ...ws.map((w, j) => (w.w.endsWith(',') ? j + 1 : -1)).filter((j) => j > 0)];
  const at = cut.map((j) => tm.W(0, j) - 0.05);
  const labels = {cons: ['Atendimento bom', 'Cliente satisfeito', 'Orçamento rápido'], stud: ['Trabalho bom', 'Indicações', 'Instagram ativo'], surg: ['Sala bonita', 'Sofá confortável', 'Casa que recebe']}[b.k];
  const k = P(t, 0, 1.2, E.out); const ry = lerp(-34, -12, k) + Math.sin(t * 1.1) * 3, rx = lerp(22, 10, k);
  return <>
    <DarkBg t={t} b={b} y={900} />
    <Abs style={{left: -200, right: -200, top: 300, textAlign: 'center', fontFamily: FD, fontWeight: 900, fontSize: 300, letterSpacing: '-0.06em', color: 'rgba(255,255,255,.06)', filter: 'blur(3px)', transform: `translateX(${-t * 40}px)`, whiteSpace: 'nowrap', zIndex: 5}}>{b.name}</Abs>
    <Phone cx={540} cy={1000} s={lerp(1.5, 1.32, k)} rx={rx} ry={ry} rz={-4} glow={b.glow}>
      {b.k === 'cons' && <div style={{position: 'absolute', inset: 0, background: '#0E0F14'}}>
        <div style={{height: 110, display: 'flex', alignItems: 'flex-end', gap: 14, padding: '0 22px 16px', borderBottom: '1px solid #22242c'}}><div style={{width: 48, height: 48, borderRadius: '50%', background: '#2a2c35'}} /><div style={{color: '#fff', fontWeight: 800, fontSize: 24}}>Cliente<div style={{fontSize: 15, fontWeight: 600, color: '#5BD38A'}}>online</div></div></div>
        {[['in', 'Oi! Vocês fazem orçamento?', 0.2], ['out', 'Fazemos sim! Já te envio.', at[0] + 0.1], ['in', 'Gostei muito do atendimento 🙌', at[1]], ['out', '📄 Orçamento.pdf', at[2]]].map(([d, m, a], i) => { const kk = P(t, a as number, (a as number) + 0.35, E.back);
          return <div key={i} style={{display: 'flex', justifyContent: d === 'in' ? 'flex-start' : 'flex-end', padding: '12px 18px 0', opacity: cl(kk * 2), transform: `translateY(${(1 - cl(kk)) * 30}px) scale(${Math.min(1, kk)})`}}><div style={{maxWidth: 290, padding: '16px 20px', borderRadius: 24, background: d === 'in' ? '#20222b' : b.ac, color: '#fff', fontSize: 21, fontWeight: 600}}>{m}</div></div>; })}
      </div>}
      {b.k === 'stud' && <div style={{position: 'absolute', inset: 0, background: '#0B0D14', color: '#fff'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '90px 24px 20px'}}><div style={{width: 110, height: 110, borderRadius: '50%', padding: 5, background: `conic-gradient(${b.ac}, ${b.ac2}, ${b.ac})`}}><div style={{width: '100%', height: '100%', borderRadius: '50%', background: '#1a1d29'}} /></div>
          <div style={{flex: 1}}>{[0, 1, 2].map((i) => <div key={i} style={{height: 14, width: `${70 - i * 15}%`, borderRadius: 7, background: '#2a2e3d', margin: '10px 0'}} />)}</div></div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4, padding: '20px 0'}}>{Array.from({length: 12}).map((_, i) => { const kk = P(t, 0.2 + i * 0.12, 0.6 + i * 0.12); return <div key={i} style={{height: 128, background: `linear-gradient(${i * 40}deg, ${b.ac}${['ff', 'aa', '66', 'cc'][i % 4]}, #121a3a)`, opacity: kk}} />; })}</div>
        {[0, 1, 2].map((i) => { const kk = P(t, at[2] + i * 0.15, at[2] + 0.4 + i * 0.15, E.back); return <div key={i} style={{position: 'absolute', left: 60 + i * 110, top: 620 - kk * 160, fontSize: 50, opacity: cl(kk * 2) * (1 - P(t, at[2] + 1.2, at[2] + 1.8))}}>❤️</div>; })}
      </div>}
      {b.k === 'surg' && <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#F6EEE2,#E7D7BF)'}}>
        <div style={{position: 'absolute', left: 30, top: 120, width: 336, height: 220, borderRadius: 12, background: 'linear-gradient(160deg,#d9c6a6,#c4ab84)', border: '10px solid #fff', boxShadow: '0 12px 30px rgba(60,40,20,.2)'}} />
        <div style={{position: 'absolute', left: 20, top: 520, width: 356, height: 130, borderRadius: 30, background: '#6B4E3A'}} />
        <div style={{position: 'absolute', left: 40, top: 460, width: 316, height: 110, borderRadius: 26, background: '#8A6A50'}} />
        {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 50 + i * 160, top: 470, width: 140, height: 80, borderRadius: 18, background: i ? b.ac : '#F3E6D2'}} />)}
        <div style={{position: 'absolute', left: 0, right: 0, top: 650, height: 200, background: '#CDB894'}} />
        <div style={{position: 'absolute', left: 300, top: 380, width: 60, height: 150, borderRadius: 30, background: '#7E9B6A'}} />
      </div>}
    </Phone>
    {labels.map((l, i) => <Chip key={i} t={t} at={at[i]} b={b} text={l} x={[90, 380, 130][i]} y={[420, 1330, 1560][i]} rot={[-4, 3, -2][i]} />)}
  </>;
};

/* 2 — a pergunta: tela branca, tipografia grande + cartão */
const Why: React.FC<{t: number; b: Brand; tm: ReturnType<typeof mk>}> = ({t, b, tm}) => {
  const a = tm.L(1); const k = P(t, a + 0.05, a + 0.6, E.back);
  const segs: Seg[] = {cons: [['g', 'Então por que tanta venda'], ['B', 'some'], ['s', 'no meio do caminho?']], stud: [['g', 'Então por que quem te procura'], ['B', 'no Google'], ['s', 'não te encontra?']], surg: [['g', 'Então por que sempre'], ['B', 'falta lugar'], ['s', 'quando a visita chega?']]}[b.k] as Seg[];
  const hit = {cons: tm.Wf(1, 'some'), stud: tm.Wf(1, 'não'), surg: tm.Wf(1, 'falta')}[b.k];
  return <>
    <LightBg t={t} b={b} />
    <Card x={130} y={420} w={820} k={k} big>
      {b.k === 'cons' && <>{['Contato · Instagram', 'Contato · WhatsApp', 'Contato · Indicação', 'Contato · Site'].map((n, i) => { const gone = i % 2 === 1 ? P(t, hit + i * 0.08, hit + 0.5 + i * 0.08, E.inq) : 0;
        return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 6px', borderBottom: i < 3 ? '1px solid #EEE' : undefined, opacity: 1 - gone, transform: `translateX(${gone * 260}px)`, filter: gone > 0.02 ? `blur(${gone * 8}px)` : undefined}}><div style={{width: 54, height: 54, borderRadius: '50%', background: '#E4E5EA'}} /><div style={{flex: 1, fontSize: 30, fontWeight: 700, color: b.ink}}>{n}</div><div style={{fontSize: 24, fontWeight: 700, color: gone > 0.05 ? b.ac : '#9A9CA5'}}>{gone > 0.05 ? 'sumiu' : 'em conversa'}</div></div>; })}</>}
      {b.k === 'stud' && <>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 26px', borderRadius: 999, background: '#F1F2F5', fontSize: 32, fontWeight: 700, color: b.ink}}><span style={{fontSize: 34}}>🔍</span>{'serviço perto de mim'.slice(0, Math.floor(21 * P(t, a + 0.3, a + 1.3, (x) => x)))}<span style={{opacity: Math.floor(t * 3) % 2, color: b.ac}}>|</span></div>
        {[0, 1, 2].map((i) => <div key={i} style={{padding: '22px 8px 6px', opacity: P(t, a + 1.2 + i * 0.12, a + 1.5 + i * 0.12)}}><div style={{height: 16, width: '42%', borderRadius: 8, background: '#C9D6F5'}} /><div style={{height: 22, width: '78%', borderRadius: 8, background: '#E2E4EA', marginTop: 12}} /></div>)}
        <div style={{marginTop: 18, display: 'inline-flex', alignItems: 'center', gap: 10, padding: '12px 22px', borderRadius: 999, background: `${b.ac}18`, color: b.ac, fontSize: 28, fontWeight: 800, transform: `scale(${P(t, hit, hit + 0.4, E.back)})`}}>✕ seu negócio não aparece</div>
      </>}
      {b.k === 'surg' && <>
        <div style={{fontSize: 28, fontWeight: 700, color: '#9A8F84', marginBottom: 16}}>Visitas chegando</div>
        <div style={{display: 'flex', gap: 18, justifyContent: 'center'}}>{Array.from({length: 6}).map((_, i) => { const kk = P(t, a + 0.3 + i * 0.12, a + 0.6 + i * 0.12, E.back); const stand = i >= 4 && t > hit;
          return <svg key={i} width={90} height={130} viewBox="0 0 90 130" style={{transform: `scale(${Math.min(1, kk)}) translateY(${stand ? -10 - Math.abs(Math.sin(t * 5 + i)) * 8 : 0}px)`, opacity: cl(kk * 2)}}><circle cx={45} cy={28} r={22} fill={stand ? b.ac : '#C9B9A4'} /><rect x={14} y={56} width={62} height={70} rx={28} fill={stand ? b.ac : '#C9B9A4'} /></svg>; })}</div>
        <div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 16}}>{Array.from({length: 6}).map((_, i) => <div key={i} style={{width: 90, height: 50, borderRadius: 14, background: i < 4 ? '#6B4E3A' : 'transparent', border: i < 4 ? undefined : `4px dashed ${b.ac}`, boxSizing: 'border-box', opacity: i < 4 ? 1 : P(t, hit, hit + 0.3)}} />)}</div>
      </>}
    </Card>
    <Spoken t={t} b={b} tl={b.tl} line={1} segs={segs} top={1220} under sizes={{g: 58, B: 176, s: 76}} />
  </>;
};

/* 3 — a dor: tela branca com lista que trava */
const Pain: React.FC<{t: number; b: Brand; tm: ReturnType<typeof mk>}> = ({t, b, tm}) => {
  const a = tm.L(2); const k = P(t, a + 0.05, a + 0.6, E.back); const lt = t - a;
  const segs: Seg[] = {cons: [['g', 'Quem cuida da empresa o dia inteiro'], ['B', 'não consegue'], ['s', 'lembrar de cada retorno.']], stud: [['g', 'Quem vive correndo atrás de cliente'], ['B', 'não tem tempo'], ['s', 'de montar site.']], surg: [['g', 'Cadeira extra'], ['B', 'ocupa espaço'], ['s', 'e não combina com nada.']]}[b.k] as Seg[];
  const items = {cons: ['Retornar orçamento', 'Ligar de volta', 'Enviar proposta', 'Cobrar resposta'], stud: ['Domínio', 'Hospedagem', 'Layout', 'Textos e fotos'], surg: []}[b.k];
  return <>
    <LightBg t={t} b={b} />
    {b.k !== 'surg' ? <Card x={150} y={400} w={780} k={k} big>
      <div style={{fontSize: 26, fontWeight: 800, color: '#9A9CA5', letterSpacing: '0.08em', marginBottom: 8}}>{b.k === 'cons' ? 'PENDENTES HOJE' : 'PARA TER UM SITE'}</div>
      {items.map((it, i) => { const kk = P(lt, 0.3 + i * 0.25, 0.6 + i * 0.25, E.back); const flick = b.k === 'stud' ? (Math.sin(lt * 9 + i * 2) > 0.6 && lt < 2.4 ? 1 : 0) : 0;
        return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 4px', borderTop: '1px solid #EEE', opacity: cl(kk * 2), transform: `translateX(${(1 - cl(kk)) * 80}px)`}}>
          {b.k === 'cons' && <div style={{width: 18, height: 18, borderRadius: '50%', background: b.ac, boxShadow: `0 0 0 ${6 + Math.sin(lt * 6 + i) * 3}px ${b.ac}33`}} />}
          <div style={{flex: 1, fontSize: 32, fontWeight: 700, color: b.ink}}>{it}</div>
          {b.k === 'cons' ? <div style={{fontSize: 24, fontWeight: 700, color: b.ac}}>⏱ atrasado</div> : <Toggle on={flick} c={b.ac} />}
        </div>; })}
      {b.k === 'cons' && <Abs style={{right: -30, top: -30, minWidth: 80, height: 80, borderRadius: 40, background: b.ac, color: '#fff', fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${P(lt, 1.5, 1.8, E.back)})`, boxShadow: `0 10px 30px ${b.ac}66`}}>+9</Abs>}
    </Card> : <>
      {[['#2E5E8C', -14, 150], ['#C2472F', 9, 430], ['#5C8A4E', -6, 700]].map(([c, r, x], i) => { const kk = P(lt, 0.25 + i * 0.3, 0.75 + i * 0.3, E.back); const hit = P(t, tm.Wf(2, 'ocupa'), tm.Wf(2, 'ocupa') + 0.3);
        return <svg key={i} width={260} height={420} viewBox="0 0 260 420" style={{position: 'absolute', left: x as number, top: 420 + (i % 2) * 70 - (1 - cl(kk)) * 200, zIndex: 40 + i, opacity: cl(kk * 2), transform: `rotate(${(r as number) * (1 + hit * 0.6)}deg) scale(${1 + hit * 0.08})`}}>
          <rect x={40} y={20} width={180} height={190} rx={20} fill={c as string} /><rect x={20} y={200} width={220} height={50} rx={16} fill={c as string} style={{filter: 'brightness(.85)'}} />
          <rect x={34} y={245} width={18} height={165} rx={8} fill="#3b2a20" /><rect x={208} y={245} width={18} height={165} rx={8} fill="#3b2a20" /><rect x={120} y={245} width={16} height={130} rx={8} fill="#3b2a20" opacity={0.6} /></svg>; })}
      <Abs style={{left: 0, right: 0, top: 900, textAlign: 'center', fontFamily: FD, fontWeight: 900, fontSize: 200, color: b.ac, opacity: P(t, tm.Wf(2, 'combina'), tm.Wf(2, 'combina') + 0.25) * 0.9, transform: `scale(${P(t, tm.Wf(2, 'combina'), tm.Wf(2, 'combina') + 0.4, E.back)})`, zIndex: 70, textShadow: '0 10px 30px rgba(0,0,0,.15)'}}>✕</Abs>
    </>}
    <Spoken t={t} b={b} tl={b.tl} line={2} segs={segs} top={1230} sizes={{g: 56, B: 150, s: 72}} />
  </>;
};

/* 4a — revelação do ícone */
const Reveal: React.FC<{t: number; b: Brand; tm: ReturnType<typeof mk>}> = ({t, b, tm}) => {
  const a = tm.L(3);
  const segs: Seg[] = {cons: [['g', 'No'], ['W', 'CRM da GL12 Consulting,']], stud: [['g', 'Com a'], ['W', 'GL12 Studios,']], surg: [['g', 'O'], ['W', 'Puff Comfy da SurgiLar']]}[b.k] as Seg[];
  return <>
    <DarkBg t={t} b={b} y={760} />
    <Icon3D t={t} a={a - 0.1} b={b} cy={760} />
    <Spoken t={t} b={b} tl={b.tl} line={3} segs={segs} top={1150} dark sizes={{g: 50, W: b.k === 'cons' ? 96 : 112}} />
  </>;
};

/* 4b — o produto em ação: celular + 3 destaques no tempo da voz */
const Show: React.FC<{t: number; b: Brand; tm: ReturnType<typeof mk>; a: number}> = ({t, b, tm, a}) => {
  const lt = t - a;
  const key = {cons: ['quem', 'etapa', 'próximo'], stud: ['mostra', 'fotos', 'botão'], surg: ['corano', 'aguenta', 'vai']}[b.k].map((w) => tm.Wf(3, w));
  const lab = {cons: ['Quem chamou', 'Em que etapa está', 'Próximo passo'], stud: ['O que você faz', 'Fotos do trabalho', 'Botão do WhatsApp'], surg: ['Revestido em Corano', 'Aguenta até 160 kg', 'Vai onde você precisar']}[b.k];
  const on = (i: number) => P(t, key[i] - 0.05, key[i] + 0.3, E.out) * (i < 2 ? 1 - P(t, key[i + 1] - 0.05, key[i + 1] + 0.2) * 0.75 : 1);
  const k = P(lt, 0, 0.8, E.out);
  const st = b.k === 'surg' ? 0 : 1;
  return <>
    <DarkBg t={t} b={b} y={900} />
    {b.k !== 'surg' && <Phone cx={lerp(540, 680, k)} cy={980} s={lerp(1.0, 1.42, k)} rx={8} ry={lerp(30, -14, k) + Math.sin(t) * 2} rz={2} glow={b.glow} bg={b.k === 'cons' ? '#0E0F14' : '#FFFFFF'}>
      {b.k === 'cons' && <div style={{padding: '82px 18px 0', color: '#fff'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><div style={{fontWeight: 900, fontSize: 28}}>Funil</div><div style={{fontSize: 16, fontWeight: 700, color: '#8a8c96'}}>GL12 Consulting</div></div>
        {[['Novo contato', 'Instagram', 'Agendar diagnóstico'], ['Diagnóstico agendado', 'Indicação', 'Confirmar horário'], ['Proposta enviada', 'Site', 'Retomar contato']].map(([s, o, n], i) => {
          const kk = P(lt, 0.2 + i * 0.15, 0.6 + i * 0.15, E.back);
          const hl = (j: number) => ({background: on(j) > 0.05 ? `${b.ac}${Math.round(on(j) * 60 + 20).toString(16).padStart(2, '0')}` : 'transparent', borderRadius: 10, padding: '4px 8px', margin: '0 -8px', transition: 'none'});
          return <div key={i} style={{marginTop: 22, opacity: cl(kk * 2), transform: `translateY(${(1 - cl(kk)) * 40}px)`}}>
            <div style={{fontSize: 17, fontWeight: 800, letterSpacing: '0.06em', color: on(1) > 0.3 ? b.ac2 : '#7d808c', ...hl(1)}}>{s.toUpperCase()}</div>
            <div style={{marginTop: 10, borderRadius: 18, background: '#1a1b23', border: '1px solid #2a2c36', padding: '16px 18px'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 12, ...hl(0)}}><div style={{width: 40, height: 40, borderRadius: '50%', background: '#30323d'}} /><div style={{fontWeight: 800, fontSize: 21}}>Contato {String.fromCharCode(65 + i)}<div style={{fontSize: 15, color: '#8a8c96', fontWeight: 600}}>via {o}</div></div></div>
              <div style={{marginTop: 12, fontSize: 17, fontWeight: 700, color: '#c9cbd3', display: 'flex', gap: 8, alignItems: 'center', ...hl(2)}}><span style={{color: b.ac}}>➜</span>{n}</div>
            </div></div>; })}
      </div>}
      {b.k === 'stud' && <div style={{color: b.ink}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '70px 22px 14px', borderBottom: '1px solid #eee'}}><div style={{fontWeight: 900, fontSize: 22}}>Sua marca</div><div style={{display: 'flex', gap: 6}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 22, height: 4, background: b.ink, borderRadius: 2}} />)}</div></div>
        <div style={{padding: '26px 22px', background: on(0) > 0.05 ? `${b.ac}${Math.round(on(0) * 30 + 8).toString(16).padStart(2, '0')}` : undefined}}><div style={{fontWeight: 900, fontSize: 38, lineHeight: 1.05, letterSpacing: '-0.03em'}}>O que você faz,<br /><span style={{color: b.ac}}>em uma frase.</span></div><div style={{height: 12, width: '80%', background: '#E4E6EC', borderRadius: 6, marginTop: 16}} /><div style={{height: 12, width: '60%', background: '#E4E6EC', borderRadius: 6, marginTop: 10}} /></div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: '0 22px', outline: on(1) > 0.05 ? `4px solid ${b.ac}` : undefined, outlineOffset: 6, borderRadius: 8}}>{[0, 1, 2, 3].map((i) => { const kk = P(t, key[1] + i * 0.1, key[1] + 0.35 + i * 0.1, E.back); return <div key={i} style={{height: 150, borderRadius: 14, background: `linear-gradient(${30 + i * 60}deg, ${['#1F3B8F', '#6E9BFF', '#0B1230', '#2F6BFF'][i]}, ${['#8FB0FF', '#1F3B8F', '#2F6BFF', '#AFC6FF'][i]})`, transform: `scale(${lerp(0.85, 1, Math.min(1, kk))})`, opacity: 0.35 + 0.65 * cl(kk)}} />; })}</div>
        <div style={{margin: '26px 22px', padding: '22px 0', borderRadius: 999, background: '#25D366', color: '#fff', textAlign: 'center', fontWeight: 900, fontSize: 26, boxShadow: on(2) > 0.05 ? `0 0 0 ${8 + Math.sin(t * 8) * 4}px rgba(37,211,102,.3)` : undefined, transform: `scale(${1 + on(2) * 0.05 - (t > key[2] + 1.0 && t < key[2] + 1.15 ? 0.06 : 0)})`}}>Chamar no WhatsApp</div>
      </div>}
    </Phone>}
    {b.k === 'stud' && <Tap t={t} at={key[2] + 1.0} x={660} y={1335} />}
    {b.k === 'surg' && <>
      <div style={{position: 'absolute', left: 140, top: 250, width: 800, height: 1100, zIndex: 30, borderRadius: 44, overflow: 'hidden', transform: `perspective(2000px) rotateY(${lerp(24, -6, k)}deg) rotateX(6deg) scale(${lerp(0.9, 1, k)})`, boxShadow: `0 60px 120px -20px rgba(0,0,0,.7), 0 0 120px ${b.glow}`, border: '2px solid rgba(255,255,255,.2)'}}>
        <Img src={staticFile('edit/f0.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.15 - lt * 0.02})`, objectPosition: '50% 60%'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 50%, rgba(23,17,12,.75) 100%)'}} />
      </div>
      <Abs style={{left: 0, right: 0, top: 1060, zIndex: 70, textAlign: 'center', fontFamily: FD, fontWeight: 900, fontSize: 230, letterSpacing: '-0.06em', color: '#fff', textShadow: `0 0 50px ${b.ac}`, opacity: on(1) > 0.02 ? cl(on(1) * 2) * (1 - P(t, key[2], key[2] + 0.3)) : 0}}>{Math.round(160 * E.out(cl((t - key[1]) / 1.0)))}<span style={{fontSize: 110}}> kg</span></Abs>
    </>}
    {lab.map((l, i) => <Chip key={i} t={t} at={key[i] - 0.05} b={b} text={l} x={st ? [30, 30, 30][i] : [100, 340, 120][i]} y={st ? [430, 760, 1580][i] : [290, 1400, 1580][i]} rot={[-3, 2, -2][i]} />)}
  </>;
};

/* 5 — o detalhe que convence */
const Extra: React.FC<{t: number; b: Brand; tm: ReturnType<typeof mk>}> = ({t, b, tm}) => {
  const a = tm.L(4); const lt = t - a;
  if (b.k === 'cons') { const hit = tm.Wf(4, 'parado'), av = tm.Wf(4, 'avisa');
    return <>
      <DarkBg t={t} b={b} y={820} />
      <Abs style={{left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: FD, fontWeight: 900, color: '#fff', zIndex: 40}}>
        <div style={{fontSize: 360, letterSpacing: '-0.06em', lineHeight: 1, textShadow: `0 0 60px ${b.ac}`, filter: t < hit + 0.7 ? `blur(${(1 - cl((t - hit) / 0.7)) * 8}px)` : undefined, opacity: P(t, hit - 0.2, hit + 0.1)}}>{Math.round(5 * E.out(cl((t - hit) / 0.7)))}</div>
        <div style={{fontSize: 64, color: 'rgba(255,255,255,.7)', marginTop: -10, opacity: P(t, hit, hit + 0.3)}}>dias parado</div>
      </Abs>
      <Card x={90} y={lerp(-300, 980, P(t, av - 0.35, av + 0.15, E.back))} w={900} k={1} dark>
        <div style={{display: 'flex', gap: 24, alignItems: 'center'}}>
          <div style={{width: 92, height: 92, borderRadius: 26, background: b.ac, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, transform: `rotate(${Math.sin(t * 18) * 14 * (1 - P(t, av + 0.2, av + 1.2))}deg)`}}>🔔</div>
          <div style={{flex: 1, color: '#fff'}}><div style={{fontSize: 38, fontWeight: 900}}>Contato parado</div><div style={{fontSize: 27, fontWeight: 600, color: '#a3a5af', marginTop: 4}}>Proposta enviada · sem resposta</div></div>
        </div>
        <div style={{marginTop: 24, padding: '20px 0', borderRadius: 999, background: `${b.ac}22`, color: b.ac2, textAlign: 'center', fontSize: 30, fontWeight: 800}}>Ver próximo passo ➜</div>
      </Card>
      <Spoken t={t} b={b} tl={b.tl} line={4} segs={[['g', 'E quando alguém fica parado,'], ['w', 'o sistema te avisa.']]} top={1460} dark />
    </>; }
  if (b.k === 'stud') { const fast = tm.Wf(4, 'rápido'); const load = P(t, fast - 0.3, fast + 0.25, E.io);
    return <>
      <DarkBg t={t} b={b} y={760} />
      <Phone cx={540} cy={720} s={1.05} rx={10} ry={-10 + Math.sin(t) * 3} rz={-2} glow={b.glow} bg="#fff">
        <div style={{position: 'absolute', left: 0, right: 0, top: 54, height: 8, background: '#E8ECF5'}}><div style={{width: `${load * 100}%`, height: '100%', background: b.ac}} /></div>
        <div style={{opacity: P(t, fast + 0.2, fast + 0.45), padding: '90px 22px'}}><div style={{fontWeight: 900, fontSize: 38, color: b.ink, lineHeight: 1.05}}>O que você faz,<br /><span style={{color: b.ac}}>em uma frase.</span></div>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 24}}>{[0, 1, 2, 3].map((i) => <div key={i} style={{height: 140, borderRadius: 14, background: `linear-gradient(${30 + i * 60}deg, #1F3B8F, #8FB0FF)`}} />)}</div>
          <div style={{marginTop: 22, padding: '20px 0', borderRadius: 999, background: '#25D366', color: '#fff', textAlign: 'center', fontWeight: 900, fontSize: 24}}>Chamar no WhatsApp</div></div>
        {load < 1 && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{width: 70, height: 70, borderRadius: '50%', border: `8px solid #E8ECF5`, borderTopColor: b.ac, transform: `rotate(${t * 720}deg)`}} /></div>}
      </Phone>
      <Chip t={t} at={fast + 0.3} b={b} text="Carregou" x={620} y={260} rot={4} />
      <Spoken t={t} b={b} tl={b.tl} line={4} segs={[['g', 'E abre'], ['W', 'rápido no celular,'], ['g', 'que é onde seu cliente está.']]} top={1290} dark sizes={{W: 104}} />
    </>; }
  const at = ['sala', 'varanda', 'quarto'].map((w) => tm.Wf(4, w));
  return <>
    <LightBg t={t} b={b} />
    {['edit/f2.jpg', 'edit/f5.jpg', 'edit/f4.jpg'].map((src, i) => { const kk = P(t, at[i] - 0.1, at[i] + 0.4, E.back); const rot = [-7, 5, -3][i];
      return <div key={i} style={{position: 'absolute', left: [70, 560, 300][i], top: [230, 300, 640][i], width: 450, height: 600, zIndex: 30 + i, borderRadius: 28, overflow: 'hidden', border: '10px solid #fff', boxShadow: '0 40px 80px -20px rgba(60,40,20,.45)', transform: `translateY(${(1 - cl(kk)) * 300}px) rotate(${rot}deg) scale(${Math.min(1.02, kk)})`, opacity: cl(kk * 2)}}><Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>; })}
    <Spoken t={t} b={b} tl={b.tl} line={4} segs={[['s', 'Na sala, na varanda ou no quarto,'], ['g', 'ele fica'], ['B', 'bonito em qualquer canto.']]} top={1330} sizes={{s: 62, B: 92}} />
  </>;
};

/* 6 — "Agora você já sabe o que fazer." tela cheia na cor da marca */
const Now: React.FC<{t: number; b: Brand; tm: ReturnType<typeof mk>}> = ({t, b, tm}) => {
  const a = tm.L(5); const lt = t - a; const k = P(lt, 0.1, 0.9, E.out);
  const surg = b.k === 'surg';
  return <>
    <AbsoluteFill style={{background: surg ? `linear-gradient(170deg, ${b.ac}, #8C6420)` : `linear-gradient(170deg, ${b.ac}, ${b.k === 'cons' ? '#9E1B19' : '#1640B8'})`}} />
    <Abs style={{left: 540 - 500, top: 1000 - 500, width: 1000, height: 1000, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,.28) 0%, transparent 62%)'}} />
    <Spoken t={t} b={b} tl={b.tl} line={5} segs={[['w', 'Agora você já sabe'], ['W', 'o que fazer.']]} top={260} dark sizes={{w: 66, W: 130}} />
    <Phone cx={540} cy={lerp(1500, 1130, k)} s={1.0} rx={lerp(30, 6, k)} ry={Math.sin(t * 1.2) * 6} rz={0} bg="#fff">
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 200}}>
        <div style={{width: 170, height: 170, borderRadius: 42, overflow: 'hidden', background: surg ? 'linear-gradient(150deg,#FFFDF8,#EFE3CF)' : b.ac, boxShadow: `0 20px 40px -10px ${b.ac}88`, position: 'relative'}}>{surg ? <Img src={staticFile(b.icon)} style={{position: 'absolute', left: 48, top: 30, height: 110}} /> : <Img src={staticFile(b.icon)} style={{width: '100%', height: '100%', transform: b.k === 'cons' ? 'scale(1.18)' : undefined}} />}</div>
        <div style={{marginTop: 28, fontWeight: 900, fontSize: 36, color: b.ink}}>{b.name}</div>
        <div style={{marginTop: 8, fontWeight: 700, fontSize: 22, color: '#9A9CA5'}}>{b.handle}</div>
        <div style={{marginTop: 40, width: 300, padding: '22px 0', borderRadius: 999, background: b.ac, color: '#fff', textAlign: 'center', fontWeight: 900, fontSize: 28}}>{b.k === 'stud' ? 'Seguir' : b.k === 'cons' ? 'Seguir' : 'Mensagem'}</div>
      </div>
    </Phone>
  </>;
};

/* 7 — CTA branco */
const Cta: React.FC<{t: number; b: Brand; tm: ReturnType<typeof mk>}> = ({t, b, tm}) => {
  const a = tm.L(6); const lt = t - a;
  const pill = (txt: string, at: number, size: number, press?: number, done?: string) => { const kk = P(t, at, at + 0.45, E.back); const pr = press !== undefined && t >= press && t < press + 0.14; const dn = press !== undefined && done && t >= press + 0.14;
    return <div style={{display: 'inline-block', padding: `${size * 0.32}px ${size * 0.9}px`, borderRadius: 999, background: dn ? '#E9EAEE' : b.ac, color: dn ? b.ink : '#fff', fontFamily: FD, fontWeight: 900, fontSize: size, letterSpacing: '-0.02em', boxShadow: dn ? 'none' : `0 24px 50px -14px ${b.ac}aa`, transform: `scale(${Math.min(1.04, kk) * (pr ? 0.9 : 1)})`, opacity: cl(kk * 2)}}>{dn ? done : txt}</div>; };
  const logo = <div style={{width: 200, height: 200, borderRadius: 50, overflow: 'hidden', margin: '0 auto', position: 'relative', background: b.k === 'surg' ? 'linear-gradient(150deg,#FFFDF8,#EFE3CF)' : b.ac, boxShadow: `0 24px 60px -16px ${b.ac}99`, transform: `scale(${P(lt, 0, 0.5, E.back)}) rotate(${(1 - P(lt, 0, 0.6, E.out)) * -20}deg)`}}>{b.k === 'surg' ? <Img src={staticFile(b.icon)} style={{position: 'absolute', left: 56, top: 34, height: 132}} /> : <Img src={staticFile(b.icon)} style={{width: '100%', height: '100%', transform: b.k === 'cons' ? 'scale(1.18)' : undefined}} />}</div>;
  const txt = (s: string, at: number, size: number, c: string, w = 900) => <div style={{fontFamily: FD, fontWeight: w, fontSize: size, color: c, letterSpacing: '-0.03em', opacity: P(t, at - 0.05, at + 0.2), transform: `translateY(${(1 - P(t, at - 0.05, at + 0.35, E.out)) * 30}px)`}}>{s}</div>;
  let body: React.ReactNode;
  if (b.k === 'cons') { const s = tm.Wf(6, 'segue'), c = tm.Wf(6, 'chama'), d = tm.Wf(6, 'direct');
    body = <>{txt('Segue a', s, 64, '#8B8D96', 700)}<div style={{height: 22}} />{pill('@gl12.consulting', s + 0.15, 62, c - 0.25, 'Seguindo ✓')}<div style={{height: 70}} />{txt('e chama a gente no', c, 56, '#8B8D96', 700)}<div style={{height: 22}} />{pill('DIRECT ➜', d - 0.1, 96)}</>; }
  else if (b.k === 'stud') { const s = tm.Wf(6, 'segue'), c = tm.Wf(6, 'comenta'), d = tm.Wf(6, 'site');
    body = <>{txt('Segue a', s, 60, '#8B8D96', 700)}<div style={{height: 18}} />{pill('@gl12studios.tec', s + 0.15, 58, c - 0.2, 'Seguindo ✓')}<div style={{height: 80}} />{txt('Comenta', c, 120, b.ink)}<div style={{height: 22}} />{pill('SITE', d - 0.08, 150)}</>; }
  else { const c = tm.Wf(6, 'chama'), d = tm.Wf(6, 'direct');
    body = <>{txt('Chama a SurgiLar no', c, 64, '#8B8D96', 700)}<div style={{height: 26}} />{pill('DIRECT ➜', d - 0.1, 120)}<div style={{height: 70}} />{txt('@surgilar', d + 0.4, 52, b.ink, 800)}</>; }
  return <>
    <AbsoluteFill style={{background: b.light}} />
    <LightBg t={t} b={b} />
    <Abs style={{left: 0, right: 0, top: 400, textAlign: 'center', zIndex: 50}}>
      {logo}
      <div style={{fontFamily: FD, fontWeight: 900, fontSize: 52, color: b.ink, marginTop: 30, opacity: P(lt, 0.2, 0.5)}}>{b.k === 'surg' ? <Img src={staticFile('marca/surgilar-logo.png')} style={{height: 96}} /> : b.name}</div>
      <div style={{height: 110}} />
      {body}
    </Abs>
    {b.k !== 'surg' && <Tap t={t} at={(b.k === 'cons' ? tm.Wf(6, 'chama') - 0.25 : tm.Wf(6, 'comenta') - 0.2)} x={b.k === 'cons' ? 700 : 690} y={b.k === 'cons' ? 1020 : 1000} />}
  </>;
};

/* ================= montagem ================= */
const AdPro: React.FC<{k: 'cons' | 'stud' | 'surg'; sem?: boolean}> = ({k}) => {
  const t = useCurrentFrame() / FPS; const b = B[k]; const tm = mk(b.tl);
  const c = (i: number) => tm.L(i) - 0.12;
  const brandEnd = b.tl.lines[3].words.findIndex((w) => /,$/.test(w.w) || /surgilar/i.test(w.w));
  const split = tm.W(3, brandEnd + 1) - 0.1;
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <Shot t={t} a={0} b={c(1)} first><Hook t={t} b={b} tm={tm} /></Shot>
    <Shot t={t} a={c(1)} b={c(2)}><Why t={t} b={b} tm={tm} /></Shot>
    <Shot t={t} a={c(2)} b={c(3)}><Pain t={t} b={b} tm={tm} /></Shot>
    <Shot t={t} a={c(3)} b={split}><Reveal t={t} b={b} tm={tm} /></Shot>
    <Shot t={t} a={split} b={c(4)}><Show t={t} b={b} tm={tm} a={split} /></Shot>
    <Shot t={t} a={c(4)} b={c(5)}><Extra t={t} b={b} tm={tm} /></Shot>
    <Shot t={t} a={c(5)} b={c(6)}><Now t={t} b={b} tm={tm} /></Shot>
    <Shot t={t} a={c(6)} b={999} last><Cta t={t} b={b} tm={tm} /></Shot>
    <Grain />
  </AbsoluteFill>;
};
export const AdProCons: React.FC = () => <AdPro k="cons" />;
export const AdProStud: React.FC = () => <AdPro k="stud" />;
export const AdProSurg: React.FC = () => <AdPro k="surg" />;
