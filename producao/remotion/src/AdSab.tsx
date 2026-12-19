/* Anúncios da semana (sáb. 19/12) — padrão "anúncio com motion graphics" (docs/ROTINAS_DE_CONTEUDO.md):
   celular navegando, serviço em destaque, letras ~60% normais / 20% vidro / 20% neon, 60 fps, CTA mágico.
   Consulting: planilha financeira. Studios: edição de vídeo. Voz ElevenLabs v3 (sabcons.json / sabstud.json).
   Valores em tela são de exemplo e vêm marcados como tal. */
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, cl, E, Grain, lerp, P, Sc} from './UiKit';
import {CtaL, GlassTag, LBg, NeonTag, Phone} from './AdKit';
import tCons from './sabcons.json';
import tStud from './sabstud.json';

type TL = {total: number; lines: {start: number; dur: number; words: {w: string; s: number; e: number}[]}[]};
const FPS = 60;
export const SABCONS_LEN = Math.ceil((tCons as TL).total * FPS);
export const SABSTUD_LEN = Math.ceil((tStud as TL).total * FPS);
const FD = '"Inter Display","Inter",Helvetica,Arial,sans-serif';
const GR = '#8B8D96';

const mk = (tl: TL) => ({
  L: (i: number) => tl.lines[i].start,
  Wf: (i: number, w: string) => { const l = tl.lines[i]; const j = l.words.findIndex((x) => x.w.toLowerCase().replace(/[^a-zà-ú0-9]/g, '').startsWith(w.toLowerCase())); return l.start + (j < 0 ? 0 : l.words[j].s); },
});

/* texto falado: cada palavra entra no tempo da voz. estilos: n normal, h destaque, s pequeno cinza */
type Seg = ['n' | 'h' | 's', string];
const Say: React.FC<{t: number; tl: TL; line: number; segs: Seg[]; top: number; ink: string; ac: string; size?: number; align?: 'center' | 'left'; left?: number; width?: number}> = ({t, tl, line, segs, top, ink, ac, size = 92, align = 'center', left = 60, width = 960}) => {
  const ws = tl.lines[line].words; const st = tl.lines[line].start; let j = 0;
  return <Abs style={{left, top, width, zIndex: 60, fontFamily: FD, display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', alignItems: 'baseline', gap: `0 ${size * 0.24}px`, lineHeight: 1.04, perspective: 800}}>
    {segs.flatMap(([k, txt], si) => txt.split(' ').map((tok, ti) => {
      const at = st + (ws[Math.min(j, ws.length - 1)]?.s ?? 0) - 0.05; j++;
      const kk = P(t, at, at + 0.4, E.back); const k2 = cl(kk);
      const fs = k === 's' ? size * 0.55 : k === 'h' ? size * 1.08 : size;
      return <span key={`${si}-${ti}`} style={{display: 'inline-block', fontSize: fs, fontWeight: k === 's' ? 700 : 900, letterSpacing: k === 's' ? '-0.01em' : '-0.045em', color: k === 'h' ? ac : k === 's' ? GR : ink, opacity: cl(kk * 2.2), transform: `translateY(${(1 - k2) * fs * 0.6}px) rotateX(${(1 - k2) * -60}deg) scale(${lerp(0.88, 1, Math.min(1, kk))})`, transformOrigin: '50% 100%', filter: k2 < 1 ? `blur(${(1 - k2) * 10}px)` : undefined}}>{tok}</span>;
    }))}
  </Abs>;
};
const tag = (t: number, at: number) => P(t, at, at + 0.45, E.back);
const Exemplo: React.FC<{x: number; y: number; c?: string; text?: string}> = ({x, y, c = GR, text = 'VALORES DE EXEMPLO'}) => <Abs style={{left: x, top: y, fontFamily: FD, fontWeight: 800, fontSize: 20, letterSpacing: '0.2em', color: c, zIndex: 70}}>{text}</Abs>;
const swing = (t: number, a: number, rx0: number, ry0: number) => { const k = E.out(cl((t - a) / 1.1)); return {rx: lerp(rx0, 5, k), ry: lerp(ry0, -8, k) + Math.sin(t * 1.3) * 1.6}; };

/* ======================= GL12 CONSULTING — planilha financeira ======================= */
const R = '#E8322F', INK = '#0A0A0A', CB = '#F7F4F1', GREEN = '#139B5A';
const brl = (v: number) => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const C1: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const ent: [string, number, string][] = [['Pix recebido', 350, 'Hoje'], ['Venda no cartão', 480, 'Ontem'], ['Pix recebido', 1200, '12/12'], ['Transferência', 640, '10/12'], ['Pix recebido', 90, '08/12']];
  const fall = P(t, tm.Wf(1, 'nunca'), tm.Wf(1, 'nunca') + 0.9, E.io);
  const {rx, ry} = swing(t, 0, 18, -30);
  return <>
    <Say t={t} tl={tCons as TL} line={0} segs={[['n', 'Entrou dinheiro'], ['h', 'o mês inteiro.']]} top={110} ink={INK} ac={GREEN} size={88} />
    <Say t={t} tl={tCons as TL} line={1} segs={[['s', 'Então por que a conta'], ['h', 'nunca fecha?']]} top={1530} ink={INK} ac={R} size={110} />
    <Phone cx={540} cy={930} s={1.2} rx={rx} ry={ry} rz={-2}>
      <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: FD}}>
        <div style={{padding: '78px 26px 18px', background: INK, color: '#fff'}}>
          <div style={{fontSize: 18, fontWeight: 700, opacity: 0.6}}>Saldo do mês</div>
          <div style={{fontSize: 46, fontWeight: 900, letterSpacing: '-0.03em', color: fall > 0.05 ? R : '#fff', filter: fall > 0.05 && fall < 0.95 ? `blur(${Math.sin(fall * Math.PI) * 3}px)` : undefined}}>{fall > 0.5 ? 'R$ ?' : brl(2760)}</div>
        </div>
        <div style={{padding: '12px 22px 0', fontSize: 17, fontWeight: 800, color: GR, letterSpacing: '0.12em'}}>EXTRATO</div>
        {ent.map(([n, v, d], i) => { const k = P(t, 0.3 + i * 0.22, 0.65 + i * 0.22, E.back);
          return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '15px 22px', borderBottom: '1px solid #F0F0F2', opacity: cl(k * 2), transform: `translateX(${(1 - cl(k)) * 140}px)`}}>
            <div style={{width: 44, height: 44, borderRadius: 14, background: '#E8F6EE', color: GREEN, fontWeight: 900, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>↓</div>
            <div style={{flex: 1}}><div style={{fontWeight: 800, fontSize: 19, color: INK}}>{n}</div><div style={{fontWeight: 600, fontSize: 14, color: GR}}>{d}</div></div>
            <div style={{fontWeight: 900, fontSize: 20, color: GREEN}}>+{brl(v)}</div></div>; })}
      </div>
    </Phone>
    <GlassTag x={70} y={430} text="+ entradas o mês todo" color={GREEN} size={32} k={tag(t, 1.1)} style={{transform: `scale(${Math.min(1, tag(t, 1.1))}) rotate(-4deg)`}} />
    <NeonTag x={600} y={1330} text="não fecha" color={R} size={36} k={tag(t, tm.Wf(1, 'fecha'))} style={{transform: `scale(${Math.min(1, tag(t, tm.Wf(1, 'fecha')))}) rotate(5deg)`}} />
    <Exemplo x={70} y={1460} />
  </>;
};

const C2: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const items = [
    {w: 'pix', x: 90, y: 470, r: -7, head: 'PIX', body: '− R$ 180,00', sub: 'sem descrição'},
    {w: 'boleto', x: 560, y: 560, r: 6, head: 'BOLETO', body: '− R$ 420,00', sub: 'vence dia 20'},
    {w: 'cartão', x: 250, y: 900, r: -3, head: 'CARTÃO', body: '− R$ 95,00', sub: 'ninguém anotou'},
  ];
  return <>
    {items.map((it, i) => { const at = tm.Wf(2, it.w); const k = P(t, at - 0.1, at + 0.4, E.back); const wob = Math.sin(t * 2 + i) * 2;
      return <div key={i} style={{position: 'absolute', left: it.x, top: it.y - (1 - cl(k)) * 300, width: 430, zIndex: 30 + i, borderRadius: 30, padding: '30px 34px', boxSizing: 'border-box', fontFamily: FD, background: i === 2 ? INK : '#fff', color: i === 2 ? '#fff' : INK, boxShadow: '0 40px 70px -24px rgba(40,10,10,.4)', border: '2px solid rgba(0,0,0,.05)', transform: `rotate(${it.r + wob}deg) scale(${Math.min(1.02, k)})`, opacity: cl(k * 2)}}>
        <div style={{fontWeight: 800, fontSize: 24, letterSpacing: '0.18em', color: R}}>{it.head}</div>
        <div style={{fontWeight: 900, fontSize: 58, letterSpacing: '-0.04em', marginTop: 8}}>{it.body}</div>
        <div style={{fontWeight: 700, fontSize: 26, opacity: 0.55, marginTop: 4}}>{it.sub}</div>
        <div style={{position: 'absolute', right: -18, top: -18, width: 62, height: 62, borderRadius: '50%', background: R, color: '#fff', fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${P(t, at + 0.35, at + 0.65, E.back)})`}}>?</div>
      </div>; })}
    <NeonTag x={560} y={1240} text="ninguém anotou" color={R} size={34} k={tag(t, tm.Wf(2, 'ninguém'))} style={{transform: `scale(${Math.min(1, tag(t, tm.Wf(2, 'ninguém')))}) rotate(-4deg)`}} />
    <Say t={t} tl={tCons as TL} line={2} segs={[['n', 'Pix aqui, boleto ali,'], ['s', 'uma compra no cartão'], ['h', 'que ninguém anotou.']]} top={1400} ink={INK} ac={R} size={84} />
    <Exemplo x={90} y={1840} />
  </>;
};

const C3: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const a = tm.L(3); const d = tm.Wf(3, 'dúvida'), l = tm.Wf(3, 'lucro');
  return <>
    <Abs style={{left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: FD, fontWeight: 900, fontSize: 620, lineHeight: 1, color: R, zIndex: 30, transform: `scale(${P(t, d - 0.1, d + 0.4, E.back)}) rotate(${Math.sin(t * 3) * 4}deg)`, opacity: cl(P(t, d - 0.1, d + 0.2) * 2), textShadow: '0 30px 60px rgba(232,50,47,.35)'}}>?</Abs>
    <Abs style={{left: 0, right: 0, top: 1000, textAlign: 'center', zIndex: 40}}>
      <span style={{position: 'relative', display: 'inline-block', fontFamily: FD, fontWeight: 900, fontSize: 150, letterSpacing: '-0.05em', color: INK, opacity: P(t, l - 0.1, l + 0.2)}}>lucro<span style={{position: 'absolute', left: -10, right: -10, top: '52%', height: 16, borderRadius: 8, background: R, transformOrigin: 'left', transform: `scaleX(${P(t, l + 0.25, l + 0.55, E.io)})`}} /></span>
    </Abs>
    <Say t={t} tl={tCons as TL} line={3} segs={[['s', 'E no fim do mês sobra'], ['h', 'dúvida,'], ['n', 'não lucro.']]} top={1330} ink={INK} ac={R} size={104} />
    <GlassTag x={110} y={150} text="fim do mês" color={INK} size={34} k={tag(t, a + 0.2)} style={{transform: `scale(${Math.min(1, tag(t, a + 0.2))}) rotate(-3deg)`}} />
  </>;
};

const Sheet: React.FC<{t: number; hi: number[]; rows: [string, string, number, number, string][]; extra?: number; total?: number}> = ({t, hi, rows, extra = 0, total}) => {
  const cols = ['Data', 'Descrição', 'Entrou', 'Saiu', 'Vence'];
  const w = [110, 300, 170, 170, 150];
  const col = (c: number) => hi[c - 2] ?? 0;
  return <div style={{fontFamily: FD, background: '#fff', borderRadius: 26, overflow: 'hidden', border: '2px solid #E4E5EA', boxShadow: '0 50px 100px -30px rgba(40,10,10,.45)'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '18px 24px', background: INK, color: '#fff'}}><div style={{width: 34, height: 34, borderRadius: 8, background: R, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 20}}>▦</div><div style={{fontWeight: 900, fontSize: 26}}>Planilha financeira</div><div style={{marginLeft: 'auto', fontSize: 18, fontWeight: 700, opacity: 0.6}}>GL12 Consulting</div></div>
    <div style={{display: 'flex', background: '#F4F4F6', borderBottom: '2px solid #E4E5EA'}}>{cols.map((c, i) => <div key={c} style={{width: w[i], padding: '14px 14px', fontWeight: 900, fontSize: 20, color: i >= 2 && col(i) > 0.05 ? '#fff' : '#555', background: i >= 2 && col(i) > 0.05 ? [GREEN, R, INK][i - 2] : undefined, opacity: i >= 2 ? 1 : 1}}>{c}</div>)}</div>
    {rows.map((r, ri) => { const k = ri === rows.length - 1 && extra ? extra : 1;
      return <div key={ri} style={{display: 'flex', borderBottom: '1px solid #EEE', opacity: cl(k * 2), transform: `translateX(${(1 - cl(k)) * 60}px)`, background: ri === rows.length - 1 && extra && extra < 1 ? '#FFF6F5' : undefined}}>
        {[r[0], r[1], r[2] ? brl(r[2]) : '', r[3] ? brl(r[3]) : '', r[4]].map((v, i) => <div key={i} style={{width: w[i], padding: '15px 14px', fontWeight: i === 1 ? 700 : 800, fontSize: 21, color: i === 2 ? GREEN : i === 3 ? R : INK, background: i >= 2 && col(i) > 0.05 ? `${[GREEN, R, INK][i - 2]}${Math.round(col(i) * 22).toString(16).padStart(2, '0')}` : undefined, whiteSpace: 'nowrap', overflow: 'hidden'}}>{v}</div>)}
      </div>; })}
    {total !== undefined && <div style={{display: 'flex', alignItems: 'center', padding: '20px 24px', background: '#FFF', borderTop: '3px solid ' + INK}}><div style={{fontWeight: 900, fontSize: 26, color: INK}}>Sobrou no mês</div><div style={{marginLeft: 'auto', fontWeight: 900, fontSize: 40, color: GREEN, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums'}}>{brl(total)}</div></div>}
  </div>;
};
const ROWS: [string, string, number, number, string][] = [['02/12', 'Venda balcão', 1200, 0, ''], ['05/12', 'Aluguel', 0, 1500, ''], ['08/12', 'Pix cliente', 640, 0, ''], ['10/12', 'Fornecedor', 0, 420, ''], ['20/12', 'Boleto energia', 0, 0, 'R$ 310,00'], ['28/12', 'Parcela máquina', 0, 0, 'R$ 260,00']];

const C4: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const a = tm.L(4); const k = P(t, a, a + 0.9, E.out);
  const e = tm.Wf(4, 'entrou'), s = tm.Wf(4, 'saiu'), v = tm.Wf(4, 'vencer');
  const hi = [P(t, e - 0.05, e + 0.25) , P(t, s - 0.05, s + 0.25), P(t, v - 0.05, v + 0.25)];
  return <>
    <Say t={t} tl={tCons as TL} line={4} segs={[['s', 'A planilha financeira da GL12 Consulting'], ['n', 'separa o que entrou, o que saiu'], ['h', 'e o que ainda vai vencer.']]} top={110} ink={INK} ac={R} size={72} />
    <div style={{position: 'absolute', left: 50, top: 640, width: 980, zIndex: 30, transform: `perspective(2000px) rotateX(${lerp(26, 6, k)}deg) rotateY(${lerp(-14, -3, k) + Math.sin(t) * 1.2}deg) translateY(${(1 - k) * 200}px)`, opacity: cl(k * 2)}}>
      <Sheet t={t} hi={hi} rows={ROWS} />
    </div>
    <GlassTag x={80} y={1380} text="Entrou" color={GREEN} size={40} k={tag(t, e)} />
    <GlassTag x={360} y={1380} text="Saiu" color={R} size={40} k={tag(t, s)} />
    <NeonTag x={590} y={1370} text="vai vencer" color={R} size={42} k={tag(t, v)} />
    <Exemplo x={80} y={1520} text="EXEMPLO ILUSTRATIVO" />
  </>;
};

const C5: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const a = tm.L(5); const lt = t - a; const la = tm.Wf(5, 'lança'); const mo = tm.Wf(5, 'mostra');
  const typed = 'Material de escritório'; const n = Math.floor(typed.length * P(t, la - 0.1, mo - 0.2, (x) => x));
  const rows: [string, string, number, number, string][] = [...ROWS.slice(0, 4), ['19/12', typed.slice(0, n) + (n < typed.length ? '|' : ''), 0, n >= typed.length ? 180 : 0, '']];
  const tot = 1100 - 180 * P(t, mo, mo + 0.5);
  return <>
    <div style={{position: 'absolute', left: 50, top: 300, width: 980, zIndex: 30, transform: `perspective(2000px) rotateX(5deg) rotateY(${-3 + Math.sin(t) * 1.2}deg) scale(${lerp(0.96, 1, P(lt, 0, 0.6))})`}}>
      <Sheet t={t} hi={[0, 0, 0]} rows={rows} extra={P(t, la - 0.3, la)} total={tot} />
    </div>
    <NeonTag x={640} y={230} text="na hora" color={R} size={40} k={tag(t, tm.Wf(5, 'hora'))} style={{transform: `scale(${Math.min(1, tag(t, tm.Wf(5, 'hora')))}) rotate(4deg)`}} />
    <GlassTag x={90} y={230} text="você lança" color={INK} size={38} k={tag(t, la)} />
    <Say t={t} tl={tCons as TL} line={5} segs={[['s', 'Você lança, e ela mostra na hora'], ['n', 'quanto sobrou'], ['h', 'de verdade.']]} top={1240} ink={INK} ac={R} size={104} />
    <Exemplo x={90} y={1700} />
  </>;
};

export const AdSabCons: React.FC = () => {
  const t = useCurrentFrame() / FPS; const tm = mk(tCons as TL); const c = (i: number) => tm.L(i) - 0.15;
  const end = (tCons as TL).total;
  const cta = tm.L(6); const press = tm.Wf(6, 'consulting') + 0.55; const call = tm.Wf(6, 'comenta');
  return <AbsoluteFill style={{background: CB, overflow: 'hidden'}}>
    <LBg t={t} base={CB} c1="rgba(232,50,47,.16)" c2="rgba(10,10,10,.07)" dots="rgba(232,50,47,.10)" />
    <Sc t={t} a={0} b={c(2)} id="c1" first><C1 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(2)} b={c(3)} id="c2"><C2 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(3)} b={c(4)} id="c3"><C3 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(4)} b={c(5)} id="c4"><C4 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(5)} b={c(6)} id="c5"><C5 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(6)} b={end + 1} id="c6" last>
      <CtaL t={t} a={cta - 0.1} pressAt={press} callAt={call} handle="@gl12.consulting" accent={R} ink={INK} font={FD}
        logo={<div style={{width: 300, height: 300, borderRadius: 70, overflow: 'hidden', boxShadow: `0 24px 70px ${R}77`}}><Img src={staticFile('marca/gl12-consulting-logo.png')} style={{width: 300, height: 300, transform: 'scale(1.18)'}} /></div>}
        title="GL12 CONSULTING" sub="Planilhas · CRM · Consultoria" callA="Comenta" callB="PLANILHA" />
    </Sc>
    <Grain />
    <AbsoluteFill style={{background: '#fff', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.15), P(t, end - 0.35, end))}} />
  </AbsoluteFill>;
};

/* ======================= GL12 STUDIOS — edição de vídeo ======================= */
const B = '#2F6BFF', NAVY = '#0B1230', SB = '#F3F6FF';

const Clip: React.FC<{t: number; raw?: boolean; cap?: string[]; capAt?: number}> = ({t, raw, cap, capAt = 0}) => <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: raw ? 'linear-gradient(180deg,#8a8d94,#5f626a)' : `linear-gradient(160deg,#1a2a6c,${B} 55%,#7fa6ff)`, filter: raw ? 'saturate(0) contrast(.8)' : undefined}}>
  <div style={{position: 'absolute', left: '50%', top: 300, width: 190, height: 190, marginLeft: -95, borderRadius: '50%', background: raw ? '#b9bbc0' : '#FFD9B8', transform: `translateY(${Math.sin(t * 2.2) * 4}px)`}} />
  <div style={{position: 'absolute', left: '50%', top: 470, width: 330, height: 420, marginLeft: -165, borderRadius: '160px 160px 30px 30px', background: raw ? '#9fa2a8' : NAVY}} />
  {!raw && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 20%, rgba(255,255,255,.35), transparent 50%)'}} />}
  {cap && <div style={{position: 'absolute', left: 20, right: 20, top: 560, textAlign: 'center', fontFamily: FD, fontWeight: 900, fontSize: 40, lineHeight: 1.1, color: '#fff', textShadow: '0 3px 10px rgba(0,0,0,.5)'}}>{cap.map((w, i) => { const on = t >= capAt + i * 0.3; const cur = on && t < capAt + (i + 1) * 0.3; return <span key={i} style={{display: 'inline-block', margin: '0 6px', color: cur ? '#FFE14D' : '#fff', opacity: on ? 1 : 0.0, transform: `scale(${cur ? 1.12 : 1})`}}>{w}</span>; })}</div>}
</div>;

const S1: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const sw = tm.Wf(0, 'quase'); const swipe = P(t, sw, sw + 0.5, E.io); const fim = tm.Wf(0, 'fim');
  const {rx, ry} = swing(t, 0, 16, 28);
  const prog = Math.min(0.22, t * 0.09) * (1 - swipe) + swipe * 0.03;
  return <>
    <Say t={t} tl={tStud as TL} line={0} segs={[['n', 'Você grava, posta,'], ['s', 'e quase ninguém assiste'], ['h', 'até o fim.']]} top={100} ink={NAVY} ac={B} size={90} />
    <Phone cx={540} cy={1060} s={1.15} rx={rx} ry={-ry} rz={2}>
      <div style={{position: 'absolute', inset: 0, background: '#000'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${-swipe * 836}px)`}}><Clip t={t} raw /></div>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - swipe) * 836}px)`}}><Clip t={t} raw /></div>
        <div style={{position: 'absolute', left: 16, right: 16, bottom: 26, height: 6, borderRadius: 3, background: 'rgba(255,255,255,.3)'}}><div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 3, background: '#fff'}} /></div>
        <div style={{position: 'absolute', right: 18, bottom: 120, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center', color: '#fff', fontFamily: FD, fontWeight: 800, fontSize: 16}}>{['♡', '💬', '↗'].map((ic, i) => <div key={i} style={{fontSize: 34}}>{ic}</div>)}</div>
      </div>
    </Phone>
    {swipe > 0.02 && swipe < 0.98 && <Abs style={{left: 600, top: lerp(1400, 900, swipe), width: 70, height: 70, borderRadius: '50%', background: 'rgba(255,255,255,.9)', boxShadow: '0 8px 20px rgba(0,0,0,.3)', zIndex: 90}} />}
    <NeonTag x={600} y={560} text="pulou" color={B} size={40} k={tag(t, sw + 0.3)} style={{transform: `scale(${Math.min(1, tag(t, sw + 0.3))}) rotate(6deg)`}} />
    <GlassTag x={80} y={1560} text="assistiu 1 segundo" color={NAVY} size={34} k={tag(t, fim)} style={{transform: `scale(${Math.min(1, tag(t, fim))}) rotate(-3deg)`}} />
  </>;
};

const S2: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const a = tm.L(1); const k = P(t, a, a + 0.6, E.back);
  return <>
    <Abs style={{left: 340, top: 360, width: 400, height: 400, zIndex: 30, transform: `scale(${Math.min(1, k)})`, opacity: cl(k * 2)}}>
      <svg width={400} height={400} viewBox="0 0 400 400"><rect x={140} y={40} width={120} height={200} rx={60} fill={NAVY} /><path d="M100 190 a100 100 0 0 0 200 0" fill="none" stroke={NAVY} strokeWidth={18} strokeLinecap="round" /><rect x={190} y={290} width={20} height={60} fill={NAVY} /><rect x={130} y={340} width={140} height={20} rx={10} fill={NAVY} /></svg>
    </Abs>
    {[0, 1, 2].map((i) => { const p = ((t - a) * 0.8 + i / 3) % 1; return <Abs key={i} style={{left: 540 - 180 - p * 200, top: 500 - 180 - p * 200, width: 360 + p * 400, height: 360 + p * 400, borderRadius: '50%', border: `4px solid ${B}`, opacity: (1 - p) * 0.35 * cl((t - a) * 2), zIndex: 20}} />; })}
    <GlassTag x={110} y={880} text="seu conteúdo ✓" color={B} size={40} k={tag(t, tm.Wf(1, 'problema'))} style={{transform: `scale(${Math.min(1, tag(t, tm.Wf(1, 'problema')))}) rotate(-4deg)`}} />
    <Say t={t} tl={tStud as TL} line={1} segs={[['s', 'O problema quase nunca'], ['n', 'é o que você'], ['h', 'fala.']]} top={1120} ink={NAVY} ac={B} size={120} />
  </>;
};

const S3: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const a = tm.L(2); const pr = tm.Wf(2, 'primeiros'); const fica = tm.Wf(2, 'fica'), passa = tm.Wf(2, 'passa');
  const sec = Math.min(3, Math.max(0, (t - pr) * 1.6));
  const head = lerp(0, 1, cl((t - a) / 4.5));
  return <>
    <Say t={t} tl={tStud as TL} line={2} segs={[['n', 'É como o vídeo'], ['h', 'começa:'], ['s', 'nos primeiros segundos a pessoa decide se fica ou passa.']]} top={110} ink={NAVY} ac={B} size={100} />
    <Abs style={{left: 80, top: 640, width: 920, height: 150, zIndex: 30, borderRadius: 26, background: '#fff', boxShadow: '0 30px 70px -24px rgba(20,30,80,.35)', overflow: 'hidden'}}>
      {Array.from({length: 12}).map((_, i) => <div key={i} style={{position: 'absolute', left: 20 + i * 74, top: 30, width: 66, height: 90, borderRadius: 10, background: i < 2 ? B : '#DCE3F5', opacity: i < 2 ? 1 : 0.8}} />)}
      <div style={{position: 'absolute', left: 14, top: 18, width: 158 * P(t, pr - 0.1, pr + 0.4), height: 114, borderRadius: 14, border: `5px solid ${B}`, boxShadow: `0 0 30px ${B}`}} />
      <div style={{position: 'absolute', left: 20 + head * 880, top: 0, width: 5, height: 150, background: '#FF3B5C'}} />
    </Abs>
    <Abs style={{left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: FD, fontWeight: 900, fontSize: 210, letterSpacing: '-0.05em', color: B, zIndex: 40, fontVariantNumeric: 'tabular-nums', opacity: P(t, pr - 0.1, pr + 0.2), textShadow: `0 20px 50px ${B}55`}}>{sec.toFixed(1).replace('.', ',')}<span style={{fontSize: 90}}> s</span></Abs>
    <NeonTag x={100} y={1170} text="primeiros segundos" color={B} size={38} k={tag(t, pr)} />
    <div style={{position: 'absolute', left: 150, top: 1330, display: 'flex', gap: 60, zIndex: 50, fontFamily: FD}}>
      {[['Fica ✓', fica, B, '#fff'], ['Passa ↑', passa, '#fff', NAVY]].map(([l, at, bg, fg], i) => { const k = tag(t, at as number); return <div key={i} style={{width: 330, padding: '30px 0', borderRadius: 999, textAlign: 'center', fontWeight: 900, fontSize: 50, background: bg as string, color: fg as string, boxShadow: '0 24px 50px -16px rgba(20,30,80,.35)', border: i ? '3px solid #DCE3F5' : undefined, transform: `scale(${Math.min(1, k)})`, opacity: cl(k * 2)}}>{l}</div>; })}
    </div>
  </>;
};

const S4: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const a = tm.L(3); const lt = t - a;
  const tracks: [string, string, string][] = [['gancho', 'Gancho', '#FF3B5C'], ['legenda', 'Legenda', B], ['corte', 'Cortes', NAVY], ['som', 'Som', '#14B8A6']];
  const at = tracks.map(([w]) => tm.Wf(3, w));
  const k = P(lt, 0, 0.8, E.out);
  return <>
    <Say t={t} tl={tStud as TL} line={3} segs={[['s', 'Na GL12 Studios, a gente edita com'], ['h', 'gancho forte,'], ['n', 'legenda palavra por palavra, corte no ritmo e som que prende.']]} top={90} ink={NAVY} ac={B} size={62} />
    <Phone cx={540} cy={820} s={0.62} rx={6} ry={Math.sin(t) * 4} z={35}>
      <Clip t={t} cap={['legenda', 'palavra', 'por', 'palavra']} capAt={tm.Wf(3, 'legenda')} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: FD, fontWeight: 900, fontSize: 52, color: '#fff', opacity: P(t, at[0], at[0] + 0.3), transform: `scale(${P(t, at[0], at[0] + 0.4, E.back)})`, textShadow: '0 4px 14px rgba(0,0,0,.4)'}}>GANCHO</div>
      {t > at[2] && Math.floor((t - at[2]) * 4) % 2 === 0 && t < at[2] + 1.2 && <div style={{position: 'absolute', inset: 0, background: 'rgba(255,255,255,.25)'}} />}
    </Phone>
    <Abs style={{left: 60, top: 1150, width: 960, zIndex: 40, borderRadius: 30, background: NAVY, padding: '26px 26px 20px', boxSizing: 'border-box', fontFamily: FD, transform: `perspective(1800px) rotateX(${lerp(30, 8, k)}deg) translateY(${(1 - k) * 200}px)`, opacity: cl(k * 2), boxShadow: `0 40px 90px -20px rgba(11,18,48,.6), 0 0 60px ${B}33`}}>
      {tracks.map(([, l, c], i) => { const on = P(t, at[i] - 0.05, at[i] + 0.35, E.out);
        return <div key={l} style={{display: 'flex', alignItems: 'center', gap: 16, margin: '10px 0'}}>
          <div style={{width: 150, color: on > 0.1 ? '#fff' : '#56607e', fontWeight: 800, fontSize: 28}}>{l}</div>
          <div style={{flex: 1, height: 56, borderRadius: 12, background: '#18224a', position: 'relative', overflow: 'hidden'}}>
            {i === 3 ? <svg width={760} height={56} style={{position: 'absolute', left: 0, top: 0}}>{Array.from({length: 76}).map((_, j) => { const h = 8 + Math.abs(Math.sin(j * 0.7) * Math.cos(j * 0.23)) * 40; return <rect key={j} x={j * 10} y={28 - h / 2} width={6} height={h} rx={3} fill={c} opacity={j / 76 < on ? 1 : 0} />; })}</svg>
              : Array.from({length: i === 2 ? 9 : i === 1 ? 6 : 1}).map((_, j, arr) => <div key={j} style={{position: 'absolute', left: `${(j / arr.length) * 100}%`, width: `${(1 / arr.length) * 100 - 1}%`, top: 6, bottom: 6, borderRadius: 8, background: c, transform: `scaleX(${cl(on * arr.length - j)})`, transformOrigin: 'left'}} />)}
          </div></div>; })}
      <div style={{position: 'absolute', left: 202 + 720 * cl(lt / 7), top: 14, bottom: 14, width: 4, background: '#FF3B5C', borderRadius: 2}} />
    </Abs>
    <GlassTag x={680} y={560} text="corte no ritmo" color={NAVY} size={32} k={tag(t, at[2])} style={{transform: `scale(${Math.min(1, tag(t, at[2]))}) rotate(4deg)`}} />
    <NeonTag x={70} y={980} text="som que prende" color={B} size={34} k={tag(t, at[3])} />
  </>;
};

const S5: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const cru = tm.Wf(4, 'cru'), dev = tm.Wf(4, 'devolve'), pr = tm.Wf(4, 'pronto');
  const card = (x: number, k: number, raw: boolean, rot: number, label: string) => <div style={{position: 'absolute', left: x, top: 470, width: 400, height: 700, zIndex: 30, borderRadius: 40, overflow: 'hidden', border: '8px solid #fff', boxShadow: '0 40px 80px -24px rgba(20,30,80,.45)', transform: `rotate(${rot}deg) scale(${Math.min(1.02, k)})`, opacity: cl(k * 2)}}>
    <div style={{position: 'absolute', inset: 0, transform: 'scale(0.96)'}}><Clip t={t} raw={raw} cap={raw ? undefined : ['pronto', 'pra', 'postar']} capAt={pr} /></div>
    <div style={{position: 'absolute', left: 20, top: 20, padding: '10px 22px', borderRadius: 999, background: raw ? '#fff' : B, color: raw ? '#555' : '#fff', fontFamily: FD, fontWeight: 900, fontSize: 28}}>{label}</div>
  </div>;
  return <>
    {card(80, P(t, cru - 0.2, cru + 0.3, E.back), true, -6, 'CRU')}
    {card(600, P(t, dev - 0.1, dev + 0.4, E.back), false, 5, 'PRONTO ✓')}
    <svg width={200} height={120} viewBox="0 0 200 120" style={{position: 'absolute', left: 440, top: 760, zIndex: 40, opacity: P(t, dev - 0.3, dev)}}><path d="M10 60 H170 M130 20 L175 60 L130 100" fill="none" stroke={B} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - P(t, dev - 0.3, dev + 0.1)} /></svg>
    <Say t={t} tl={tStud as TL} line={4} segs={[['s', 'Você manda o vídeo cru,'], ['n', 'a gente devolve'], ['h', 'pronto pra postar.']]} top={1290} ink={NAVY} ac={B} size={100} />
    <GlassTag x={90} y={260} text="você grava" color={NAVY} size={36} k={tag(t, tm.L(4))} />
    <NeonTag x={650} y={260} text="a gente edita" color={B} size={36} k={tag(t, dev)} />
  </>;
};

const S6: React.FC<{t: number; tm: ReturnType<typeof mk>}> = ({t, tm}) => {
  const a = tm.L(5); const k = P(t, a - 0.1, a + 0.9, E.io);
  return <>
    <Phone cx={540} cy={lerp(980, 900, k)} s={lerp(2.6, 1.05, k)} rx={lerp(0, 6, k)} ry={Math.sin(t) * 4 * k}>
      <div style={{position: 'absolute', inset: 0, background: SB, overflow: 'hidden', fontFamily: FD}}>
        <div style={{position: 'absolute', left: 20, right: 20, top: 90, textAlign: 'center', fontWeight: 900, fontSize: 40, lineHeight: 1.05, color: NAVY, letterSpacing: '-0.04em'}}>Você grava, posta, e quase ninguém assiste <span style={{color: B}}>até o fim.</span></div>
        <div style={{position: 'absolute', left: 60, top: 300, width: 276, height: 420, borderRadius: 30, overflow: 'hidden', border: '6px solid #0b0b0f', transform: 'rotate(2deg)'}}><Clip t={t} raw /></div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 6, background: '#DCE3F5'}}><div style={{width: `${30 + (t - a) * 20}%`, height: '100%', background: B}} /></div>
      </div>
    </Phone>
    <NeonTag x={590} y={330} text="este vídeo" color={B} size={42} k={tag(t, tm.Wf(5, 'esse'))} style={{transform: `scale(${Math.min(1, tag(t, tm.Wf(5, 'esse')))}) rotate(5deg)`}} />
    <Say t={t} tl={tStud as TL} line={5} segs={[['s', 'Igual a esse que'], ['h', 'você está vendo agora.']]} top={1440} ink={NAVY} ac={B} size={100} />
  </>;
};

export const AdSabStud: React.FC = () => {
  const t = useCurrentFrame() / FPS; const tm = mk(tStud as TL); const c = (i: number) => tm.L(i) - 0.15;
  const end = (tStud as TL).total;
  const cta = tm.L(6); const press = tm.Wf(6, 'studios') + 0.5; const call = tm.Wf(6, 'comenta');
  return <AbsoluteFill style={{background: SB, overflow: 'hidden'}}>
    <LBg t={t} base={SB} c1="rgba(47,107,255,.20)" c2="rgba(47,107,255,.12)" dots="rgba(47,107,255,.12)" />
    <Sc t={t} a={0} b={c(1)} id="s1" first><S1 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(1)} b={c(2)} id="s2"><S2 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(2)} b={c(3)} id="s3"><S3 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(3)} b={c(4)} id="s4"><S4 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(4)} b={c(5)} id="s5"><S5 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(5)} b={c(6)} id="s6"><S6 t={t} tm={tm} /></Sc>
    <Sc t={t} a={c(6)} b={end + 1} id="s7" last>
      <CtaL t={t} a={cta - 0.1} pressAt={press} callAt={call} handle="@gl12studios.tec" accent={B} ink={NAVY} font={FD}
        logo={<div style={{width: 300, height: 300, borderRadius: 70, overflow: 'hidden', boxShadow: `0 24px 70px ${B}77`}}><Img src={staticFile('marca/gl12-studios-logo.png')} style={{width: 300, height: 300}} /></div>}
        title="GL12 STUDIOS" sub="Vídeos · Sites · Redes" callA="Comenta" callB="VÍDEO" />
    </Sc>
    <Grain />
    <AbsoluteFill style={{background: '#fff', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.15), P(t, end - 0.35, end))}} />
  </AbsoluteFill>;
};
