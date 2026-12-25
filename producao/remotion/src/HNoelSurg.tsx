import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hnoelsurg.json';
import {Bokeh, Caption, Char, Scene, Tags, TL, useFonts} from './Story';
import {Bubble, shake, Small, tlHelpers} from './HKit';
import {Abs, Arvore, Caixa, clamp, E, lerp, Luzes, Mamae, Neve, Noel, NoelBusto, Noite, P, rnd, SalaNatal, SANS, Treno, VERM, OURO, VERD} from './NatalKit';

/* SurgiLar — especial de Natal: ninguém perguntou o que o Papai Noel queria ganhar. O final (S se desenhando) entra depois, em natal/fim. */
const tl = tlj as TL; const {L, LE, W, len} = tlHelpers(tl); export const HNOELSURG_LEN = len; const G = '#B8892D', G2 = '#E2B95A', CREAM = '#F6EFE4', COFFEE = '#3A2A20';
export const Puff: React.FC<{x: number; y: number; s?: number; am?: number; z?: number}> = ({x, y, s = 1, am = 0, z = 8}) => <Abs style={{left: x, top: y, zIndex: z, transform: `scale(${s * (1 + am * 0.08)},${s * (1 - am * 0.12)})`, transformOrigin: '50% 100%'}}><svg width={620} height={640} viewBox="0 0 620 640" style={{overflow: 'visible'}}>
  <defs><radialGradient id="pf" cx=".38" cy=".3" r=".85"><stop offset="0" stopColor="#D9A36B" /><stop offset=".55" stopColor="#B87F49" /><stop offset="1" stopColor="#7E5029" /></radialGradient></defs>
  <ellipse cx={310} cy={628} rx={300} ry={24} fill="rgba(0,0,0,.24)" /><path d="M270 40 Q310 8 350 40 Q420 180 520 300 Q640 440 596 560 Q560 632 310 632 Q60 632 24 560 Q-20 440 100 300 Q200 180 270 40 Z" fill="url(#pf)" />
  <path d="M310 30 Q300 300 310 632 M286 40 Q170 280 120 612 M334 40 Q450 280 500 612" stroke="#6E4522" strokeWidth={6} fill="none" opacity={0.6} /><path d="M318 40 Q308 300 318 628 M294 46 Q180 284 130 612 M326 46 Q440 284 490 612" stroke="#F1CFA0" strokeWidth={3} strokeDasharray="12 9" fill="none" opacity={0.75} />
  <path d="M130 420 Q310 520 490 420 Q470 330 310 330 Q150 330 130 420 Z" fill="#6E4522" opacity={0.28} /><ellipse cx={310} cy={36} rx={34} ry={16} fill="#8E5E33" />
</svg></Abs>;
const Telhado: React.FC<{t: number}> = ({t}) => <><Noite t={t} casas={false} lua={[230, 260, 1]} chao={1700} /><Abs style={{left: 0, top: 0, zIndex: 5}}><svg width={1080} height={1920}><path d="M-60 1420 L700 700 L1180 1160 L1180 1920 L-60 1920 Z" fill="#7C3B3B" />{Array.from({length: 6}).map((_, i) => <path key={i} d={`M${-60 + i * 30} ${1500 + i * 100} L${700} ${800 + i * 110} L1180 ${1260 + i * 110}`} stroke="#672E2E" strokeWidth={10} fill="none" />)}<path d="M-60 1420 L700 700 L1180 1160 L1180 1110 L700 640 L-60 1360 Z" fill="#fff" /></svg></Abs></>;
const Chamine: React.FC = () => <svg width={420} height={760} style={{overflow: 'visible'}}><clipPath id="chm"><rect width={420} height={760} /></clipPath><rect width={420} height={760} fill="#9A4B3C" /><g clipPath="url(#chm)">{Array.from({length: 40}).map((_, i) => <rect key={i} x={(i % 4) * 108 - (Math.floor(i / 4) % 2) * 50} y={Math.floor(i / 4) * 76 + 6} width={98} height={64} fill="#AB5846" />)}</g><rect x={-40} y={-50} width={500} height={70} rx={10} fill="#7E3A2D" /><path d="M-46 -50 Q210 -110 466 -50 L466 -20 Q210 -50 -46 -20 Z" fill="#fff" /></svg>;
const Sono: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => <>{[0, 1, 2].map((i) => { const k = (t * 0.55 + i / 3) % 1; return <Abs key={i} style={{left: x + k * 150, top: y - k * 260, zIndex: 50, fontWeight: 900, fontSize: 44 + k * 60, color: COFFEE, opacity: Math.sin(k * Math.PI)}}>Z</Abs>; })}</>;

export const HNoelSurg: React.FC = () => {
  useFonts(); const t = useCurrentFrame() / 60; const s1 = W(2, 'subindo') - 0.15, s2 = W(2, 'descendo') - 0.15, s3 = W(2, 'carregando') - 0.15, fim = tl.total;
  const kg = Math.round(160 * P(t, W(6, 'cento') - 0.05, W(6, 'quilos') + 0.1, E.out)), abre = P(t, W(6, 'era') - 0.05, W(6, 'era') + 0.55, (x) => x);
  return <AbsoluteFill style={{background: '#17110C', fontFamily: SANS}}>
    {/* 0 todo mundo ganhou */}
    <Scene t={t} a={0} b={L(1) - 0.12} zoom={[1.0, 1.08]}>
      <SalaNatal t={t} arvX={320} /><Luzes t={t} y={40} arco={70} />
      <Char t={t} x={40} y={690} s={0.68} skin="#C98E6B" hair="#2B1D16" hairStyle="curly" shirt="#2F9BD6" pants="#33415E" seed={11} expr="happy" armL={150} armR={150} z={14} /><Char t={t} x={720} y={690} s={0.68} skin="#EBB78F" hair="#7A4522" hairStyle="long" shirt="#E27BA5" pants="#5b3b5b" seed={6} expr="happy" armL={150} armR={150} z={14} />
      {[[270, 1060, VERM, OURO], [440, 1110, VERD, '#ffffff'], [620, 1070, '#2F6BA8', OURO]].map(([x, y, c, f], i) => <Caixa key={i} x={x as number} y={y as number} w={190} h={160} c={c as string} f={f as string} open={P(t, W(0, 'ganhou') - 0.1 + i * 0.18, W(0, 'ganhou') + 0.7 + i * 0.18, (x) => x)} z={16} />)}
    </Scene>
    {/* 1 e o presente do Noel? */}
    <Scene t={t} a={L(1) - 0.12} b={s1} zoom={[1.0, 1.08]}>
      <Noite t={t} /><Noel t={t} x={60} y={560} s={0.94} expr="sad" look={1} z={12} />
      <Abs style={{left: 470, top: 420, width: 490, background: '#FFF9EA', borderRadius: 14, padding: '26px 30px', boxSizing: 'border-box', zIndex: 14, transform: 'rotate(3deg)', boxShadow: '0 26px 50px rgba(0,0,0,.4)', fontFamily: 'Caveat', fontWeight: 700, fontSize: 60, color: '#4a2d1a', lineHeight: 1.36}}><div style={{fontSize: 70, color: VERM}}>Presentes</div>{['Bia', 'Caio', 'Nina'].map((n) => <div key={n}>✓ {n}</div>)}<div style={{color: VERM, whiteSpace: 'nowrap', opacity: P(t, W(1, 'ele') - 0.3, W(1, 'ele'))}}>☐ Noel: <span style={{display: 'inline-block', transform: `scale(${P(t, W(1, 'queria'), W(1, 'queria') + 0.3, E.back)})`}}>?</span></div></Abs><Neve t={t} />
    </Scene>
    {/* 2 telhado, chaminé, saco */}
    <Scene t={t} a={s1} b={s2} zoom={[1.0, 1.04]}><Telhado t={t} />{(() => { const k = clamp((t - s1) / (s2 - s1 + 0.3)); return <Noel t={t} x={lerp(-40, 330, k)} y={lerp(700, 330, k) - Math.abs(Math.sin(t * 9)) * 26} s={0.72} expr="think" armL={60 + Math.sin(t * 9) * 40} armR={110 + Math.sin(t * 9) * 40} z={12} />; })()}<Neve t={t} vento={160} n={90} /></Scene>
    <Scene t={t} a={s2} b={s3} zoom={[1.0, 1.05]}><Noite t={t} casas={false} chao={1500} lua={[820, 260, 1]} />
      <Abs style={{left: 0, top: 0, width: 1080, height: 850, overflow: 'hidden', zIndex: 12}}><Noel t={t} x={340} y={lerp(150, 640, P(t, s2 + 0.15, s3 + 0.1, E.io)) + Math.sin(t * 26) * 5} s={0.98} expr="shock" armL={165} armR={165} z={12} /></Abs><Abs style={{left: 330, top: 850, zIndex: 13}}><Chamine /></Abs><Neve t={t} n={60} /></Scene>
    <Scene t={t} a={s3} b={L(3) - 0.12} zoom={[1.0, 1.05]}><Noite t={t} />{(() => { const k = clamp((t - s3) / 1.4), h = Math.abs(Math.sin(t * 6)) * 14; return <><Abs style={{left: lerp(-250, 40, k), top: 540 - h, zIndex: 11}}><svg width={560} height={560} style={{overflow: 'visible'}}><path d="M210 80 Q20 160 10 360 Q10 560 270 560 Q540 560 540 360 Q520 160 330 80 Z" fill="#8A5A36" /><path d="M200 84 Q270 50 340 84 L360 20 Q270 44 180 20 Z" fill="#6E4426" /><path d="M120 250 Q90 380 150 480" stroke="#A5744A" strokeWidth={16} fill="none" strokeLinecap="round" /></svg></Abs><Noel t={t} x={lerp(80, 370, k)} y={640 - h} s={0.8} expr="sad" armL={40} z={12} /></>; })()}<Neve t={t} /></Scene>
    {/* 3 dor até na barba */}
    <Scene t={t} a={L(3) - 0.12} b={L(4) - 0.12} zoom={[1.0, 1.1]}>
      <SalaNatal t={t} arvX={640} /><Abs style={{left: 0, top: 0, width: 1080, height: 1920, zIndex: 12, transform: `rotate(${5 + Math.sin(t * 3) * 2}deg)`, transformOrigin: '400px 1400px'}}><Noel t={t} x={200} y={500} s={1.0} expr="sad" armL={26} armR={30} />
        {t > W(3, 'barba') - 0.1 && <Abs style={{left: 350, top: 815, zIndex: 30, transform: `rotate(-18deg) scale(${P(t, W(3, 'barba') - 0.1, W(3, 'barba') + 0.2, E.back)})`}}><svg width={150} height={60}><rect width={150} height={56} rx={28} fill="#EDB98A" /><rect x={50} width={50} height={56} fill="#DDA06C" />{[62, 76, 90].map((x) => [16, 38].map((y) => <circle key={x + '' + y} cx={x} cy={y} r={3.5} fill="#a8703f" />))}</svg></Abs>}</Abs>
      {[[110, 520, 0], [650, 560, 0.25], [120, 900, 0.5]].map(([x, y, d], i) => { const k = P(t, W(3, 'dor') + (d as number), W(3, 'dor') + 0.25 + (d as number), E.back); return <Abs key={i} style={{left: x, top: y, zIndex: 40, transform: `scale(${k}) rotate(${i * 14 - 14}deg)`, fontWeight: 900, fontSize: 78, color: VERM, WebkitTextStroke: '10px #fff', paintOrder: 'stroke'}}>ai!</Abs>; })}
    </Scene>
    {/* 4 "eu só queria sentar" */}
    <Scene t={t} a={L(4) - 0.12} b={L(5) - 0.12} zoom={[1.02, 1.12]}>
      <SalaNatal t={t} arvX={660} /><Noel t={t} x={270} y={560} s={0.94} sit expr="sad" talk={t < LE(4)} armL={24} armR={-24} z={12} /><Abs style={{left: 330, top: 1108, zIndex: 11}}><svg width={270} height={210}><rect width={270} height={34} rx={10} fill="#8A5A36" /><path d="M36 34 L14 210 M234 34 L256 210" stroke="#6E4426" strokeWidth={24} /></svg></Abs>
    </Scene>
    {/* 5 a Mamãe Noel */}
    <Scene t={t} a={L(5) - 0.12} b={W(6, 'era') + 0.05} zoom={[1.0, 1.08]}>
      <SalaNatal t={t} arvX={0} /><Luzes t={t} y={40} arco={70} />{(() => { const k = P(t, L(5), L(5) + 1.0, E.out); return <><Mamae t={t} x={lerp(1100, 660, k)} y={560} s={0.88} expr="happy" armL={60} z={12} /><Caixa x={lerp(900, 250, k)} y={800} w={450} h={420} c={G} f={VERM} z={14} rot={Math.sin(k * 9) * 5 * (1 - k)} sc={P(t, L(5), L(5) + 0.4, E.back) + 0.12 * Math.sin(Math.PI * P(t, W(5, 'enorme'), W(5, 'enorme') + 0.4, (x) => x))} /></>; })()}
    </Scene>
    {/* 6 Puff Comfy */}
    <Scene t={t} a={W(6, 'era') - 0.1} b={L(7) - 0.12} bg="#2A1C12" base={1.04} zoom={[1.0, 1.05]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%,#7A5634,#1E130B 72%)'}} /><Bokeh t={t} n={18} color="226,185,90" />
      {(() => { const k = P(t, W(6, 'puff') - 0.12, W(6, 'puff') + 0.45, E.back), m = W(6, 'molda'), am = t > m ? Math.sin(Math.min(1, (t - m) / 0.35) * Math.PI) * 1.2 + (t > W(6, 'cento') ? 0.5 : 0) : 0; return <Puff x={230} y={600} s={Math.max(0.01, k)} am={am} />; })()}
      {abre < 1 && <Abs style={{left: 0, top: 0, width: 1080, height: 1920, zIndex: 14, opacity: 1 - P(abre, 0.55, 1)}}><Caixa x={315} y={800} w={450} h={420} c={G} f={VERM} open={abre} z={14} /></Abs>}
      <Abs style={{left: 0, right: 0, top: 250, textAlign: 'center', fontWeight: 900, fontSize: 96, letterSpacing: '-.03em', color: CREAM, zIndex: 40, opacity: P(t, W(6, 'puff'), W(6, 'puff') + 0.3) * (1 - P(t, W(6, 'aguenta') - 0.1, W(6, 'aguenta') + 0.1))}}>Puff <span style={{color: G2}}>Comfy</span></Abs>
      <Abs style={{left: 0, right: 0, top: 220, textAlign: 'center', fontWeight: 900, fontSize: 200, letterSpacing: '-.05em', color: G2, zIndex: 40, opacity: P(t, W(6, 'aguenta'), W(6, 'aguenta') + 0.2)}}>{kg} kg</Abs>
      <Abs style={{left: 0, right: 0, top: 440, textAlign: 'center', fontWeight: 800, fontSize: 38, color: CREAM, zIndex: 40, opacity: P(t, W(6, 'aguenta'), W(6, 'aguenta') + 0.2)}}>de capacidade</Abs>
      <Small y={1520} txt="ILUSTRAÇÃO · NÃO É FOTO DO PRODUTO" color="rgba(246,239,228,.6)" />
    </Scene>
    {/* 7 cabe eu e a ceia */}
    <Scene t={t} a={L(7) - 0.12} b={L(8) - 0.12} zoom={[1.02, 1.1]}>
      <SalaNatal t={t} arvX={660} /><Puff x={110} y={620} s={1.04} am={0.5 + 0.35 * Math.sin(t * 5) * Math.exp(-(t - L(7)) * 1.4)} z={8} /><Noel t={t} x={226} y={470} s={0.98} lounge expr="happy" talk={t > L(7) && t < LE(7) && !(t > W(7, 'sessenta') + 0.55 && t < W(7, 'então'))} armL={-20} armR={100} z={12} />
      {(() => { const k = P(t, W(7, 'ceia') - 0.35, W(7, 'ceia') + 0.05, E.back); return <Abs style={{left: 590, top: lerp(300, 770, Math.min(k, 1)), zIndex: 16, opacity: clamp(k * 3)}}><svg width={320} height={200} style={{overflow: 'visible'}}><ellipse cx={150} cy={150} rx={160} ry={34} fill="#fff" /><ellipse cx={150} cy={142} rx={130} ry={22} fill="#E8EDF3" /><path d="M50 130 Q50 30 160 34 Q260 40 252 130 Q150 160 50 130 Z" fill="#B8692C" /><path d="M70 110 Q80 50 150 50" stroke="#DB9550" strokeWidth={12} fill="none" strokeLinecap="round" /><ellipse cx={232} cy={92} rx={44} ry={26} fill="#A55A22" transform="rotate(-30 232 92)" /><rect x={262} y={36} width={44} height={16} rx={8} fill="#F6EFE4" transform="rotate(-32 262 36)" /><circle cx={40} cy={132} r={16} fill={VERM} /><circle cx={74} cy={146} r={14} fill={VERD} /></svg></Abs>; })()}
      <Bubble t={t} at={W(7, 'então')} x={150} y={250} w={690} txt="Então cabe eu e a ceia!" size={58} />
    </Scene>
    {/* 8 o descanso */}
    <Scene t={t} a={L(8) - 0.12} b={fim} zoom={[1.0, 1.1]}>
      <SalaNatal t={t} arvX={660} /><AbsoluteFill style={{background: 'radial-gradient(circle at 40% 45%,rgba(255,190,90,.18),rgba(30,14,4,.42))', zIndex: 20}} /><Puff x={110} y={620 + Math.sin(t * 1.8) * 3} s={1.04} am={0.55 + 0.08 * Math.sin(t * 1.8)} z={8} />
      <Abs style={{left: 0, top: 0, width: 1080, height: 1920, transform: `rotate(-5deg) translateY(${Math.sin(t * 1.8) * 5}px)`, transformOrigin: '430px 1100px', zIndex: 12}}><Noel t={1.32} x={226} y={470} s={0.98} lounge expr="smile" armL={-18} armR={18} z={12} /></Abs><Sono t={t} x={560} y={640} /><Bokeh t={t} n={10} color="255,210,120" z={30} />
    </Scene>
    <Caption t={t} tl={tl} accent={G2} keys={['cidade', 'ganhou', 'presente', 'papai', 'noel', 'ninguém', 'ele', 'telhado', 'chaminé', 'saco', 'dor', 'barba', 'sentar', 'mamãe', 'enorme', 'puff', 'comfy', 'surgilar', 'molda', 'corpo', 'cento', 'sessenta', 'quilos', 'ceia', 'melhor', 'descanso']} hide={[9, 10]} /><Tags t={t} total={9999} />
  </AbsoluteFill>;
};
