/* Lote de motions 21/12/2026 — SurgiLar (voz Paulo, ElevenLabs v3).
   MGLow: conjunto Puff Comfy + Puff Low (dados confirmados em docs/PRODUCTS_AND_COMMERCIAL_INFORMATION.md).
   MGMao: materiais citados no site (alumínio com solda TIG, corda náutica, fibra sintética, madeira Cumaru), feito à mão.
   Os puffs e o móvel são ilustrações (não são fotos do produto) e vêm marcados como tal. */
import React from 'react';
import {Abs, cl, E, Glass, len, lerp, Neon, Note, P, pop, Say, Shell, Th, TL, Tm} from './MKit';
import tLow from './mglow.json';
import tMao from './mgmao.json';

const GOLD = '#C9973A', CREAM = '#F6EFE4', FDs = 'Inter Display, Inter, sans-serif';
const th: Th = {bg: '#140D09', ink: CREAM, ac: GOLD, mute: '#A8968A', glow1: 'rgba(201,151,58,.30)', glow2: 'rgba(140,80,40,.22)'};
const CTA = {handle: '@surgilar', logo: 'marca/surgilar-mark.png', logoBg: CREAM, title: 'SURGILAR', sub: 'surgilar.com.br', pressWord: 'surgilar'};
export const MGLOW_LEN = len(tLow as TL), MGMAO_LEN = len(tMao as TL);
const TLw = tLow as TL, TM = tMao as TL;
const spring = (t: number, at: number, amp = 1) => { const d = t - at; return d < 0 ? 0 : amp * Math.exp(-d * 5) * Math.sin(d * 18); };

/* Puff Comfy (gota grande) e Puff Low (cilindro baixo) — ilustrações */
export const Comfy: React.FC<{x: number; y: number; w: number; sq?: number; z?: number}> = ({x, y, w, sq = 0, z = 30}) => <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.86, width: w, height: w * 0.86, zIndex: z, transformOrigin: '50% 100%', transform: `scale(${1 + sq * 0.12}, ${1 - sq * 0.16})`}}>
  <div style={{position: 'absolute', left: -w * 0.05, right: -w * 0.05, bottom: -w * 0.06, height: w * 0.14, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.6), transparent)'}} />
  <svg viewBox="0 0 600 520" width={w} height={w * 0.86} style={{position: 'absolute', inset: 0}}>
    <defs><radialGradient id="cg" cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#E9C79B" /><stop offset=".55" stopColor="#B88555" /><stop offset="1" stopColor="#6E4A2C" /></radialGradient></defs>
    <path d="M300 10 C380 10 420 120 470 220 C540 340 600 420 600 470 C600 510 560 520 300 520 C40 520 0 510 0 470 C0 420 60 340 130 220 C180 120 220 10 300 10 Z" fill="url(#cg)" />
    <path d="M300 30 C300 200 280 380 300 515" stroke="rgba(60,35,20,.35)" strokeWidth="4" fill="none" />
    <ellipse cx="220" cy="190" rx="60" ry="110" fill="rgba(255,255,255,.18)" transform="rotate(20 220 190)" />
  </svg></div>;
export const Low: React.FC<{x: number; y: number; w: number; sq?: number; z?: number}> = ({x, y, w, sq = 0, z = 31}) => { const h = w * 35 / 65, e = w * 0.28;
  return <div style={{position: 'absolute', left: x - w / 2, top: y - h - e / 2, width: w, height: h + e, zIndex: z, transformOrigin: '50% 100%', transform: `scale(${1 + sq * 0.08}, ${1 - sq * 0.12})`}}>
    <div style={{position: 'absolute', left: -w * 0.05, right: -w * 0.05, bottom: -w * 0.07, height: w * 0.16, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.6), transparent)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: e / 2, height: h, background: 'linear-gradient(90deg,#6E4A2C,#C49263 35%,#E3BE8F 50%,#B88555 70%,#5E3E24)', borderRadius: `0 0 ${w / 2}px ${w / 2}px / 0 0 ${e / 2}px ${e / 2}px`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: e, borderRadius: '50%', background: 'radial-gradient(70% 70% at 40% 40%, #F0D3AA, #B88555)', boxShadow: 'inset 0 -6px 12px rgba(80,50,25,.45)'}} />
  </div>; };
const Floor: React.FC<{y: number}> = ({y}) => <Abs style={{left: -100, right: -100, top: y, height: 2, zIndex: 20, background: `linear-gradient(90deg, transparent, ${GOLD}88, transparent)`}} />;
const Ilus: React.FC<{y?: number}> = ({y = 1300}) => <Note x={80} y={y} text="ILUSTRAÇÃO · NÃO É FOTO DO PRODUTO" />;

/* ---------------- MGLow ---------------- */
const G0: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const af = tm.W(0, 'afundar'), pes = tm.W(0, 'pés');
  const sq = cl(P(t, af, af + 0.25)) * (1 - P(t, af + 0.8, af + 1.3)) + spring(t, af + 0.8, 0.3);
  return <>
    <Floor y={1040} />
    <Comfy x={330} y={1040} w={500} sq={sq} />
    <Low x={800} y={1040} w={330} sq={spring(t, pes, 0.6)} />
    <Glass x={110} y={420} text="pra afundar" k={pop(t, af)} size={40} rot={-5} color={CREAM} />
    <Neon x={600} y={640} text="pra apoiar os pés" k={pop(t, pes)} c={GOLD} size={34} rot={4} />
    <Ilus y={1100} />
    <Say t={t} tl={TLw} line={0} segs={[['n', 'Um puff pra'], ['h', 'afundar.'], ['n', 'Outro pra'], ['h', 'apoiar os pés.']]} top={1330} th={th} size={98} />
  </>;
};
const G1: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(1), cj = tm.W(1, 'conjunto'), cf = tm.W(1, 'comfy'), lw = tm.W(1, 'low');
  const k = P(t, a, a + 0.6, E.back);
  return <>
    <Neon x={300} y={230} text="CONJUNTO" k={pop(t, cj)} c={GOLD} size={64} />
    <div style={{position: 'absolute', left: 140, top: 990, width: 800, height: 170, borderRadius: '50%', zIndex: 20, background: 'radial-gradient(closest-side, rgba(201,151,58,.35), rgba(201,151,58,.05))', border: `3px solid ${GOLD}aa`, boxShadow: `0 0 50px ${GOLD}66`, transform: `scale(${k})`}} />
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - cl(k)) * 200}px)`, opacity: cl(k * 2)}}>
      <Comfy x={400} y={1070} w={440} />
      <Low x={760} y={1090} w={280} />
    </div>
    <Glass x={170} y={500} text="Puff Comfy" k={pop(t, cf)} size={40} rot={-4} color={CREAM} />
    <Glass x={640} y={720} text="Puff Low" k={pop(t, lw)} size={40} rot={4} color={CREAM} />
    <Ilus y={1200} />
    <Say t={t} tl={TLw} line={1} segs={[['s', 'Esse é o'], ['h', 'conjunto Puff Comfy e Puff Low,'], ['s', 'da SurgiLar.']]} top={1330} th={th} size={92} />
  </>;
};
const G2: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const ag = tm.W(2, 'aguenta'), drop = P(t, ag - 0.3, ag + 0.05, E.inq); const hit = ag + 0.05;
  const sq = t > hit ? 0.55 + spring(t, hit, 0.25) : 0;
  return <>
    <Floor y={1130} />
    <Comfy x={540} y={1130} w={620} sq={sq} />
    <div style={{position: 'absolute', left: 390, top: lerp(-300, 1130 - 620 * 0.86 * (1 - 0.55 * 0.16) - 120, drop), width: 300, height: 120, zIndex: 35, borderRadius: 24, background: 'linear-gradient(180deg,#4a4b52,#1b1c21)', border: `3px solid ${GOLD}`, boxShadow: `0 20px 40px rgba(0,0,0,.6), 0 0 30px ${GOLD}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FDs, fontWeight: 900, fontSize: 56, color: GOLD, opacity: t > ag - 0.3 ? 1 : 0}}>160 kg</div>
    <Abs style={{left: 0, right: 0, top: 150, textAlign: 'center', zIndex: 40, fontFamily: FDs, fontWeight: 900, fontSize: 200, letterSpacing: '-0.05em', color: CREAM, textShadow: `0 0 50px ${GOLD}99`, fontVariantNumeric: 'tabular-nums'}}>{Math.round(160 * P(t, hit, hit + 1.0, E.out))}<span style={{fontSize: 90, color: GOLD}}> kg</span></Abs>
    <Ilus y={1190} />
    <Say t={t} tl={TLw} line={2} segs={[['n', 'O Puff Comfy'], ['s', 'aguenta até'], ['h', 'cento e sessenta quilos.']]} top={1340} th={th} size={100} />
  </>;
};
const G3: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const h35 = tm.W(3, 'trinta'), d65 = tm.W(3, 'sessenta'), ag = tm.W(3, 'aguenta');
  const W = 560, H = W * 35 / 65, e = W * 0.28, x0 = 540 - W / 2, yb = 1050, yt = yb - H - e / 2;
  const kh = P(t, h35 - 0.2, h35 + 0.4, E.io), kd = P(t, d65 - 0.2, d65 + 0.4, E.io);
  return <>
    <Floor y={yb} />
    <Low x={540} y={yb} w={W} sq={spring(t, ag + 0.2, 0.35)} />
    <div style={{position: 'absolute', left: x0 - 70, top: yb - H * kh, width: 4, height: H * kh, background: GOLD, zIndex: 40, boxShadow: `0 0 12px ${GOLD}`}} />
    <Neon x={x0 - 250} y={yb - H / 2 - 40} text="35 cm" k={pop(t, h35 + 0.2)} c={GOLD} size={40} />
    <div style={{position: 'absolute', left: x0, top: yt - 60, width: W * kd, height: 4, background: GOLD, zIndex: 40, boxShadow: `0 0 12px ${GOLD}`}} />
    <Neon x={400} y={yt - 170} text="Ø 65 cm" k={pop(t, d65 + 0.2)} c={GOLD} size={44} />
    <Glass x={330} y={1110} text={<>aguenta até <b style={{color: GOLD}}>140 kg</b></>} k={pop(t, ag)} size={46} color={CREAM} />
    <Ilus y={1240} />
    <Say t={t} tl={TLw} line={3} segs={[['n', 'O Puff Low tem'], ['h', 'trinta e cinco centímetros de altura,'], ['n', 'sessenta e cinco de diâmetro'], ['s', 'e aguenta até cento e quarenta quilos.']]} top={1330} th={th} size={74} />
  </>;
};
const G4: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(4), k = P(t, a, a + 0.8, E.out), cf = tm.W(4, 'confortável');
  return <>
    <div style={{position: 'absolute', left: 620, top: 260, width: 320, height: 460, zIndex: 15, borderRadius: 20, border: `6px solid ${GOLD}66`, background: 'linear-gradient(180deg, rgba(255,200,120,.22), rgba(255,170,90,.06))', boxShadow: '0 0 120px rgba(255,180,100,.25)', opacity: k}}><div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 6, background: `${GOLD}66`}} /><div style={{position: 'absolute', top: '50%', left: 0, right: 0, height: 6, background: `${GOLD}66`}} /></div>
    <div style={{position: 'absolute', left: 150, top: 380, width: 8, height: 720, zIndex: 16, background: '#3a2a20', opacity: k}} />
    <div style={{position: 'absolute', left: 70, top: 330, width: 170, height: 110, zIndex: 17, background: `linear-gradient(180deg,#e9d2a8,${GOLD})`, clipPath: 'polygon(20% 0,80% 0,100% 100%,0 100%)', opacity: k}} />
    <div style={{position: 'absolute', left: -80, top: 380, width: 480, height: 800, zIndex: 14, background: 'radial-gradient(closest-side, rgba(255,200,120,.35), transparent)', opacity: k * (0.85 + Math.sin(t * 3) * 0.05)}} />
    <Floor y={1100} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1100, height: 300, zIndex: 12, background: 'linear-gradient(180deg, rgba(120,80,50,.35), transparent)'}} />
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - cl(k)) * -200}px)`}}><Comfy x={430} y={1100} w={460} /><Low x={800} y={1110} w={260} /></div>
    <Neon x={330} y={150} text="o canto mais confortável" k={pop(t, cf)} c={GOLD} size={42} rot={-3} />
    <Ilus y={1170} />
    <Say t={t} tl={TLw} line={4} segs={[['n', 'Juntos, eles montam'], ['h', 'o canto mais confortável'], ['s', 'da casa.']]} top={1330} th={th} size={96} />
  </>;
};
export const MGLow: React.FC = () => <Shell tl={TLw} th={th} scenes={[[0, G0], [1, G1], [2, G2], [3, G3], [4, G4]]} cta={{...CTA, call: 'CONJUNTO'}} />;

/* ---------------- MGMao ---------------- */
const ROPE = `repeating-linear-gradient(55deg, #EADBC2 0 14px, #CDB896 14px 20px, #F5ECDD 20px 30px, #B9A07A 30px 34px)`;
const FIBRA = `repeating-linear-gradient(0deg, transparent 0 28px, rgba(0,0,0,.35) 28px 32px), repeating-linear-gradient(90deg, #5A3E2B 0 30px, #7A5636 30px 60px)`;
const WOOD = `repeating-linear-gradient(92deg, #7A3B22 0 6px, #8E4A2B 6px 18px, #6B321C 18px 22px, #9C5634 22px 40px)`;
/* cadeira em traço (frente 3/4): moldura, assento, encosto e braços */
const Chair: React.FC<{draw: number; metal: number; weave: number; wood: number; spark?: number; t: number}> = ({draw, metal, weave, wood, spark = -1, t}) => {
  const path = 'M330 820 L330 400 Q330 360 370 360 L710 360 Q750 360 750 400 L750 820 M290 820 L790 820 L790 860 L290 860 Z M300 860 L300 1040 M780 860 L780 1040 M290 640 L250 640 L250 860 M790 640 L830 640 L830 860';
  return <svg width={1080} height={1200} style={{position: 'absolute', left: 0, top: 0, zIndex: 30}}>
    <defs>
      <linearGradient id="al" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2f4f7" /><stop offset=".5" stopColor="#9aa0a8" /><stop offset="1" stopColor="#e3e6ea" /></linearGradient>
      <pattern id="wv" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#5A3E2B" /><rect x="0" y="4" width="20" height="14" rx="4" fill="#8A6442" /><rect x="20" y="22" width="20" height="14" rx="4" fill="#8A6442" /><rect x="22" y="2" width="14" height="18" rx="4" fill="#71502F" /><rect x="2" y="20" width="14" height="18" rx="4" fill="#71502F" /></pattern>
      <linearGradient id="wd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6B321C" /><stop offset=".5" stopColor="#A45A36" /><stop offset="1" stopColor="#7A3B22" /></linearGradient>
    </defs>
    <rect x={345} y={375} width={390} height={430} rx={30} fill="url(#wv)" opacity={weave} />
    <rect x={300} y={826} width={480} height={30} fill="url(#wv)" opacity={weave} />
    <rect x={238} y={622} width={110} height={30} rx={12} fill="url(#wd)" opacity={wood} transform={`translate(${(1 - wood) * -200} 0)`} />
    <rect x={732} y={622} width={110} height={30} rx={12} fill="url(#wd)" opacity={wood} transform={`translate(${(1 - wood) * 200} 0)`} />
    <path d={path} fill="none" stroke={metal > 0.05 ? 'url(#al)' : GOLD} strokeWidth={metal > 0.05 ? 22 : 8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} style={{filter: metal > 0.05 ? 'drop-shadow(0 6px 10px rgba(0,0,0,.6))' : `drop-shadow(0 0 12px ${GOLD})`}} />
    {spark >= 0 && spark < 1.2 && Array.from({length: 26}).map((_, i) => { const ang = (i / 26) * Math.PI * 2 + i; const d = spark * (120 + (i % 5) * 40); return <circle key={i} cx={330 + Math.cos(ang) * d} cy={820 + Math.sin(ang) * d * 0.7 + spark * spark * 160} r={4 - spark * 2.5} fill={i % 3 ? '#FFE9A8' : '#fff'} opacity={1 - spark / 1.2} />; })}
    {spark >= 0 && spark < 0.5 && <circle cx={330} cy={820} r={40 + Math.sin(t * 60) * 10} fill="#fff" opacity={0.85 - spark} style={{filter: 'blur(6px)'}} />}
  </svg>;
};
const H0: React.FC<{t: number; tm: Tm}> = ({t, tm}) => <>
  <Chair t={t} draw={P(t, 0.1, 2.2, E.io)} metal={0} weave={0} wood={0} />
  <Abs style={{left: 0, right: 0, top: 470, textAlign: 'center', zIndex: 35, fontFamily: FDs, fontWeight: 900, fontSize: 300, color: GOLD, textShadow: `0 0 60px ${GOLD}`, transform: `scale(${pop(t, tm.W(0, 'móvel'))})`}}>?</Abs>
  <Say t={t} tl={TM} line={0} segs={[['n', 'O que vai em um'], ['h', 'móvel SurgiLar?']]} top={1330} th={th} size={110} />
</>;
const H1: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const al = tm.W(1, 'alumínio'), so = tm.W(1, 'solda');
  return <>
    <Chair t={t} draw={1} metal={P(t, al - 0.2, al + 0.3)} weave={0} wood={0} spark={t > so ? (t - so) % 1.3 : -1} />
    <Glass x={600} y={1050} text="ALUMÍNIO" k={pop(t, al)} size={42} color={CREAM} rot={3} />
    <Neon x={90} y={1060} text="SOLDA TIG" k={pop(t, so)} c={GOLD} size={42} rot={-4} />
    <Say t={t} tl={TM} line={1} segs={[['n', 'Estrutura de'], ['h', 'alumínio'], ['n', 'com solda TIG.']]} top={1330} th={th} size={104} />
  </>;
};
const H2: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const co = tm.W(2, 'corda'), fi = tm.W(2, 'fibra');
  const sw = (k: number, bg: string, x: number, label: string, rot: number) => <div style={{position: 'absolute', left: x, top: 330, width: 430, height: 680, zIndex: 30, borderRadius: 36, background: bg, boxShadow: '0 40px 80px -20px rgba(0,0,0,.8), inset 0 0 0 2px rgba(255,255,255,.12)', opacity: cl(k * 2), transform: `perspective(1600px) rotateY(${rot * (1 - cl(k))}deg) rotate(${rot / 6}deg) translateY(${(1 - cl(k)) * 200}px) scale(${lerp(0.8, 1, Math.min(1, k))})`}}>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: -110, textAlign: 'center', fontFamily: FDs, fontWeight: 900, fontSize: 48, color: CREAM}}>{label}</div></div>;
  return <>
    {sw(P(t, co - 0.15, co + 0.4, E.back), ROPE, 80, 'corda náutica', -24)}
    {sw(P(t, fi - 0.15, fi + 0.4, E.back), FIBRA, 570, 'fibra sintética', 24)}
    <Neon x={470} y={640} text="ou" k={pop(t, tm.W(2, 'ou'))} c={GOLD} size={50} />
    <Say t={t} tl={TM} line={2} segs={[['h', 'Corda náutica'], ['n', 'ou fibra sintética.']]} top={1330} th={th} size={110} />
  </>;
};
const H3: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(3), k = P(t, a - 0.1, a + 0.5, E.back);
  return <>
    <div style={{position: 'absolute', left: 90, top: 520, width: 900, height: 300, zIndex: 30, borderRadius: 24, background: WOOD, boxShadow: '0 50px 90px -20px rgba(0,0,0,.85), inset 0 3px 0 rgba(255,255,255,.18)', transform: `perspective(1600px) rotateX(${lerp(60, 18, cl(k))}deg) translateX(${(1 - cl(k)) * 900}px)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 24, background: 'linear-gradient(180deg, rgba(255,255,255,.15), transparent 40%, rgba(0,0,0,.3))'}} /></div>
    <Glass x={380} y={900} text="Cumaru" k={pop(t, tm.W(3, 'cumaru'))} size={52} color={CREAM} />
    <Say t={t} tl={TM} line={3} segs={[['n', 'Madeira'], ['h', 'Cumaru.']]} top={1330} th={th} size={140} />
  </>;
};
const H4: React.FC<{t: number; tm: Tm}> = ({t, tm}) => {
  const a = tm.L(4), mao = tm.W(4, 'mão'), mu = tm.W(4, 'mudam');
  return <>
    <Chair t={t} draw={1} metal={1} weave={P(t, a + 0.1, a + 0.7)} wood={P(t, a + 0.4, a + 1.0, E.back)} />
    <Neon x={330} y={170} text="feito à mão" k={pop(t, mao)} c={GOLD} size={60} rot={-3} />
    <Glass x={130} y={1080} text="materiais mudam conforme o modelo" k={pop(t, mu)} size={34} color={CREAM} />
    <Note x={130} y={1190} text="ILUSTRAÇÃO" />
    <Say t={t} tl={TM} line={4} segs={[['n', 'Cada peça é'], ['h', 'feita à mão,'], ['s', 'e os materiais mudam conforme o modelo.']]} top={1330} th={th} size={100} />
  </>;
};
export const MGMao: React.FC = () => <Shell tl={TM} th={th} scenes={[[0, H0], [1, H1], [2, H2], [3, H3], [4, H4]]} cta={{...CTA, call: 'MÓVEL'}} />;
