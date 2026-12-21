/* Lote de motions 21/12/2026 — GL12 Consulting (voz Marcos, ElevenLabs v3).
   MCPreco: "a conta do preço" · MCNum: "3 números que todo dono deveria olhar".
   Todos os valores em tela são de exemplo e vêm marcados como tal. */
import React from 'react';
import {Abs, brl, Card, Chk, cl, E, Glass, len, lerp, Neon, Note, P, pop, Say, Shell, Th, TL, Tm} from './MKit';
import tPreco from './mcpreco.json';
import tNum from './mcnum.json';

const R = '#E8322F', GREEN = '#22C55E';
const th: Th = {bg: '#0A0A0C', ink: '#fff', ac: R, mute: '#8B8D96', glow1: 'rgba(232,50,47,.30)', glow2: 'rgba(232,50,47,.12)'};
const CTA = {handle: '@gl12.consulting', logo: 'marca/gl12-consulting-logo.png', logoScale: 1.18, title: 'GL12 CONSULTING', sub: 'Planilhas · CRM · Consultoria', pressWord: 'consulting'};
export const MCPRECO_LEN = len(tPreco as TL), MCNUM_LEN = len(tNum as TL);
const TP = tPreco as TL, TN = tNum as TL;
const win = (t: number, a: number, b: number) => Math.min(P(t, a - 0.1, a + 0.05), 1 - P(t, b - 0.2, b));

/* ---------------- MCPreco ---------------- */
const P0: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const paga = tm.W(0, 'paga'), falta = tm.W(0, 'falta');
  const ok = P(t, paga, paga + 0.35, E.back); const drain = P(t, falta - 0.2, falta + 1.0, E.io);
  const ry = Math.sin(t * 1.1) * 8;
  return <>
    <Say t={t} tl={TP} line={0} segs={[['n', 'Você vende, o cliente paga,'], ['s', 'e mesmo assim'], ['h', 'falta dinheiro.']]} top={110} th={th} size={84} />
    <div style={{position: 'absolute', left: 330, top: 470, width: 420, height: 640, zIndex: 30, borderRadius: 60, background: 'linear-gradient(160deg,#2b2c33,#121318)', boxShadow: '0 60px 120px -20px rgba(0,0,0,.8), inset 0 0 0 2px rgba(255,255,255,.1)', transform: `perspective(1800px) rotateX(10deg) rotateY(${ry}deg) translateY(${(1 - cl(P(t, 0, 0.7, E.back))) * 300}px)`}}>
      <div style={{position: 'absolute', left: 34, top: 34, right: 34, height: 250, borderRadius: 24, background: ok > 0.05 ? '#0f2a1a' : '#0b0c10', border: `2px solid ${ok > 0.05 ? GREEN : 'rgba(255,255,255,.12)'}`, boxShadow: ok > 0.05 ? `0 0 40px ${GREEN}55` : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: 'Inter Display, Inter, sans-serif'}}>
        {ok < 0.05 ? <><div style={{color: '#8B8D96', fontSize: 26, fontWeight: 700}}>Aproxime o cartão</div><div style={{color: '#fff', fontSize: 60, fontWeight: 900}}>{brl(80)}</div></>
          : <><div style={{transform: `scale(${ok})`}}><Chk c={GREEN} s={86} /></div><div style={{color: GREEN, fontSize: 44, fontWeight: 900, letterSpacing: '0.06em'}}>APROVADO</div></>}
      </div>
      {Array.from({length: 12}).map((_, i) => <div key={i} style={{position: 'absolute', left: 52 + (i % 3) * 112, top: 320 + Math.floor(i / 3) * 74, width: 92, height: 56, borderRadius: 16, background: i === 11 ? GREEN : '#22232a', boxShadow: 'inset 0 -4px 0 rgba(0,0,0,.35)'}} />)}
    </div>
    <Card x={110} y={1230} w={860} h={200} ac={R} k={P(t, falta - 0.4, falta + 0.1, E.back)}>
      <div style={{position: 'absolute', left: 40, top: 30, fontSize: 30, fontWeight: 800, color: '#C9CAD1'}}>No caixa, fim do mês</div>
      <div style={{position: 'absolute', right: 40, top: 26, fontSize: 40, fontWeight: 900, color: drain > 0.6 ? R : '#fff'}}>{drain > 0.6 ? 'quase nada' : 'cheio?'}</div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 112, height: 46, borderRadius: 23, background: '#22232a', overflow: 'hidden'}}><div style={{width: `${lerp(92, 7, drain)}%`, height: '100%', borderRadius: 23, background: drain > 0.6 ? R : GREEN, boxShadow: `0 0 30px ${drain > 0.6 ? R : GREEN}`}} /></div>
    </Card>
    <Note x={110} y={1460} text="EXEMPLO ILUSTRATIVO" />
  </>;
};
const P1: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(1), erro = tm.W(1, 'erro'), sw = Math.sin((t - a) * 2.2) * 9 * Math.exp(-(t - a) * 0.5);
  const st = P(t, erro, erro + 0.3, E.out);
  return <>
    <svg width={1080} height={600} style={{position: 'absolute', left: 0, top: 0, zIndex: 20}}><line x1={540} y1={0} x2={540} y2={330} stroke="#C9CAD1" strokeWidth={4} /></svg>
    <div style={{position: 'absolute', left: 240, top: 320, width: 600, height: 760, zIndex: 30, transformOrigin: '50% 0%', transform: `rotate(${sw}deg) scale(${P(t, a - 0.1, a + 0.5, E.back)})`}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg,#f4f1ec,#d9d4cc)', clipPath: 'polygon(50% 0, 100% 16%, 100% 100%, 0 100%, 0 16%)', borderRadius: 30}} />
      <div style={{position: 'absolute', left: 270, top: 70, width: 60, height: 60, borderRadius: '50%', background: '#0A0A0C'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', fontFamily: 'Inter Display, Inter, sans-serif', fontWeight: 900, fontSize: 64, color: '#8B8D96', letterSpacing: '0.1em'}}>PREÇO</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: 'Inter Display, Inter, sans-serif', fontWeight: 900, fontSize: 150, color: '#0A0A0C', letterSpacing: '-0.05em', filter: st > 0 ? `blur(${st * 3}px)` : undefined}}>R$ ??</div>
    </div>
    {t > erro - 0.02 && <div style={{position: 'absolute', left: 200, top: 680, zIndex: 50, transform: `rotate(-12deg) scale(${lerp(2.4, 1, st)})`, opacity: st, padding: '14px 50px', border: `10px solid ${R}`, borderRadius: 24, fontFamily: 'Inter Display, Inter, sans-serif', fontWeight: 900, fontSize: 150, color: R, letterSpacing: '0.06em', textShadow: `0 0 30px ${R}`, boxShadow: `0 0 40px ${R}88, inset 0 0 30px ${R}55`}}>ERRO</div>}
    <Say t={t} tl={TP} line={1} segs={[['s', 'Às vezes o'], ['h', 'erro'], ['n', 'está no preço.']]} top={1320} th={th} size={116} />
  </>;
};
const P2: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const copia = tm.W(2, 'copia');
  const rows: [string, string][] = [['custo', 'Custo do produto'], ['taxa', 'Taxa da maquininha'], ['imposto', 'Imposto'], ['tempo', 'O seu tempo']];
  const cp = P(t, copia + 0.1, copia + 0.8, E.io);
  return <>
    <Say t={t} tl={TP} line={2} segs={[['n', 'Quem copia o preço do concorrente'], ['s', 'esquece o custo, a taxa da maquininha, o imposto e o próprio tempo.']]} top={90} th={th} size={80} />
    <Glass x={90} y={470} text={<>Concorrente <b style={{color: '#fff'}}>{brl(80)}</b></>} k={pop(t, copia - 0.2)} size={34} />
    <div style={{position: 'absolute', left: 560, top: 488, width: lerp(0, 90, cp), height: 6, background: R, zIndex: 50, boxShadow: `0 0 16px ${R}`}} />
    <Neon x={668} y={466} text={<>Você {brl(80)}</>} k={pop(t, copia + 0.6)} c={R} size={34} />
    <Card x={90} y={640} w={900} h={720} ac={R} k={P(t, tm.W(2, 'esquece') - 0.3, tm.W(2, 'esquece') + 0.3, E.back)}>
      <div style={{position: 'absolute', left: 44, top: 34, fontSize: 28, fontWeight: 800, letterSpacing: '0.16em', color: '#8B8D96'}}>O QUE FICOU DE FORA</div>
      {rows.map(([w, label], i) => { const at = tm.W(2, w); const k = P(t, at - 0.1, at + 0.35, E.back); const x = P(t, at + 0.35, at + 0.7, E.io);
        return <div key={w} style={{position: 'absolute', left: 44, right: 44, top: 110 + i * 150, height: 124, borderRadius: 24, background: '#18191f', border: `1.5px solid ${x > 0.5 ? R + '88' : 'rgba(255,255,255,.08)'}`, display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', opacity: cl(k * 2), transform: `translateX(${(1 - cl(k)) * 200}px)`}}>
          <div style={{width: 58, height: 58, borderRadius: '50%', background: R, color: '#fff', fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 24px ${R}`}}>!</div>
          <div style={{flex: 1, fontSize: 46, fontWeight: 800, position: 'relative'}}>{label}<div style={{position: 'absolute', left: 0, top: '52%', height: 6, width: `${x * 100}%`, background: R, borderRadius: 3}} /></div>
        </div>; })}
    </Card>
    <Note x={90} y={1390} text="EXEMPLO ILUSTRATIVO" />
  </>;
};
const ITENS: [string, number][] = [['Custo do produto', 40], ['Taxa da maquininha', 3.2], ['Imposto', 6], ['O seu tempo', 14.8], ['Sua margem', 16]];
const P3: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const c0 = tm.W(3, 'monta') + 0.2; const e = tm.E(3); const step = (e - c0 - 0.3) / ITENS.length;
  const tot = ITENS.reduce((s, [, v], i) => s + v * P(t, c0 + i * step, c0 + i * step + 0.4), 0);
  return <>
    <Say t={t} tl={TP} line={3} segs={[['s', 'A GL12 Consulting monta com você'], ['h', 'a conta do preço,'], ['n', 'item por item.']]} top={100} th={th} size={88} />
    <Card x={110} y={480} w={860} h={900} ac={R} k={P(t, tm.L(3), tm.L(3) + 0.6, E.back)} style={{transform: `perspective(2000px) rotateX(6deg) rotateY(${Math.sin(t) * 3}deg)`}}>
      <div style={{position: 'absolute', left: 46, top: 36, fontSize: 30, fontWeight: 800, letterSpacing: '0.16em', color: '#8B8D96'}}>A CONTA DO PREÇO</div>
      {ITENS.map(([n, v], i) => { const at = c0 + i * step; const k = P(t, at, at + 0.4, E.back); const last = i === ITENS.length - 1;
        return <div key={n} style={{position: 'absolute', left: 46, right: 46, top: 110 + i * 116, height: 96, display: 'flex', alignItems: 'center', borderBottom: '1.5px dashed rgba(255,255,255,.12)', opacity: cl(k * 2), transform: `translateY(${(1 - cl(k)) * 40}px)`}}>
          <div style={{width: 46}}><Chk c={last ? GREEN : R} s={34} /></div>
          <div style={{flex: 1, fontSize: 40, fontWeight: 700, color: '#E4E5EA'}}>{n}</div>
          <div style={{fontSize: 44, fontWeight: 900, color: last ? GREEN : '#fff', fontVariantNumeric: 'tabular-nums'}}>{brl(v)}</div>
        </div>; })}
      <div style={{position: 'absolute', left: 46, right: 46, bottom: 40, height: 140, borderRadius: 26, background: R, boxShadow: `0 0 50px ${R}88`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px'}}>
        <div style={{fontSize: 40, fontWeight: 900, letterSpacing: '0.04em'}}>PREÇO CERTO</div>
        <div style={{fontSize: 72, fontWeight: 900, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums'}}>{brl(tot)}</div>
      </div>
    </Card>
    <Note x={110} y={1410} />
  </>;
};
const P4: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(4); const k = P(t, a, a + 1.4, E.out); const r = 300, C = 2 * Math.PI * r;
  return <>
    <svg width={760} height={760} style={{position: 'absolute', left: 160, top: 300, zIndex: 30, transform: `rotate(-90deg) scale(${P(t, a - 0.1, a + 0.5, E.back)})`}}>
      <circle cx={380} cy={380} r={r} fill="none" stroke="#1d1e24" strokeWidth={46} />
      <circle cx={380} cy={380} r={r} fill="none" stroke={GREEN} strokeWidth={46} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - k * 0.82)} style={{filter: `drop-shadow(0 0 22px ${GREEN})`}} />
    </svg>
    <Abs style={{left: 0, right: 0, top: 560, textAlign: 'center', zIndex: 40, fontFamily: 'Inter Display, Inter, sans-serif', fontWeight: 900, fontSize: 150, letterSpacing: '-0.05em', color: '#fff', fontVariantNumeric: 'tabular-nums'}}>{brl(16 * k)}</Abs>
    <Abs style={{left: 0, right: 0, top: 740, textAlign: 'center', zIndex: 40, fontFamily: 'Inter Display, Inter, sans-serif', fontWeight: 800, fontSize: 42, color: GREEN}}>de lucro em cada venda</Abs>
    <Neon x={620} y={260} text="de verdade" k={pop(t, tm.W(4, 'verdade'))} c={R} size={42} rot={6} />
    <Note x={160} y={1110} />
    <Say t={t} tl={TP} line={4} segs={[['s', 'Aí você sabe'], ['n', 'quanto ganha'], ['h', 'de verdade'], ['s', 'em cada venda.']]} top={1300} th={th} size={104} />
  </>;
};
export const MCPreco: React.FC = () => <Shell tl={TP} th={th} scenes={[[0, P0], [1, P1], [2, P2], [3, P3], [4, P4]]} cta={{...CTA, call: 'PREÇO'}} />;

/* ---------------- MCNum ---------------- */
const N0: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const k = P(t, 0, 0.8, E.back); const sem = tm.W(0, 'semana'); const dias = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
  return <>
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 540 - (260 + i * 90), top: 740 - (260 + i * 90), width: (260 + i * 90) * 2, height: (260 + i * 90) * 2, borderRadius: '50%', border: `${3 - i}px dashed ${R}${['aa', '66', '33'][i]}`, zIndex: 20, transform: `rotate(${t * (i % 2 ? -18 : 24)}deg) scale(${k})`}} />)}
    <Abs style={{left: 0, right: 0, top: 420, textAlign: 'center', zIndex: 30, fontFamily: 'Inter Display, Inter, sans-serif', fontWeight: 900, fontSize: 560, lineHeight: 1, color: R, letterSpacing: '-0.06em', textShadow: `0 0 80px ${R}99`, transform: `scale(${k}) rotate(${(1 - cl(k)) * -20}deg)`}}>3</Abs>
    <Say t={t} tl={TN} line={0} segs={[['h', 'Três números'], ['n', 'que todo dono de negócio'], ['s', 'deveria olhar toda semana.']]} top={1180} th={th} size={92} />
    <div style={{position: 'absolute', left: 115, top: 1560, display: 'flex', gap: 22, zIndex: 40}}>{dias.map((d, i) => { const on = P(t, sem - 0.3 + i * 0.07, sem - 0.1 + i * 0.07, E.back);
      return <div key={i} style={{width: 98, height: 98, borderRadius: 26, background: on > 0.5 ? R : '#1a1b21', border: '1.5px solid rgba(255,255,255,.1)', color: '#fff', fontFamily: 'Inter Display, Inter, sans-serif', fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: on > 0.5 ? `0 0 30px ${R}` : undefined, transform: `scale(${lerp(1, 1.08, cl(on))})`, opacity: P(t, 0.3 + i * 0.05, 0.6 + i * 0.05)}}>{d}</div>; })}</div>
  </>;
};
const TILES: [string, string][] = [['Entrou', 'tudo que entrou no período'], ['Sobrou', 'depois de pagar tudo'], ['A receber', 'o que ainda vai entrar']];
const Tile: React.FC<{t: number; i: number; at: number; y: number; val: string; valC: string; hot: number}> = ({t, i, at, y, val, valC, hot}) => { const k = P(t, at - 0.1, at + 0.45, E.back);
  return <Card x={90} y={y} w={900} h={250} ac={R} k={k} style={{border: `1.5px solid ${hot > 0.5 ? R : 'rgba(255,255,255,.10)'}`, boxShadow: hot > 0.5 ? `0 0 60px -10px ${R}` : undefined}}>
    <div style={{position: 'absolute', left: 30, top: 30, width: 190, height: 190, borderRadius: 40, background: hot > 0.5 ? R : '#1a1b21', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: '#fff', textShadow: hot > 0.5 ? '0 0 20px #fff8' : undefined}}>{i + 1}</div>
    <div style={{position: 'absolute', left: 260, top: 54, fontSize: 62, fontWeight: 900, letterSpacing: '-0.03em'}}>{TILES[i][0]}</div>
    <div style={{position: 'absolute', left: 260, top: 140, fontSize: 30, fontWeight: 600, color: '#8B8D96'}}>{TILES[i][1]}</div>
    <div style={{position: 'absolute', right: 40, top: 64, fontSize: 84, fontWeight: 900, color: valC, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', opacity: 0.75 + Math.sin(t * 5 + i) * 0.25 * (val.includes('?') ? 1 : 0)}}>{val}</div>
  </Card>; };
const N1: React.FC<{t: number; tm: Tm}> = ({t, tm}) => <>
  {[1, 2, 3].map((l, i) => { const hot = win(t, tm.L(l), l < 3 ? tm.L(l + 1) : tm.L(4)); return <Tile key={l} t={t} i={i} at={tm.L(l)} y={260 + i * 300} val="R$ ?" valC="#5b5d66" hot={hot} />; })}
  {[1, 2, 3].map((l) => <div key={l} style={{position: 'absolute', inset: 0, opacity: win(t, tm.L(l), l < 3 ? tm.L(l + 1) - 0.1 : tm.L(4))}}>
    <Say t={t} tl={TN} line={l} segs={l === 1 ? [['s', 'Um:'], ['h', 'quanto entrou.']] : l === 2 ? [['s', 'Dois:'], ['h', 'quanto sobrou'], ['n', 'depois de pagar tudo.']] : [['s', 'Três:'], ['n', 'quanto você ainda tem'], ['h', 'pra receber.']]} top={1250} th={th} size={100} />
  </div>)}
</>;
const N2: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const m = tm.W(4, 'monta'); const flip = P(t, m, m + 0.6, E.io); const bars = [38, 52, 44, 61, 57, 72, 66];
  const vals: [number, string][] = [[18400, '#fff'], [3250, GREEN], [5900, '#fff']];
  return <>
    <Say t={t} tl={TN} line={4} segs={[['s', 'Se você não sabe responder agora,'], ['n', 'a GL12 Consulting monta'], ['h', 'esse painel'], ['n', 'pra você.']]} top={90} th={th} size={84} />
    <Card x={70} y={470} w={940} h={1000} ac={R} k={P(t, tm.L(4), tm.L(4) + 0.6, E.back)} style={{transform: `perspective(2200px) rotateX(${lerp(14, 4, flip)}deg) rotateY(${Math.sin(t * 0.9) * 3}deg)`}}>
      <div style={{position: 'absolute', left: 44, top: 34, fontSize: 30, fontWeight: 800, letterSpacing: '0.16em', color: '#8B8D96'}}>PAINEL DA SEMANA</div>
      <div style={{position: 'absolute', right: 44, top: 30, width: 18, height: 18, borderRadius: '50%', background: flip > 0.5 ? GREEN : R, boxShadow: `0 0 16px ${flip > 0.5 ? GREEN : R}`}} />
      {TILES.map(([n], i) => <div key={n} style={{position: 'absolute', left: 44 + i * 290, top: 100, width: 270, height: 230, borderRadius: 26, background: '#18191f', border: '1.5px solid rgba(255,255,255,.08)', padding: 24, boxSizing: 'border-box'}}>
        <div style={{fontSize: 28, fontWeight: 800, color: '#8B8D96'}}>{i + 1} · {n}</div>
        <div style={{marginTop: 50, fontSize: flip > 0.5 ? 48 : 64, fontWeight: 900, letterSpacing: '-0.04em', color: flip > 0.5 ? vals[i][1] : '#5b5d66', transform: `rotateX(${Math.sin(flip * Math.PI) * 80}deg)`, fontVariantNumeric: 'tabular-nums'}}>{flip > 0.5 ? brl(vals[i][0] * P(t, m + 0.3, m + 1.2)).replace(',00', '') : 'R$ ?'}</div>
      </div>)}
      <div style={{position: 'absolute', left: 44, right: 44, top: 370, bottom: 44, borderRadius: 26, background: '#18191f', border: '1.5px solid rgba(255,255,255,.08)'}}>
        <div style={{position: 'absolute', left: 30, top: 24, fontSize: 28, fontWeight: 800, color: '#8B8D96'}}>Entradas por dia</div>
        {bars.map((b, i) => { const h = b * 5.2 * P(t, m + 0.2 + i * 0.08, m + 0.8 + i * 0.08, E.back); return <div key={i} style={{position: 'absolute', left: 50 + i * 116, bottom: 40, width: 80, height: Math.max(0, h), borderRadius: 16, background: i === 5 ? R : '#2a2b33', boxShadow: i === 5 ? `0 0 30px ${R}` : undefined}} />; })}
      </div>
    </Card>
    <Note x={70} y={1500} />
  </>;
};
export const MCNum: React.FC = () => <Shell tl={TN} th={th} scenes={[[0, N0], [1, N1], [4, N2]]} cta={{...CTA, call: 'NÚMEROS'}} />;
