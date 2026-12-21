/* Lote de motions 21/12/2026 — GL12 Studios (voz Paulo, ElevenLabs v3).
   MSSite: "o site trabalha enquanto você dorme" · MSAgenda: "sistema sob medida / agenda online".
   Telas, nomes e horários são ilustrativos. */
import React from 'react';
import {Abs, Card, Chk, cl, DPhone, E, Glass, len, lerp, Neon, Note, P, pop, Say, Shell, Tap, Th, TL, Tm} from './MKit';
import tSite from './mssite.json';
import tAg from './msagenda.json';

const B = '#2F6BFF', WA = '#25D366', RED = '#FF3B5C', FDs = 'Inter Display, Inter, sans-serif';
const th: Th = {bg: '#050918', ink: '#fff', ac: B, mute: '#8A93B5', glow1: 'rgba(47,107,255,.36)', glow2: 'rgba(47,107,255,.14)'};
const CTA = {handle: '@gl12studios.tec', logo: 'marca/gl12-studios-logo.png', title: 'GL12 STUDIOS', sub: 'Sites · Sistemas · Vídeos', pressWord: 'studios'};
export const MSSITE_LEN = len(tSite as TL), MSAGENDA_LEN = len(tAg as TL);
const TS = tSite as TL, TA = tAg as TL;
const typed = (t: number, a: number, b: number, s: string) => { const n = Math.floor(s.length * cl((t - a) / (b - a))); return s.slice(0, n); };

/* ---------------- MSSite ---------------- */
const Moon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <div style={{position: 'absolute', left: x, top: y, width: s, height: s, zIndex: 25}}>
  <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: '#DCE6FF', boxShadow: '0 0 80px rgba(170,195,255,.6)'}} />
  <div style={{position: 'absolute', left: s * 0.28, top: -s * 0.1, width: s, height: s, borderRadius: '50%', background: '#050918'}} /></div>;
const Search: React.FC<{q: string; cur: boolean}> = ({q, cur}) => <div style={{margin: '80px 20px 0', height: 76, borderRadius: 38, background: '#1b1f2e', display: 'flex', alignItems: 'center', padding: '0 26px', fontFamily: FDs, fontSize: 26, fontWeight: 600, color: '#fff'}}>🔍&nbsp;{q}<span style={{opacity: cur ? 1 : 0, color: B}}>|</span></div>;
const S0: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const q = 'seu serviço perto de mim'; const a = tm.W(0, 'alguém'), g = tm.W(0, 'google');
  const res = P(t, g + 0.1, g + 0.6);
  return <>
    <Moon x={60} y={150} s={120} />
    <Abs style={{left: 250, top: 90, zIndex: 30, fontFamily: FDs, fontWeight: 900, fontSize: 230, letterSpacing: '-0.04em', color: '#fff', textShadow: `0 0 30px ${B}, 0 0 80px ${B}`, opacity: P(t, 0, 0.5)}}>02<span style={{opacity: Math.floor(t * 2) % 2 ? 1 : 0.25}}>:</span>00</Abs>
    <DPhone cx={540} cy={900} s={0.95} rx={8} ry={Math.sin(t * 0.9) * 8}>
      <Search q={typed(t, a, g, q)} cur={Math.floor(t * 3) % 2 === 0} />
      {[0, 1, 2, 3].map((i) => <div key={i} style={{margin: '26px 24px 0', opacity: cl(res * 2 - i * 0.3), transform: `translateY(${(1 - res) * 30}px)`}}>
        <div style={{width: '55%', height: 18, borderRadius: 9, background: i === 0 ? B : '#2a3046'}} /><div style={{marginTop: 12, width: '90%', height: 14, borderRadius: 7, background: '#1f2436'}} /><div style={{marginTop: 8, width: '70%', height: 14, borderRadius: 7, background: '#1f2436'}} /></div>)}
    </DPhone>
    <Say t={t} tl={TS} line={0} segs={[['h', 'Duas da manhã.'], ['n', 'Alguém procura'], ['s', 'o seu serviço no Google.']]} top={1430} th={th} size={92} />
  </>;
};
const S1: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(1), sem = tm.W(1, 'site'), conc = tm.W(1, 'concorrente');
  const off = P(t, sem, sem + 0.5);
  return <>
    <Card x={90} y={330} w={900} h={300} ac={B} k={P(t, a - 0.1, a + 0.4, E.back)} style={{filter: `grayscale(${off}) brightness(${lerp(1, 0.55, off)})`}}>
      <div style={{position: 'absolute', left: 40, top: 40, fontSize: 30, fontWeight: 700, color: '#8A93B5'}}>Resultado da busca</div>
      <div style={{position: 'absolute', left: 40, top: 96, fontSize: 60, fontWeight: 900}}>Seu negócio</div>
      <div style={{position: 'absolute', left: 40, top: 186, fontSize: 34, fontWeight: 700, color: off > 0.5 ? RED : '#8A93B5'}}>{off > 0.5 ? 'Sem site. Sem informação.' : 'carregando…'}</div>
    </Card>
    <Card x={90} y={700} w={900} h={300} ac={RED} k={P(t, sem + 0.2, sem + 0.7, E.back)} style={{boxShadow: `0 0 0 3px ${RED}, 0 0 80px -10px ${RED}`}}>
      <div style={{position: 'absolute', left: 40, top: 40, fontSize: 30, fontWeight: 700, color: '#8A93B5'}}>Resultado da busca</div>
      <div style={{position: 'absolute', left: 40, top: 96, fontSize: 60, fontWeight: 900}}>Concorrente</div>
      <div style={{position: 'absolute', left: 40, top: 186, fontSize: 34, fontWeight: 700, color: '#C9D3F5'}}>Site · fotos · WhatsApp</div>
      <div style={{position: 'absolute', right: 40, top: 110, padding: '18px 34px', borderRadius: 40, background: RED, fontSize: 32, fontWeight: 900}}>Abrir</div>
    </Card>
    <Tap t={t} at={conc + 0.25} x={850} y={845} c={RED} />
    <Neon x={560} y={1060} text="cliente perdido" k={pop(t, conc + 0.4)} c={RED} size={40} rot={-4} />
    <Say t={t} tl={TS} line={1} segs={[['s', 'Se você não tem site,'], ['n', 'ele encontra'], ['h', 'o concorrente.']]} top={1330} th={th} size={104} />
  </>;
};
const S2: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const faz = tm.W(2, 'faz'), trab = tm.W(2, 'trabalhos'), wa = tm.W(2, 'whatsapp');
  const scroll = lerp(0, 380, P(t, faz - 0.2, faz + 0.5, E.io)) + lerp(0, 420, P(t, trab - 0.2, trab + 0.5, E.io));
  const pressed = t > wa + 0.25;
  return <>
    <Say t={t} tl={TS} line={2} segs={[['s', 'Com um site da GL12 Studios,'], ['n', 'ele vê o que você faz, vê seus trabalhos'], ['h', 'e chama no WhatsApp.']]} top={90} th={th} size={78} />
    <DPhone cx={540} cy={1090} s={1.0} ry={Math.sin(t * 0.8) * 6} rx={4} screen="#0b1020">
      <div style={{position: 'absolute', left: 0, right: 0, top: -scroll, fontFamily: FDs, color: '#fff'}}>
        <div style={{height: 400, background: `linear-gradient(160deg,#0b1a5c,${B})`, padding: '110px 30px 0', boxSizing: 'border-box'}}>
          <div style={{fontSize: 22, fontWeight: 700, opacity: 0.7}}>SEU NEGÓCIO</div><div style={{fontSize: 46, fontWeight: 900, lineHeight: 1.05, marginTop: 10}}>O seu serviço, explicado em 5 segundos.</div></div>
        <div style={{padding: '30px 24px'}}><div style={{fontSize: 26, fontWeight: 900, marginBottom: 18}}>O que fazemos</div>
          {['Serviço 1', 'Serviço 2', 'Serviço 3'].map((s, i) => <div key={s} style={{height: 90, borderRadius: 20, background: '#161c30', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px'}}><div style={{width: 50, height: 50, borderRadius: 14, background: [B, '#7C5CFF', '#14B8A6'][i]}} /><div style={{fontSize: 24, fontWeight: 800}}>{s}</div></div>)}</div>
        <div style={{padding: '10px 24px'}}><div style={{fontSize: 26, fontWeight: 900, marginBottom: 18}}>Trabalhos</div>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>{['#2F6BFF,#7fa6ff', '#7C5CFF,#c3b4ff', '#14B8A6,#8be8dc', '#FF8A3D,#ffd0a8'].map((g, i) => <div key={i} style={{height: 160, borderRadius: 20, background: `linear-gradient(140deg,${g})`}} />)}</div></div>
      </div>
      <div style={{position: 'absolute', left: 24, right: 24, bottom: 30, height: 86, borderRadius: 43, background: WA, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontFamily: FDs, fontWeight: 900, fontSize: 30, color: '#fff', boxShadow: `0 0 ${pressed ? 60 : 20}px ${WA}`, transform: `scale(${t > wa + 0.25 && t < wa + 0.4 ? 0.92 : 1})`}}>{pressed ? <><Chk c="#0d7a3a" s={36} /> Conversa iniciada</> : 'Chamar no WhatsApp'}</div>
    </DPhone>
    <Glass x={40} y={560} text="o que você faz" k={pop(t, faz)} size={34} rot={-4} />
    <Glass x={690} y={760} text="seus trabalhos" k={pop(t, trab)} size={34} rot={4} />
    <Tap t={t} at={wa + 0.25} x={540} y={1440} c={WA} />
    <Neon x={600} y={1560} text="WhatsApp" k={pop(t, wa + 0.3)} c={WA} size={40} rot={-3} />
  </>;
};
const S3: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(3); const k = P(t, a + 0.5, a + 1.0, E.back);
  return <>
    <Moon x={330} y={260} s={420} />
    {[0, 1, 2].map((i) => { const ph = ((t - a) * 0.6 + i / 3) % 1; return <Abs key={i} style={{left: 760 + ph * 80, top: 420 - ph * 260, zIndex: 30, fontFamily: FDs, fontWeight: 900, fontSize: 60 + i * 18, color: '#DCE6FF', opacity: Math.sin(ph * Math.PI)}}>Z</Abs>; })}
    <Card x={110} y={830} w={860} h={190} ac={WA} k={k} style={{background: 'rgba(30,34,50,.92)'}}>
      <div style={{position: 'absolute', left: 30, top: 40, width: 110, height: 110, borderRadius: 30, background: WA, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{width: 56, height: 44, borderRadius: 14, background: '#fff'}} /></div>
      <div style={{position: 'absolute', left: 170, top: 42, fontSize: 30, fontWeight: 700, color: '#8A93B5'}}>WhatsApp · 02:07</div>
      <div style={{position: 'absolute', left: 170, top: 88, fontSize: 44, fontWeight: 900}}>Nova mensagem de cliente</div>
    </Card>
    <Note x={110} y={1045} text="EXEMPLO ILUSTRATIVO" />
    <Say t={t} tl={TS} line={3} segs={[['s', 'Tudo isso'], ['h', 'enquanto você dorme.']]} top={1300} th={th} size={116} />
  </>;
};
const Gauge: React.FC<{k: number}> = ({k}) => { const r = 70, C = Math.PI * r; return <svg width={180} height={110} style={{position: 'absolute', left: 30, top: 40}}><path d="M20 100 A70 70 0 0 1 160 100" fill="none" stroke="#1f2640" strokeWidth={18} strokeLinecap="round" /><path d="M20 100 A70 70 0 0 1 160 100" fill="none" stroke={B} strokeWidth={18} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - k * 0.9)} /><line x1={90} y1={100} x2={90 + Math.cos(Math.PI * (1 - k * 0.9)) * 58} y2={100 - Math.sin(Math.PI * (1 - k * 0.9)) * 58} stroke="#fff" strokeWidth={8} strokeLinecap="round" /></svg>; };
const S4: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const ws = ['rápido', 'bonito', 'conversa']; const labels = ['Rápido', 'Bonito no celular', 'Feito pra virar conversa'];
  return <>
    <Say t={t} tl={TS} line={4} segs={[['h', 'Site rápido,'], ['n', 'bonito no celular'], ['s', 'e feito pra virar conversa.']]} top={110} th={th} size={92} />
    {ws.map((w, i) => { const at = tm.W(4, w); const k = P(t, at - 0.15, at + 0.35, E.back);
      return <Card key={w} x={90} y={520 + i * 310} w={900} h={270} ac={B} k={k} style={{transform: `translateX(${(1 - cl(k)) * (i % 2 ? -400 : 400)}px) rotate(${(1 - cl(k)) * (i % 2 ? -6 : 6)}deg)`}}>
        {i === 0 && <Gauge k={P(t, at, at + 0.8, E.out)} />}
        {i === 1 && <div style={{position: 'absolute', left: 80, top: 40, width: 100, height: 190, borderRadius: 22, border: `6px solid ${B}`, boxShadow: `0 0 24px ${B}`}}><div style={{margin: '30px 12px', height: 40, borderRadius: 8, background: B}} /></div>}
        {i === 2 && <><div style={{position: 'absolute', left: 40, top: 60, width: 130, height: 70, borderRadius: '30px 30px 30px 6px', background: '#1f2640'}} /><div style={{position: 'absolute', left: 90, top: 140, width: 130, height: 70, borderRadius: '30px 30px 6px 30px', background: WA, boxShadow: `0 0 24px ${WA}88`, transform: `scale(${P(t, at + 0.3, at + 0.6, E.back)})`}} /></>}
        <div style={{position: 'absolute', left: 260, top: 0, bottom: 0, right: 40, display: 'flex', alignItems: 'center', fontSize: 56, fontWeight: 900, letterSpacing: '-0.03em'}}>{labels[i]}</div>
      </Card>; })}
  </>;
};
export const MSSite: React.FC = () => <Shell tl={TS} th={th} scenes={[[0, S0], [1, S1], [2, S2], [3, S3], [4, S4]]} cta={{...CTA, call: 'SITE'}} />;

/* ---------------- MSAgenda ---------------- */
const Bub: React.FC<{me?: boolean; text: string; time: string; k: number; red?: boolean}> = ({me, text, time, k, red}) => k <= 0 ? null : <div style={{display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', margin: '14px 18px', opacity: cl(k * 2), transform: `scale(${lerp(0.6, 1, Math.min(1, k))})`, transformOrigin: me ? '100% 100%' : '0% 100%'}}>
  <div style={{maxWidth: 290, padding: '16px 20px 10px', borderRadius: me ? '24px 24px 6px 24px' : '24px 24px 24px 6px', background: me ? '#14532d' : red ? '#3a1220' : '#1f2436', border: red ? `2px solid ${RED}` : undefined, fontFamily: FDs, color: '#fff', fontSize: 26, fontWeight: 600}}>{text}<div style={{textAlign: 'right', fontSize: 17, color: '#9aa3c0', marginTop: 4}}>{time}</div></div></div>;
const ChatTop: React.FC = () => <div style={{height: 150, background: '#121729', display: 'flex', alignItems: 'flex-end', padding: '0 24px 20px', gap: 16, fontFamily: FDs, color: '#fff'}}><div style={{width: 60, height: 60, borderRadius: '50%', background: '#2a3046'}} /><div><div style={{fontSize: 26, fontWeight: 800}}>Cliente</div><div style={{fontSize: 18, color: '#8A93B5'}}>online</div></div></div>;
const A0: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const m = tm.W(0, 'manda');
  return <>
    <DPhone cx={540} cy={820} s={1.05} ry={Math.sin(t * 0.9) * 8} rx={6}>
      <ChatTop />
      {t < m && t > 0.8 && <div style={{margin: '20px 18px', display: 'flex', gap: 8}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: '50%', background: '#8A93B5', opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 6 + i))}} />)}</div>}
      <Bub text="Oi! Tem horário amanhã?" time="09:12" k={P(t, m, m + 0.4, E.back)} />
    </DPhone>
    <Glass x={600} y={280} text="09:12" k={pop(t, m + 0.2)} size={40} rot={5} />
    <Say t={t} tl={TA} line={0} segs={[['n', 'Seu cliente quer'], ['h', 'marcar um horário'], ['s', 'e manda mensagem.']]} top={1360} th={th} size={98} />
  </>;
};
const A1: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const tr = tm.W(1, 'três'), dep = tm.W(1, 'depois'), mar = tm.W(1, 'marcou'), out = tm.W(1, 'outro');
  const spin = P(t, tr - 0.1, dep + 0.2, E.io); const hh = Math.floor(lerp(9, 12, spin)); const clock = `${String(hh).padStart(2, '0')}:12`;
  return <>
    <Abs style={{left: 0, right: 0, top: 150, textAlign: 'center', zIndex: 40, fontFamily: FDs, fontWeight: 900, fontSize: 200, letterSpacing: '-0.04em', color: spin > 0.95 ? RED : '#fff', textShadow: `0 0 40px ${spin > 0.95 ? RED : B}`}}>{clock}</Abs>
    <DPhone cx={540} cy={1000} s={0.9} ry={Math.sin(t * 0.9) * 6}>
      <ChatTop />
      <Bub text="Oi! Tem horário amanhã?" time="09:12" k={1} />
      <Bub me text="Tenho sim! Que horas?" time="12:12" k={P(t, dep + 0.2, dep + 0.6, E.back)} />
      <Bub text="Ah, já marquei em outro lugar." time="12:13" k={P(t, mar, mar + 0.4, E.back)} red />
    </DPhone>
    <Neon x={560} y={1340} text="cliente perdido" k={pop(t, out)} c={RED} size={40} rot={-4} />
    <Say t={t} tl={TA} line={1} segs={[['n', 'Você responde'], ['h', 'três horas depois,'], ['s', 'e ele já marcou com outro.']]} top={1480} th={th} size={86} />
  </>;
};
const A2: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(2), med = tm.W(2, 'medida');
  const blk = (i: number) => P(t, a + 0.2 + i * 0.22, a + 0.6 + i * 0.22, E.back);
  const fly = (i: number) => ({opacity: cl(blk(i) * 2), transform: `translate(${(1 - cl(blk(i))) * [-500, 500, 0, -400, 400][i]}px, ${(1 - cl(blk(i))) * [0, 0, -500, 500, 500][i]}px) rotate(${(1 - cl(blk(i))) * 20}deg)`});
  return <>
    <div style={{position: 'absolute', left: 90, top: 330, width: 900, height: 230, zIndex: 40}}>
      <div style={{position: 'absolute', left: 0, top: 120, height: 6, width: `${P(t, med - 0.3, med + 0.4, E.io) * 100}%`, background: B, boxShadow: `0 0 20px ${B}`}} />
      {Array.from({length: 19}).map((_, i) => <div key={i} style={{position: 'absolute', left: i * 50, top: i % 2 ? 100 : 86, width: 4, height: i % 2 ? 20 : 34, background: '#8A93B5', opacity: P(t, med - 0.3 + i * 0.02, med + i * 0.02)}} />)}
    </div>
    <Neon x={320} y={240} text="sob medida" k={pop(t, med)} c={B} size={44} />
    <div style={{position: 'absolute', left: 90, top: 600, width: 900, height: 640, zIndex: 30, borderRadius: 30, border: '1.5px solid rgba(255,255,255,.12)', background: '#0c1122', boxShadow: `0 40px 100px -30px #000, 0 0 80px -30px ${B}`, overflow: 'hidden', opacity: P(t, a, a + 0.3)}}>
      <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 70, background: '#121729', ...fly(0)}}><div style={{position: 'absolute', left: 24, top: 26, display: 'flex', gap: 10}}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: '50%', background: c}} />)}</div></div>
      <div style={{position: 'absolute', left: 0, top: 70, bottom: 0, width: 200, background: '#10162a', ...fly(1)}}>{Array.from({length: 5}).map((_, i) => <div key={i} style={{margin: '26px 24px 0', height: 22, borderRadius: 11, background: i === 0 ? B : '#232a42'}} />)}</div>
      <div style={{position: 'absolute', left: 230, top: 100, right: 30, height: 150, display: 'flex', gap: 20, ...fly(2)}}>{[B, '#7C5CFF', '#14B8A6'].map((c) => <div key={c} style={{flex: 1, borderRadius: 20, background: '#151b31', borderTop: `6px solid ${c}`}} />)}</div>
      <div style={{position: 'absolute', left: 230, top: 280, right: 30, bottom: 30, borderRadius: 20, background: '#151b31', ...fly(3)}}>{Array.from({length: 6}).map((_, i) => <div key={i} style={{margin: '22px 24px 0', height: 26, borderRadius: 8, background: '#202741', width: `${[90, 70, 84, 60, 78, 66][i]}%`}} />)}</div>
    </div>
    <Say t={t} tl={TA} line={2} segs={[['s', 'A GL12 Studios faz'], ['h', 'sistemas sob medida'], ['n', 'pra sua empresa.']]} top={1340} th={th} size={100} />
  </>;
};
const DAYS = [['Seg', '21'], ['Ter', '22'], ['Qua', '23'], ['Qui', '24'], ['Sex', '25']], HRS = ['09:00', '10:30', '14:00', '15:30', '17:00', '18:30'];
const A3: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const d = tm.W(3, 'dia'), h = tm.W(3, 'horário'), c = tm.W(3, 'confirma'); const done = t > c + 0.35;
  const cx = 540, cy = 1060, s = 1.0, ox = cx - 198 * s, oy = cy - 418 * s;
  return <>
    <Say t={t} tl={TA} line={3} segs={[['s', 'Como uma'], ['h', 'agenda online:'], ['n', 'o cliente escolhe o dia, o horário e confirma sozinho.']]} top={90} th={th} size={80} />
    <DPhone cx={cx} cy={cy} s={s} screen="#0b1020">
      <div style={{fontFamily: FDs, color: '#fff'}}>
        <div style={{padding: '90px 26px 10px', fontSize: 34, fontWeight: 900}}>Agendar horário</div>
        <div style={{padding: '0 26px', fontSize: 20, color: '#8A93B5', fontWeight: 700}}>ESCOLHA O DIA</div>
        <div style={{display: 'flex', gap: 10, padding: '14px 20px'}}>{DAYS.map(([w, n], i) => { const on = i === 3 && t > d + 0.25; return <div key={n} style={{flex: 1, height: 100, borderRadius: 18, background: on ? B : '#161c30', boxShadow: on ? `0 0 24px ${B}` : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}><div style={{fontSize: 18, color: on ? '#fff' : '#8A93B5', fontWeight: 700}}>{w}</div><div style={{fontSize: 32, fontWeight: 900}}>{n}</div></div>; })}</div>
        <div style={{padding: '18px 26px 0', fontSize: 20, color: '#8A93B5', fontWeight: 700, opacity: P(t, d + 0.3, d + 0.6)}}>ESCOLHA O HORÁRIO</div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, padding: '14px 20px', opacity: P(t, d + 0.3, d + 0.6)}}>{HRS.map((x, i) => { const on = i === 2 && t > h + 0.25; return <div key={x} style={{height: 70, borderRadius: 16, background: on ? B : '#161c30', boxShadow: on ? `0 0 24px ${B}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800}}>{x}</div>; })}</div>
        <div style={{margin: '40px 20px 0', height: 90, borderRadius: 45, background: done ? WA : B, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 30, fontWeight: 900, opacity: P(t, h + 0.3, h + 0.6), boxShadow: `0 0 30px ${done ? WA : B}`}}>{done ? <><Chk c="#0d7a3a" s={36} /> Confirmado</> : 'Confirmar'}</div>
      </div>
    </DPhone>
    <Tap t={t} at={d + 0.25} x={ox + (20 + 3 * 73 + 32) * s} y={oy + 240 * s} c={B} />
    <Tap t={t} at={h + 0.25} x={ox + (20 + 2 * 127 + 55) * s} y={oy + 400 * s} c={B} />
    <Tap t={t} at={c + 0.25} x={cx} y={oy + 600 * s} c={WA} />
    <Note x={90} y={1560} text="TELA ILUSTRATIVA" />
  </>;
};
const A4: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(4), k = P(t, a + 0.1, a + 0.6, E.back);
  return <>
    <Abs style={{left: 0, right: 0, top: 250, textAlign: 'center', zIndex: 20, fontFamily: FDs, fontWeight: 300, fontSize: 220, color: 'rgba(255,255,255,.85)', letterSpacing: '-0.03em'}}>14:02</Abs>
    <Card x={80} y={620} w={920} h={240} ac={B} k={k} style={{background: 'rgba(30,36,60,.95)', transform: `translateY(${(1 - cl(k)) * -300}px)`}}>
      <div style={{position: 'absolute', left: 30, top: 50, width: 130, height: 130, borderRadius: 34, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 30px ${B}`}}><Chk c="#0d2a8a" s={64} /></div>
      <div style={{position: 'absolute', left: 190, top: 50, fontSize: 30, fontWeight: 700, color: '#8A93B5'}}>Sua agenda · agora</div>
      <div style={{position: 'absolute', left: 190, top: 96, fontSize: 50, fontWeight: 900}}>Novo agendamento</div>
      <div style={{position: 'absolute', left: 190, top: 166, fontSize: 34, fontWeight: 700, color: '#C9D3F5'}}>Qui, 24 · 14:00 · confirmado</div>
    </Card>
    <Note x={80} y={890} text="EXEMPLO ILUSTRATIVO" />
    <Say t={t} tl={TA} line={4} segs={[['n', 'Você só recebe'], ['h', 'o aviso.']]} top={1250} th={th} size={130} />
  </>;
};
export const MSAgenda: React.FC = () => <Shell tl={TA} th={th} scenes={[[0, A0], [1, A1], [2, A2], [3, A3], [4, A4]]} cta={{...CTA, call: 'SISTEMA'}} />;
