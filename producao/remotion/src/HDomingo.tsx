import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hdomingo.json';
import {Abs, Bokeh, Caption, Char, clamp, E, lerp, P, SANS, Scene, Tags, TL, useFonts} from './Story';
import {Bubble, CtaLogo, shake, Small, tlHelpers} from './HKit';
import {Comfy, Low} from './MLoteSurg';

/* SurgiLar — "Na minha cidade, todo mundo cochila no sofá depois do almoço de domingo." (historinha 21/12/2026, lote 2) */
const tl = tlj as TL;
const {L, LE, W, len} = tlHelpers(tl);
export const HDOMINGO_LEN = len;
const G = '#B8892D', G2 = '#E2B95A', CREAM = '#F6EFE4', COFFEE = '#3A2A20', DARK = '#17110C';
const VALTER = {skin: '#C98E6B', hair: '#5A5A5A', hairStyle: 'short' as const, shirt: '#B5553C', shirt2: '#94432F', pants: '#3A4A5E', seed: 23};
const FILHO = {skin: '#D9A07A', hair: '#2B1D16', hairStyle: 'short' as const, shirt: '#2F5D8A', pants: '#2B2B30', seed: 25};
const SOCK = '#EDE7DD';

const Sala: React.FC<{t: number; xmas?: boolean}> = ({t, xmas}) => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#EADCC6 0%,#F3E8D6 60%,#B9946C 60%,#A9845C 100%)'}} />
  <Abs style={{left: 640, top: 220, width: 300, height: 380, background: '#BFE0F5', border: '14px solid #fff', borderRadius: 6}}><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,transparent 60%,#9CCB7A 60%)'}} /></Abs>
  {xmas && <Abs style={{left: 690, top: 520, width: 300, height: 620, zIndex: 4}}>
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 150 - (60 + i * 50), top: 60 + i * 150, width: 0, height: 0, borderLeft: `${60 + i * 50}px solid transparent`, borderRight: `${60 + i * 50}px solid transparent`, borderBottom: `${190}px solid ${['#2E7A46', '#28703F', '#226338'][i]}`}} />)}
    <div style={{position: 'absolute', left: 135, top: 520, width: 30, height: 70, background: '#6B4A33'}} />
    {Array.from({length: 12}).map((_, i) => <div key={i} style={{position: 'absolute', left: 150 + Math.sin(i * 2.1) * (30 + i * 12), top: 120 + i * 34, width: 18, height: 18, borderRadius: 9, background: ['#E8322F', '#FFD25E', '#5B9BFF'][i % 3], opacity: 0.6 + 0.4 * Math.sin(t * 4 + i)}} />)}
    <div style={{position: 'absolute', left: 128, top: 30, fontSize: 50}}>⭐</div>
  </Abs>}
</>;
const Sofa: React.FC<{x?: number; y?: number; z?: number}> = ({x = 40, y = 700, z = 6}) => <Abs style={{left: x, top: y, width: 760, height: 520, zIndex: z}}>
  <div style={{position: 'absolute', left: 40, top: 0, width: 680, height: 300, borderRadius: '50px 50px 20px 20px', background: '#6E8B5E'}} />
  <div style={{position: 'absolute', left: 0, top: 160, width: 110, height: 300, borderRadius: 40, background: '#5E7A50'}} /><div style={{position: 'absolute', right: 0, top: 160, width: 110, height: 300, borderRadius: 40, background: '#5E7A50'}} />
  <div style={{position: 'absolute', left: 80, top: 260, width: 600, height: 170, borderRadius: 30, background: '#7C9A6B'}} />
  <div style={{position: 'absolute', left: 90, top: 430, width: 30, height: 60, background: '#4A3A2E'}} /><div style={{position: 'absolute', right: 90, top: 430, width: 30, height: 60, background: '#4A3A2E'}} />
</Abs>;
const Zzz: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => <>{[0, 1, 2].map((i) => { const k = ((t * 0.7 + i / 3) % 1); return <Abs key={i} style={{left: x + k * 120, top: y - k * 220, zIndex: 50, fontFamily: SANS, fontWeight: 900, fontSize: 40 + k * 50, color: COFFEE, opacity: Math.sin(k * Math.PI)}}>Z</Abs>; })}</>;

/* pés apoiados: as pernas vêm de cima/esquerda e os pés pousam em (fx, fy) */
const Pes: React.FC<{t: number; fx: number; fy: number; wob?: number}> = ({t, fx, fy, wob = 0}) => {
  const w = Math.sin(t * 22) * wob;
  return <Abs style={{left: 0, top: 0, width: 1080, height: 1920, zIndex: 20, transform: `rotate(${w}deg)`, transformOrigin: `${fx}px ${fy + 60}px`}}>
    {[0, 1].map((i) => { const x = fx - 90 + i * 150; return <React.Fragment key={i}>
      <div style={{position: 'absolute', left: x - 560, top: fy - 150 - i * 18, width: 640, height: 130, borderRadius: 65, background: VALTER.pants, transform: 'rotate(28deg)', transformOrigin: '100% 50%'}} />
      <div style={{position: 'absolute', left: x - 70, top: fy - 120 - i * 10, width: 150, height: 150, borderRadius: '45% 45% 40% 40%', background: SOCK, boxShadow: 'inset -14px -10px 0 rgba(0,0,0,.08)'}} />
    </React.Fragment>; })}
  </Abs>;
};
const Balde: React.FC<{x: number; y: number; s?: number; z?: number; rot?: number}> = ({x, y, s = 1, z = 10, rot = 0}) => <Abs style={{left: x, top: y, zIndex: z, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 100%'}}>
  <svg width={340} height={300} viewBox="0 0 340 300"><path d="M60 20 L280 20 L320 290 L20 290 Z" fill="#3A7BD5" /><rect x={40} y={10} width={260} height={30} rx={12} fill="#2C64B4" /><rect x={14} y={270} width={312} height={30} rx={12} fill="#2C64B4" /><path d="M90 60 L100 250" stroke="rgba(255,255,255,.25)" strokeWidth={18} strokeLinecap="round" /></svg>
</Abs>;
const Mesinha: React.FC<{x: number; y: number}> = ({x, y}) => <Abs style={{left: x, top: y, width: 420, height: 260, zIndex: 10}}><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 40, borderRadius: 10, background: '#8A5A36'}} /><div style={{position: 'absolute', left: 30, top: 40, width: 26, height: 220, background: '#6B4A33'}} /><div style={{position: 'absolute', right: 30, top: 40, width: 26, height: 220, background: '#6B4A33'}} /><div style={{position: 'absolute', left: 150, top: -70, width: 90, height: 70, borderRadius: '10px 10px 30px 30px', background: '#fff', transform: 'rotate(8deg)'}} /></Abs>;
const CadeiraCoz: React.FC<{x: number; y: number}> = ({x, y}) => <Abs style={{left: x, top: y - 260, width: 300, height: 560, zIndex: 10}}><div style={{position: 'absolute', left: 30, top: 0, width: 240, height: 260, border: '22px solid #A0703F', borderBottom: 'none', borderRadius: '20px 20px 0 0', boxSizing: 'border-box'}} /><div style={{position: 'absolute', left: 0, top: 250, width: 300, height: 40, borderRadius: 8, background: '#B07D4A'}} /><div style={{position: 'absolute', left: 20, top: 290, width: 24, height: 270, background: '#8A5A36'}} /><div style={{position: 'absolute', right: 20, top: 290, width: 24, height: 270, background: '#8A5A36'}} /></Abs>;
const Caixa: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => <Abs style={{left: x, top: y, width: 320, height: 420, zIndex: 10, transform: `translate(${Math.sin(t * 50) * 3}px, ${Math.cos(t * 45) * 3}px)`}}><div style={{position: 'absolute', inset: 0, borderRadius: 22, background: '#1E1E22'}} /><div style={{position: 'absolute', left: 60, top: 60, width: 200, height: 200, borderRadius: '50%', background: '#333', border: '14px solid #444', transform: `scale(${1 + 0.06 * Math.sin(t * 30)})`}} /><div style={{position: 'absolute', left: 110, top: 300, width: 100, height: 100, borderRadius: '50%', background: '#333', border: '10px solid #444'}} /></Abs>;
const Presente: React.FC<{x: number; y: number; open?: number; z?: number}> = ({x, y, open = 0, z = 20}) => <Abs style={{left: x, top: y, width: 420, height: 420, zIndex: z, opacity: 1 - open}}>
  <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%,#F0464B,#A81E24)', transform: `scale(${1 + open * 0.4})`}} />
  <div style={{position: 'absolute', left: 190, top: 0, width: 40, height: 420, background: G2}} /><div style={{position: 'absolute', left: 0, top: 190, width: 420, height: 40, background: G2}} />
  <div style={{position: 'absolute', left: 130, top: -60, width: 160, height: 90}}><div style={{position: 'absolute', left: 0, top: 10, width: 80, height: 70, borderRadius: '50%', border: `16px solid ${G}`, transform: 'rotate(-20deg)'}} /><div style={{position: 'absolute', right: 0, top: 10, width: 80, height: 70, borderRadius: '50%', border: `16px solid ${G}`, transform: 'rotate(20deg)'}} /></div>
</Abs>;

export const HDomingo: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.15;
  const objs = [W(2, 'mesinha'), W(2, 'cadeira'), W(2, 'caixa')];
  const cur = t < objs[1] - 0.1 ? 0 : t < objs[2] - 0.1 ? 1 : 2;
  const openAt = W(5, 'conjunto');
  return <AbsoluteFill style={{background: DARK, fontFamily: SANS}}>
    {/* 1 gancho: cochilo de domingo */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.07]}>
      <Sala t={t} />
      <Abs style={{left: 120, top: 200, width: 230, height: 260, background: '#fff', borderRadius: 14, boxShadow: '0 16px 30px rgba(0,0,0,.15)', overflow: 'hidden', textAlign: 'center', zIndex: 3}}><div style={{background: G, color: '#fff', fontWeight: 900, fontSize: 30, padding: 10}}>DOMINGO</div><div style={{fontSize: 110, paddingTop: 10}}>🍗</div></Abs>
      <Sofa />
      <Char t={t} x={230} y={560} s={0.86} {...VALTER} lounge expr="smile" armL={20} armR={-20} z={10} />
      <Zzz t={t} x={560} y={560} />
    </Scene>
    {/* 2 os pés em cima do balde virado */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} bg="#E9DCC6" zoom={[1.0, 1.08]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#EADCC6 0%,#F3E8D6 55%,#B9946C 55%)'}} />
      <Balde x={430} y={940} s={1.2} />
      <Pes t={t} fx={600} fy={872} />
      <Abs style={{left: 0, right: 0, top: 250, textAlign: 'center', fontWeight: 900, fontSize: 56, color: COFFEE, zIndex: 40, opacity: P(t, W(1, 'balde'), W(1, 'balde') + 0.3)}}>UM BALDE VIRADO.</Abs>
    </Scene>
    {/* 3 mesinha, cadeira da cozinha, caixa de som */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} bg="#E9DCC6" zoom={[1.02, 1.08]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#EADCC6 0%,#F3E8D6 55%,#B9946C 55%)', transform: shake(t, objs[cur], 8)}} />
      {cur === 0 && <><Mesinha x={420} y={800} /><Pes t={t} fx={640} fy={772} wob={1.5} /></>}
      {cur === 1 && <><CadeiraCoz x={480} y={830} /><Pes t={t} fx={640} fy={792} wob={2.5} /></>}
      {cur === 2 && <><Caixa x={470} y={660} t={t} /><Pes t={t} fx={640} fy={632} wob={3} /></>}
      <Abs style={{left: 0, right: 0, top: 250, textAlign: 'center', fontWeight: 900, fontSize: 58, color: COFFEE, zIndex: 40}}>{['MESINHA?', 'CADEIRA?', 'CAIXA DE SOM?'][cur]}</Abs>
      {[0, 1, 2].map((i) => <Abs key={i} style={{left: 330 + i * 150, top: 350, width: 110, height: 16, borderRadius: 8, zIndex: 40, background: i <= cur ? '#E8322F' : 'rgba(0,0,0,.12)'}} />)}
    </Scene>
    {/* 4 "Pé no alto descansa. Só falta onde pôr." */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} zoom={[1.0, 1.08]}>
      <Sala t={t} />
      <Sofa />
      <Char t={t} x={230} y={560} s={0.86} {...VALTER} lounge expr={t > W(3, 'falta') ? 'think' : 'smile'} talk={t > L(3) && t < LE(3)} armR={-120} z={10} />
    </Scene>
    {/* 5 o filho chega com um presente redondo */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} zoom={[1.0, 1.06]}>
      <Sala t={t} xmas />
      <Char t={t} x={150} y={440} s={0.84} {...FILHO} expr="happy" armL={-120} armR={-120} z={10} />
      <Presente x={140} y={lerp(1300, 880, P(t, W(4, 'presente') - 0.4, W(4, 'presente') + 0.2, E.back))} z={20} />
      <Bokeh t={t} n={12} color="226,185,90" z={30} />
    </Scene>
    {/* 6 o conjunto Puff Comfy + Puff Low */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg={DARK} zoom={[1.0, 1.05]}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%,#4A3424,${DARK} 70%)`}} />
      <Bokeh t={t} n={16} color="226,185,90" />
      <Presente x={330} y={560} open={P(t, openAt - 0.15, openAt + 0.3)} z={40} />
      {t > openAt - 0.1 && Array.from({length: 10}).map((_, i) => { const d = t - openAt + 0.1; return <Abs key={i} style={{left: 520 + Math.cos(i * 0.63) * d * 900, top: 760 + Math.sin(i * 0.63) * d * 700 + d * d * 600, width: 70, height: 50, background: i % 2 ? '#D9343A' : G2, transform: `rotate(${d * 400 + i * 40}deg)`, opacity: clamp(1 - d / 1.2), zIndex: 45}} />; })}
      {(() => { const k = P(t, openAt, openAt + 0.5, E.back); return <Abs style={{left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '50% 60%'}}><Comfy x={400} y={1080} w={460} z={20} /><Low x={720} y={1080} w={330} z={21} /></Abs>; })()}
      <Abs style={{left: 0, right: 0, top: 300, textAlign: 'center', zIndex: 50, fontWeight: 900, fontSize: 60, color: CREAM, opacity: P(t, W(5, 'comfy'), W(5, 'comfy') + 0.3)}}>PUFF COMFY <span style={{color: G2}}>+</span> PUFF LOW</Abs>
      <Small y={1470} txt="ILUSTRAÇÃO · NÃO É FOTO DO PRODUTO" color="rgba(246,239,228,.55)" />
    </Scene>
    {/* 7 o Low: 35 cm, até 140 kg */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} bg={DARK} zoom={[1.0, 1.04]}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%,#4A3424,${DARK} 70%)`}} />
      <Low x={460} y={820} w={440} z={20} />
      {(() => { const a = W(6, 'trinta'); const k = P(t, a - 0.1, a + 0.4, E.io); return <>
        <Abs style={{left: 737, top: 820 - 237 * k, width: 6, height: 237 * k, background: G2, zIndex: 30}} />
        <Abs style={{left: 717, top: 580, width: 46, height: 6, background: G2, zIndex: 30, opacity: k}} /><Abs style={{left: 717, top: 817, width: 46, height: 6, background: G2, zIndex: 30, opacity: k}} />
        <Abs style={{left: 772, top: 650, zIndex: 30, fontWeight: 900, fontSize: 64, color: CREAM, opacity: k}}>35<span style={{fontSize: 34}}> cm</span></Abs>
      </>; })()}
      {(() => { const a = W(6, 'cento'); const n = Math.round(140 * P(t, a, a + 1.0, E.out)); return <Abs style={{left: 0, right: 0, top: 880, textAlign: 'center', zIndex: 40, fontWeight: 900, fontSize: 190, color: G2, letterSpacing: '-0.05em', opacity: P(t, a - 0.1, a + 0.2), textShadow: `0 0 60px ${G}88`}}>{n} kg</Abs>; })()}
      <Abs style={{left: 0, right: 0, top: 1100, textAlign: 'center', zIndex: 40, fontWeight: 800, fontSize: 34, color: CREAM, opacity: P(t, W(6, 'quilos'), W(6, 'quilos') + 0.3)}}>de capacidade</Abs>
      <Small y={1520} txt="ILUSTRAÇÃO · NÃO É FOTO DO PRODUTO" color="rgba(246,239,228,.55)" />
    </Scene>
    {/* 8 "Agora sim. Isso é que é domingo." — os pés no Puff Low */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} bg="#E9DCC6" zoom={[1.0, 1.08]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#F4E6CF 0%,#F8EEDD 55%,#C9A67E 55%)'}} />
      <Bokeh t={t} n={10} color="226,185,90" z={2} />
      <Low x={700} y={1110} w={560} z={10} />
      <Pes t={t} fx={700} fy={782} />
      <Bubble t={t} at={L(7) + 0.05} x={120} y={260} w={520} txt="Agora sim!" size={64} />
      <Zzz t={t} x={360} y={560} />
    </Scene>
    {/* 9 o balde volta pra lavanderia */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} bg="#DDE6EE" zoom={[1.0, 1.05]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#DDE6EE 0%,#EEF3F7 58%,#B9C3CC 58%)'}} />
      <Abs style={{left: 600, top: 560, width: 380, height: 560, borderRadius: 30, background: '#fff', boxShadow: '0 30px 60px rgba(0,0,0,.18)', zIndex: 5}}><div style={{position: 'absolute', left: 60, top: 150, width: 260, height: 260, borderRadius: '50%', border: '22px solid #D5DCE4', background: 'radial-gradient(circle,#9EC7F0,#5E8FC8)'}} /><div style={{position: 'absolute', left: 40, top: 40, width: 120, height: 30, borderRadius: 10, background: '#E3E8EE'}} /></Abs>
      <Abs style={{left: 120, top: 320, padding: '14px 30px', borderRadius: 16, background: '#fff', fontWeight: 900, fontSize: 40, color: '#5A6B7C', zIndex: 5, letterSpacing: '0.08em'}}>LAVANDERIA</Abs>
      {(() => { const k = clamp((t - L(8)) / 1.4); const hop = Math.abs(Math.sin(k * Math.PI * 3)) * 160 * (1 - k * 0.6); return <Balde x={lerp(-300, 220, E.out(k))} y={790 - hop} s={0.9} z={8} rot={lerp(-20, 0, k)} />; })()}
      <Abs style={{left: 0, right: 0, top: 430, textAlign: 'center', fontWeight: 900, fontSize: 46, color: '#5A6B7C', zIndex: 40, opacity: P(t, W(8, 'lavanderia'), W(8, 'lavanderia') + 0.3)}}>de volta ao trabalho 🧺</Abs>
    </Scene>
    <CtaLogo t={t} a={ctaA} pressAt={W(9, 'surgilar') + 0.4} callAt={W(9, 'comenta')} handle="@surgilar" ac={G} bg="#14110E"
      logo="marca/surgilar-mark.png" logoBg={CREAM} title="SURGILAR" sub="Móveis de alto padrão" callA="Comenta" callB="CONJUNTO" callSize={120} />
    <Caption t={t} tl={tl} accent={G2} keys={['cidade', 'cochila', 'domingo', 'válter', 'balde', 'mesinha', 'cadeira', 'caixa', 'alto', 'falta', 'natal', 'presente', 'redondo', 'conjunto', 'comfy', 'low', 'surgilar', 'trinta', 'centímetros', 'cento', 'quilos', 'agora', 'lavanderia']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
