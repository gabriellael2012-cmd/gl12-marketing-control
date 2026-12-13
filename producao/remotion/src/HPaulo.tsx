import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hpaulo.json';
import {Abs, Bokeh, Caption, Char, clamp, Cta, E, lerp, P, Phone, SANS, Scene, StatusBar, Tags, TL, useFonts} from './Story';
import {ConsLogo} from './Logos';

const tl = tlj as TL;
export const HPAULO_LEN = Math.round(tl.total * 60);
const R = '#E8322F', BK = '#111113', WINE = '#7A1424';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };
const PAULO = {skin: '#D9A27E', hair: '#8C8C8C', hairStyle: 'short' as const, shirt: '#3B4A5C', pants: '#1E1E24', seed: 6};
const FUNC = {skin: '#9A6646', hair: '#1B1210', hairStyle: 'short' as const, shirt: '#C9A227', pants: '#22283A', seed: 8};
const FUNC2 = {skin: '#E9B48C', hair: '#5A3522', hairStyle: 'short' as const, shirt: '#2E7D5B', pants: '#22283A', seed: 10};
const CONS = {skin: '#C98D66', hair: '#1B1210', hairStyle: 'curly' as const, shirt: '#111113', pants: '#1E1E24', seed: 3};

const Store: React.FC = () => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A2629 0%,#3A3336 58%,#5B4A3C 58%,#4A3B2F 100%)'}} />
  {[0, 1, 2].map((r) => <Abs key={r} style={{left: 60, top: 250 + r * 180, width: 960, height: 18, background: '#7A6A5A', borderRadius: 4, boxShadow: '0 10px 20px rgba(0,0,0,.35)'}}>
    {Array.from({length: 7}).map((_, i) => { const k = (i + r) % 3; return k === 0
      ? <div key={i} style={{position: 'absolute', left: 20 + i * 136, top: -100, width: 90, height: 100, borderRadius: '8px 8px 4px 4px', background: ['#B3262A', '#2C4A6B', '#E8E2D4'][(i + r) % 3], boxShadow: 'inset 0 -20px 0 rgba(0,0,0,.18)'}}><div style={{margin: '30px 10px', height: 26, background: '#fff', opacity: 0.8, borderRadius: 3}} /></div>
      : k === 1 ? <div key={i} style={{position: 'absolute', left: 20 + i * 136, top: -70, width: 110, height: 70}}>{[0, 1, 2].map((b) => <div key={b} style={{position: 'absolute', left: (b % 2) * 50, top: 46 - Math.floor(b / 2) * 24, width: 54, height: 22, background: '#B5562F', border: '2px solid #8A3E20'}} />)}</div>
      : <div key={i} style={{position: 'absolute', left: 20 + i * 136, top: -92, width: 100, height: 92, borderRadius: 14, background: '#C9B48F', boxShadow: 'inset 0 -14px 0 rgba(0,0,0,.15)'}}><div style={{margin: '34px 18px', fontFamily: SANS, fontWeight: 900, fontSize: 14, color: '#5B4A3C'}}>CIMENTO</div></div>; })}
  </Abs>)}
</>;
const Counter: React.FC = () => <Abs style={{left: 0, top: 960, width: 1080, height: 260, background: 'linear-gradient(180deg,#5E4634,#4A3727)', zIndex: 8}}><div style={{height: 26, background: '#7A5C44'}} /></Abs>;
const Ticket: React.FC<{t: number; at: number; x: number; y: number; n: number; late?: number; rot?: number}> = ({t, at, x, y, n, late = 999, rot = 0}) => { const k = P(t, at, at + 0.3, E.back); const lk = P(t, late, late + 0.25, (v) => v);
  return <Abs style={{left: x, top: y, width: 220, height: 150, zIndex: 20, transform: `rotate(${rot}deg) scale(${k})`, background: '#FBF6E9', borderRadius: 10, boxShadow: '0 14px 30px rgba(0,0,0,.4)', fontFamily: SANS, padding: 16, boxSizing: 'border-box'}}>
    <div style={{fontWeight: 900, fontSize: 24, color: '#333'}}>Pedido {n}</div><div style={{marginTop: 10, height: 10, width: '80%', background: '#DDD5C2', borderRadius: 5}} /><div style={{marginTop: 10, height: 10, width: '60%', background: '#DDD5C2', borderRadius: 5}} />
    {lk > 0 && <div style={{position: 'absolute', left: 10, top: 46, border: `6px solid ${R}`, borderRadius: 10, color: R, fontWeight: 900, fontSize: 30, padding: '2px 10px', transform: `rotate(-12deg) scale(${lerp(2, 1, lk)})`, opacity: lk, background: 'rgba(251,246,233,.85)'}}>ATRASADO</div>}
  </Abs>; };
const Badge: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => { const k = P(t, at, at + 0.35, E.back); return <Abs style={{left: x, top: y, zIndex: 30, transform: `scale(${k}) rotate(-6deg)`, background: '#fff', borderRadius: 16, padding: '10px 22px', fontFamily: SANS, fontWeight: 900, fontSize: 34, color: BK, boxShadow: '0 14px 30px rgba(0,0,0,.4)'}}>NOVO 👋</Abs>; };
const Calendar: React.FC<{t: number; a: number}> = ({t, a}) => { const flips = Math.min(3, Math.floor(Math.max(0, t - a) / 0.45)); const k = ((t - a) % 0.45) / 0.45;
  return <Abs style={{left: 330, top: 20, width: 420, height: 360, zIndex: 30, fontFamily: SANS, transform: 'scale(.85)', transformOrigin: '50% 0%'}}>
    <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 24, boxShadow: '0 30px 60px rgba(0,0,0,.5)', overflow: 'hidden'}}><div style={{height: 90, background: R, color: '#fff', fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '0.06em'}}>SEMANA {1 + flips}</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8, padding: 20}}>{Array.from({length: 21}).map((_, i) => <div key={i} style={{height: 50, borderRadius: 8, background: i < (flips + 1) * 7 ? '#FCE8E6' : '#F2F2F2'}} />)}</div></div>
    {flips < 3 && t > a && <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: 90, background: R, borderRadius: '24px 24px 0 0', transformOrigin: '50% 0%', transform: `rotateX(${k * 180}deg)`, opacity: 1 - k}} />}
  </Abs>; };
const Frag: React.FC<{t: number; at: number; x: number; y: number; rot: number; children: React.ReactNode}> = ({t, at, x, y, rot, children}) => { const k = P(t, at, at + 0.4, E.back); return <Abs style={{left: x, top: y, zIndex: 20, transform: `rotate(${rot}deg) scale(${k})`}}>{children}</Abs>; };
const WaCard: React.FC = () => <div style={{width: 340, background: '#ECE5DD', borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,.5)', fontFamily: SANS}}>
  <div style={{background: '#075E54', color: '#fff', padding: '16px 20px', fontWeight: 800, fontSize: 22}}>WhatsApp · Cliente</div>
  <div style={{margin: 14, background: '#fff', borderRadius: 14, padding: '12px 16px', fontSize: 21, fontWeight: 600}}>10 sacos de cimento pra quinta</div>
  <div style={{margin: '0 14px 16px', background: '#fff', borderRadius: 14, padding: '12px 16px', fontSize: 21, fontWeight: 600}}>e 2 latas de tinta branca</div>
</div>;
const NoteCard: React.FC = () => <div style={{width: 340, height: 300, background: '#FBF6E9', borderRadius: 12, boxShadow: '0 30px 60px rgba(0,0,0,.5)', position: 'relative', overflow: 'hidden'}}>
  {Array.from({length: 5}).map((_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 80 + i * 48, height: 2, background: '#C9DAF0'}} />)}
  <div style={{position: 'absolute', left: 24, top: 20, fontFamily: 'Caveat', fontWeight: 700, fontSize: 46, color: '#2A3A6B'}}>Pedidos</div>
  {['Sr. Jorge — tijolo', 'obra da rua 7 — areia', 'entregar sexta?'].map((l, i) => <div key={i} style={{position: 'absolute', left: 24, top: 82 + i * 48, fontFamily: 'Caveat', fontWeight: 700, fontSize: 36, color: '#3A4A7B'}}>{l}</div>)}
</div>;
const SheetCard: React.FC = () => <div style={{width: 380, background: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,.5)', fontFamily: SANS}}>
  <div style={{height: 56, background: '#F8F9FA', borderBottom: '1px solid #E3E3E3', display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', fontSize: 20, fontWeight: 700, color: '#3c4043'}}><div style={{width: 24, height: 30, borderRadius: 4, background: '#1E8E3E'}} />pedidos_v3_FINAL.xlsx</div>
  {['Pedido', '—', '—', '—'].map((c, i) => <div key={i} style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderBottom: '1px solid #eee'}}>{[0, 1, 2].map((j) => <div key={j} style={{padding: '12px 14px', fontSize: 18, fontWeight: i === 0 ? 800 : 500, background: i === 0 ? '#FCE8E6' : '#fff', color: '#444'}}>{i === 0 ? ['Pedido', 'Cliente', 'Status'][j] : '?'}</div>)}</div>)}
</div>;
const STEPS = ['Entrada', 'Separação', 'Conferência', 'Entrega'];
const Flow: React.FC<{t: number; a: number; b: number; lost?: number; fixed?: number}> = ({t, a, b, lost = 999, fixed = 0}) => {
  const k = P(t, a, b, (x) => x); const lk = P(t, lost, lost + 0.4, E.back);
  return <Abs style={{left: 90, top: 250, width: 900, height: 900, zIndex: 20, fontFamily: SANS}}>
    <div style={{position: 'absolute', left: 0, top: -70, fontWeight: 800, fontSize: 26, color: '#8a8d94', letterSpacing: '0.1em'}}>CAMINHO DO PEDIDO · exemplo</div>
    {STEPS.map((s, i) => { const on = k >= i / 3 - 0.001; const sk = P(t, a + (b - a) * (i / 3), a + (b - a) * (i / 3) + 0.3, E.back);
      return <React.Fragment key={s}>
        <div style={{position: 'absolute', left: 120, top: i * 210, width: 660, height: 130, borderRadius: 26, background: fixed ? '#fff' : '#1E1E22', border: `4px solid ${on ? R : '#333'}`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 30px', boxSizing: 'border-box', transform: `scale(${on ? sk : 0.9})`, opacity: on ? 1 : 0.2}}>
          <div style={{width: 64, height: 64, borderRadius: '50%', background: R, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 32}}>{i + 1}</div>
          <div style={{fontWeight: 900, fontSize: 46, color: fixed ? BK : '#fff'}}>{s}</div>
        </div>
        {i < 3 && <div style={{position: 'absolute', left: 446, top: i * 210 + 130, width: 8, height: 80 * clamp((k - i / 3) * 3), background: i === 0 && lk > 0 && !fixed ? 'transparent' : R, borderLeft: i === 0 && lk > 0 && !fixed ? `8px dashed ${R}` : undefined}} />}
      </React.Fragment>; })}
    {lk > 0 && !fixed && <>
      <div style={{position: 'absolute', left: 300, top: 110, width: 300, height: 140, borderRadius: '50%', border: `8px solid ${R}`, transform: `scale(${lk})`, boxShadow: `0 0 40px ${R}88`}} />
      {['WhatsApp', 'caderno', 'planilha'].map((s, i) => <div key={s} style={{position: 'absolute', left: 640 + (i % 2) * 20, top: 70 + i * 66, background: '#fff', borderRadius: 30, padding: '8px 20px', fontWeight: 800, fontSize: 26, color: BK, transform: `scale(${P(t, lost + 0.2 + i * 0.12, lost + 0.5 + i * 0.12, E.back)}) rotate(${(i - 1) * 5}deg)`}}>{s} ?</div>)}
    </>}
  </Abs>; };
const Board: React.FC<{t: number}> = ({t}) => { const cols = ['Entrada', 'Separação', 'Conferência', 'Entrega'];
  const chip = (at: number, label: string, val: string, y: number) => { const k = P(t, at, at + 0.35, E.back); return <div style={{position: 'absolute', left: 30, top: y, display: 'flex', gap: 10, alignItems: 'center', transform: `scale(${k})`, transformOrigin: '0 50%'}}><span style={{fontSize: 20, fontWeight: 800, color: '#8a8d94', width: 150}}>{label}</span><span style={{background: '#FCE8E6', color: WINE, fontWeight: 900, fontSize: 24, borderRadius: 30, padding: '6px 18px'}}>{val}</span></div>; };
  return <Abs style={{left: 100, top: 200, width: 880, height: 900, zIndex: 20, fontFamily: SANS}}>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14}}>{cols.map((c, i) => <div key={c} style={{background: '#1E1E22', borderRadius: 20, padding: 16, height: 330}}><div style={{fontWeight: 900, fontSize: 22, color: i === 1 ? R : '#fff', marginBottom: 14}}>{c}</div>{Array.from({length: 2 + (i % 2)}).map((_, j) => <div key={j} style={{height: 60, borderRadius: 12, background: i === 1 && j === 0 ? R : '#2E2E34', marginBottom: 10}} />)}</div>)}</div>
    <div style={{position: 'absolute', left: 90, top: 380, width: 780, height: 380, background: '#fff', borderRadius: 30, boxShadow: '0 40px 80px rgba(0,0,0,.6)', transform: `scale(${P(t, L(9) - 0.1, L(9) + 0.3, E.back)})`}}>
      <div style={{position: 'absolute', left: 30, top: 26, fontWeight: 900, fontSize: 38, color: BK}}>Pedido · Sr. Jorge <span style={{fontSize: 20, color: '#8a8d94', fontWeight: 700}}>exemplo</span></div>
      {chip(W(9, 'lugar'), 'Lugar', 'CRM de pedidos', 110)}
      {chip(W(9, 'responsável'), 'Responsável', 'Ana · separação', 190)}
      {chip(W(9, 'etapa'), 'Etapa', '2 de 4', 270)}
    </div>
  </Abs>; };

export const HPaulo: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(9) + 0.15;
  return <AbsoluteFill style={{background: BK, fontFamily: SANS}}>
    {/* 1 gancho */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.07]}>
      <Store />
      <Char t={t} x={80} y={330} s={0.9} {...PAULO} expr={t > W(0, 'problema') ? 'sad' : 'smile'} armR={-20} look={1} z={6} />
      <Char t={t} x={lerp(1150, 560, P(t, 0.1, W(0, 'funcionário') + 0.2))} y={340} s={0.9} {...FUNC} expr="happy" armL={-150} look={-1} z={6} />
      <Badge t={t} at={W(0, 'funcionário')} x={640} y={300} />
      <Counter />
      {[0, 1, 2].map((i) => <Ticket key={i} t={t} at={W(0, 'problema') - 0.1 + i * 0.1} x={140 + i * 270} y={1000 + (i % 2) * 20} n={101 + i} late={W(0, 'continuou') + i * 0.12} rot={(i - 1) * 5} />)}
    </Scene>
    {/* 2 loja de materiais, pedidos atrasando */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} zoom={[1.0, 1.06]}>
      <Store />
      <Char t={t} x={300} y={330} s={0.95} {...PAULO} expr={t > W(1, 'atrasando') ? 'think' : 'neutral'} armR={-30} look={0.4} z={6} />
      <Counter />
      {[0, 1, 2, 3].map((i) => <Ticket key={i} t={t} at={W(1, 'pedidos') + i * 0.12} x={70 + i * 235} y={1000 + (i % 2) * 24} n={104 + i} late={W(1, 'atrasando') + i * 0.1} rot={(i - 1.5) * 4} />)}
    </Scene>
    {/* 3 "falta gente" */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} zoom={[1.05, 1.0]}>
      <Store />
      <Char t={t} x={300} y={300} s={1.0} {...PAULO} expr="think" talk={t > L(2) && t < LE(2)} armR={-150} armL={10} look={0} z={8} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, transparent 35%, rgba(0,0,0,.6) 100%)', zIndex: 9}} />
    </Scene>
    {/* 4 contratou, semanas depois */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} zoom={[1.0, 1.05]}>
      <Store />
      <Char t={t} x={40} y={420} s={0.78} {...PAULO} expr="sad" look={1} z={6} />
      <Char t={t} x={350} y={420} s={0.78} {...FUNC} expr="neutral" look={1} z={6} />
      <Char t={t} x={lerp(1150, 680, P(t, L(3), W(3, 'contratou') + 0.5))} y={420} s={0.78} {...FUNC2} expr="neutral" look={-1} z={6} />
      <Counter />
      <Calendar t={t} a={W(3, 'semanas')} />
      {[0, 1, 2].map((i) => <Ticket key={i} t={t} at={W(3, 'pedidos') - 0.2 + i * 0.1} x={140 + i * 270} y={1010 + (i % 2) * 20} n={118 + i} late={W(3, 'atrasando') + i * 0.12} rot={(i - 1) * 5} />)}
    </Scene>
    {/* 5 WhatsApp, caderno, planilha */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} bg="#1A1718" zoom={[1.0, 1.06]}>
      <Frag t={t} at={W(4, 'whatsapp') - 0.1} x={130} y={200} rot={-6}><WaCard /></Frag>
      <Frag t={t} at={W(4, 'caderno') - 0.1} x={560} y={360} rot={5}><NoteCard /></Frag>
      <Frag t={t} at={W(4, 'planilha') - 0.1} x={200} y={720} rot={-3}><SheetCard /></Frag>
      {t > W(4, 'planilha') + 0.3 && <svg style={{position: 'absolute', left: 0, top: 0, zIndex: 15}} width={1080} height={1300}><path d="M380 420 L700 480 M760 640 L520 760 M300 760 L240 470" stroke={R} strokeWidth={6} strokeDasharray="14 14" fill="none" opacity={P(t, W(4, 'planilha') + 0.3, W(4, 'planilha') + 0.6)} /></svg>}
    </Scene>
    {/* 6 chamou a GL12 Consulting */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg={BK} zoom={[1.0, 1.06]}>
      <Bokeh t={t} n={10} color="232,50,47" />
      {(() => { const k = P(t, W(5, 'gl12') - 0.1, W(5, 'gl12') + 0.35, E.back); return <Abs style={{left: 390, top: 380, width: 300, height: 300, borderRadius: 60, overflow: 'hidden', transform: `scale(${k})`, boxShadow: `0 0 120px ${R}88`}}><ConsLogo size={300} /></Abs>; })()}
      <Abs style={{left: 0, right: 0, top: 740, textAlign: 'center', fontWeight: 900, fontSize: 80, color: '#fff', letterSpacing: '-0.02em', opacity: P(t, W(5, 'gl12'), W(5, 'gl12') + 0.3)}}>GL12 CONSULTING</Abs>
    </Scene>
    {/* 7 consultora desenha o caminho */}
    <Scene t={t} a={L(6) - 0.1} b={L(8) - 0.1} bg="#141416" zoom={[1.0, 1.05]}>
      <Flow t={t} a={W(6, 'caminho')} b={W(6, 'entrega') + 0.3} lost={W(7, 'perdia')} />
      {t > W(7, 'problema') && <Abs style={{left: 0, right: 0, top: 60, textAlign: 'center', zIndex: 40, fontWeight: 900, fontSize: 60, color: '#fff', letterSpacing: '-0.02em', transform: `scale(${P(t, W(7, 'problema'), W(7, 'problema') + 0.3, E.back)})`}}>Não era a equipe.</Abs>}
    </Scene>
    {/* 8 era o caminho do pedido */}
    <Scene t={t} a={L(8) - 0.1} b={L(9) - 0.1} bg={BK} zoom={[1.0, 1.05]}>
      <Abs style={{left: 0, right: 0, top: 480, textAlign: 'center', fontWeight: 900, fontSize: 70, color: '#fff', letterSpacing: '-0.03em', opacity: P(t, L(8), L(8) + 0.25)}}>Era o</Abs>
      <Abs style={{left: 0, right: 0, top: 570, textAlign: 'center', fontWeight: 900, fontSize: 150, color: R, letterSpacing: '-0.05em', lineHeight: 1, transform: `scale(${P(t, W(8, 'caminho'), W(8, 'caminho') + 0.35, E.back)})`, textShadow: `0 0 60px ${R}66`}}>CAMINHO<br />DO PEDIDO.</Abs>
    </Scene>
    {/* 9 cada pedido tem lugar, responsável, etapa */}
    <Scene t={t} a={L(9) - 0.1} b={ctaA} bg="#141416" zoom={[1.0, 1.05]}>
      <Bokeh t={t} n={8} color="232,50,47" />
      <Board t={t} />
      <Char t={t} x={740} y={640} s={0.42} {...PAULO} expr="smile" armR={-140} look={-1} z={30} />
    </Scene>
    <Cta t={t} a={ctaA} pressAt={W(10, 'consulting') + 0.45} callAt={W(10, 'comenta')} handle="@gl12.consulting" accent={R} bg="#0A0A0A"
      logo={<div style={{width: 300, height: 300, borderRadius: 60, overflow: 'hidden', boxShadow: `0 0 80px ${R}66`}}><ConsLogo size={300} /></div>}
      title="GL12 CONSULTING" sub="CRM · Planilhas · Consultoria" callA="Comenta" callB="DIAGNÓSTICO" callSize={118} />
    <Caption t={t} tl={tl} accent="#FF5A55" keys={['contratou', 'funcionário', 'problema', 'paulo', 'atrasando', 'gente', 'semanas', 'whatsapp', 'caderno', 'planilha', 'gl12', 'caminho', 'entrada', 'entrega', 'perdia', 'equipe', 'lugar', 'responsável', 'etapa']} hide={[10]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
