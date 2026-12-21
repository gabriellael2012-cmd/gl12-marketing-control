import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hantonio.json';
import {Abs, Bokeh, Caption, Char, clamp, E, Img, lerp, P, Phone, SANS, Scene, staticFile, StatusBar, Tags, TL, useFonts} from './Story';
import {Bubble, Cloud, CtaLogo, Rain, shake, Small, Sun, tlHelpers} from './HKit';
import {Comfy} from './MLoteSurg';

/* SurgiLar — "Na minha cidade, todo mundo tem cadeira de plástico na varanda." (historinha 21/12/2026) */
const tl = tlj as TL;
const {L, LE, W, len} = tlHelpers(tl);
export const HANTONIO_LEN = len;
const G = '#B8892D', G2 = '#E2B95A', CREAM = '#F6EFE4', COFFEE = '#3A2A20', DARK = '#17110C';
const ANTONIO = {skin: '#D9A07A', hair: '#E6E6E6', hairStyle: 'short' as const, shirt: '#6E8B5E', shirt2: '#56704A', pants: '#4A3A2E', seed: 6};
const NETA = {skin: '#E2AE86', hair: '#3A2418', hairStyle: 'long' as const, shirt: '#D96A8A', pants: '#2C3550', seed: 11};
const FILHO = {skin: '#C98E6B', hair: '#2B1D16', hairStyle: 'short' as const, shirt: '#2F5D8A', pants: '#2B2B30', seed: 13};
const CORES = ['#E8322F', '#2F6BFF', '#2E9E5B', '#F2B134'];

/* cadeira de plástico (desenhada) */
const Plastico: React.FC<{x: number; y: number; s?: number; c: string; fade?: number; sag?: number; broke?: number; z?: number}> = ({x, y, s = 1, c, fade = 0, sag = 0, broke = 0, z = 6}) => {
  const col = mix(c, '#F2EFEA', fade);
  return <Abs style={{left: x, top: y, width: 300 * s, height: 420 * s, zIndex: z, transform: `skewX(${sag * 6}deg) scaleY(${1 - sag * 0.06})`, transformOrigin: '50% 100%'}}>
    <svg viewBox="0 0 300 420" width={300 * s} height={420 * s} style={{overflow: 'visible'}}>
      <path d="M50 20 Q150 -6 250 20 L240 200 L60 200 Z" fill={col} />
      {[0, 1, 2].map((i) => <rect key={i} x={95 + i * 40} y={50} width={18} height={110} rx={9} fill={mix(col, '#000', 0.12)} />)}
      <path d="M30 200 L270 200 L262 240 L38 240 Z" fill={mix(col, '#000', 0.08)} />
      <g transform={`rotate(${-broke * 38} 50 240)`}><path d="M44 240 L70 240 L52 410 L28 410 Z" fill={mix(col, '#000', 0.15)} /></g>
      <g transform={`rotate(${broke * 42} 250 240)`}><path d="M230 240 L256 240 L272 410 L248 410 Z" fill={mix(col, '#000', 0.15)} /></g>
      <path d="M110 240 L130 240 L124 400 L106 400 Z" fill={mix(col, '#000', 0.22)} transform={`rotate(${-broke * 20} 120 240)`} /><path d="M170 240 L190 240 L194 400 L176 400 Z" fill={mix(col, '#000', 0.22)} transform={`rotate(${broke * 20} 180 240)`} />
    </svg>
  </Abs>;
};
function mix(a: string, b: string, k: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, clamp(k)));
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
/* varanda */
const Varanda: React.FC<{warm?: boolean; rail?: boolean}> = ({warm, rail}) => <>
  <AbsoluteFill style={{background: warm ? 'linear-gradient(180deg,#F7D9A8 0%,#F3E6CF 58%,#C9A67E 58%,#B48F66 100%)' : 'linear-gradient(180deg,#BFE3FF 0%,#EAF6FF 58%,#C9A67E 58%,#B48F66 100%)'}} />
  <Abs style={{left: 0, top: 160, width: 1080, height: 960, background: '#F1E4CF'}} />
  <Abs style={{left: 120, top: 260, width: 260, height: 360, background: '#9CC8E8', border: '14px solid #fff', borderRadius: 6}} />
  <Abs style={{left: 700, top: 220, width: 240, height: 900, background: '#8A5A36', borderRadius: '10px 10px 0 0'}}><div style={{position: 'absolute', right: 30, top: 470, width: 26, height: 26, borderRadius: 13, background: G}} /></Abs>
  <Abs style={{left: 0, top: 1110, width: 1080, height: 20, background: '#8C6B4A'}} />
  {rail && Array.from({length: 12}).map((_, i) => <Abs key={i} style={{left: 10 + i * 92, top: 980, width: 14, height: 130, background: '#fff', borderRadius: 4, zIndex: 30, opacity: 0.85}} />)}
  {rail && <Abs style={{left: 0, top: 970, width: 1080, height: 18, background: '#fff', zIndex: 30, opacity: 0.9}} />}
</>;
const Baloes: React.FC<{t: number}> = ({t}) => <>{['#E8322F', '#F2B134', '#2F6BFF', '#D96A8A', '#2E9E5B'].map((c, i) => <Abs key={i} style={{left: 80 + i * 200, top: 150 + Math.sin(t * 2 + i) * 14 + (i % 2) * 50, zIndex: 25}}><div style={{width: 110, height: 136, borderRadius: '50% 50% 48% 48%', background: c, boxShadow: 'inset -14px -10px 0 rgba(0,0,0,.12)'}} /><div style={{width: 2, height: 160, background: '#777', marginLeft: 55}} /></Abs>)}</>;
const Bolo: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => <Abs style={{left: x, top: y, zIndex: 26}}>
  <div style={{position: 'absolute', left: -40, top: 150, width: 300, height: 26, borderRadius: 13, background: '#fff'}} />
  <div style={{width: 220, height: 150, borderRadius: 20, background: '#F7C6D3', boxShadow: 'inset 0 30px 0 #fff'}} />
  {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 50 + i * 55, top: -56, width: 12, height: 56, background: '#2F6BFF'}}><div style={{position: 'absolute', left: -4, top: -26, width: 20, height: 28, borderRadius: '50% 50% 50% 50%/60% 60% 40% 40%', background: '#FFC23D', transform: `scaleY(${1 + 0.15 * Math.sin(t * 18 + i)})`}} /></div>)}
</Abs>;

export const HAntonio: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.15;
  const crec = W(3, 'crec');
  const weather = clamp((t - L(2)) / Math.max(0.1, W(2, 'mole') - L(2)));
  return <AbsoluteFill style={{background: DARK, fontFamily: SANS}}>
    {/* 1 gancho: a rua das varandas */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.08]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#BFE3FF 0%,#EAF6FF 50%,#D8CBB8 50%)'}} />
      {[0, 1, 2].map((i) => <Abs key={i} style={{left: 30 + i * 345, top: 420 - (i % 2) * 40, width: 330, height: 760}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 0, borderLeft: '165px solid transparent', borderRight: '165px solid transparent', borderBottom: `120px solid ${['#B5553C', '#8C6B4A', '#A44A3F'][i]}`}} />
        <div style={{position: 'absolute', left: 10, right: 10, top: 120, bottom: 0, background: ['#F4E3C3', '#E8EFE4', '#F6DCD0'][i]}} />
        <div style={{position: 'absolute', left: 110, top: 240, width: 110, height: 200, background: '#8A5A36'}} />
        <div style={{position: 'absolute', left: 10, right: 10, top: 560, height: 12, background: '#fff'}} />
      </Abs>)}
      {[0, 1, 2].map((i) => <Plastico key={i} x={70 + i * 345} y={940 - (i % 2) * 40} s={0.5} c={CORES[(i + 1) % 4]} z={20} />)}
      {[0, 1, 2].map((i) => <Plastico key={'b' + i} x={210 + i * 345} y={950 - (i % 2) * 40} s={0.46} c={CORES[(i + 2) % 4]} z={21} />)}
    </Scene>
    {/* 2 quatro cadeiras, uma de cada cor */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} zoom={[1.0, 1.06]}>
      <Varanda rail />
      <Char t={t} x={360} y={330} s={0.84} {...ANTONIO} expr="smile" armR={-30} z={8} />
      {CORES.map((c, i) => { const at = W(1, 'quatro') + i * 0.22; const k = P(t, at, at + 0.3, E.back); return <Abs key={i} style={{left: 40 + i * 250, top: 850, width: 216, height: 302, transform: `scale(${k})`, transformOrigin: '50% 100%', zIndex: 35}}><Plastico x={0} y={0} s={0.72} c={c} fade={1 - P(t, W(1, 'cor') - 0.1, W(1, 'cor') + 0.3)} z={35} /></Abs>; })}
      {CORES.map((_, i) => { const at = W(1, 'quatro') + i * 0.22; return <Abs key={'n' + i} style={{left: 103 + i * 250, top: 740, zIndex: 40, width: 90, textAlign: 'center', fontWeight: 900, fontSize: 64, color: COFFEE, opacity: P(t, at, at + 0.2) * (1 - P(t, W(1, 'cor'), W(1, 'cor') + 0.3))}}>{i + 1}</Abs>; })}
    </Scene>
    {/* 3 sol, chuva, mais sol — a cadeira fica mole */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} zoom={[1.0, 1.05]}>
      <AbsoluteFill style={{background: weather > 0.25 && weather < 0.55 ? 'linear-gradient(180deg,#7C8A9E,#B9C2CE 58%,#9C8A72 58%)' : 'linear-gradient(180deg,#FFD9A0,#FFF1D6 58%,#C9A67E 58%)'}} />
      {(weather < 0.3 || weather > 0.5) && <Sun x={400} y={140} s={1.4} t={t} />}
      {weather > 0.22 && weather < 0.58 && <><Cloud x={160} y={140} s={1.6} c="#6E7B8F" /><Cloud x={560} y={200} s={1.3} c="#7F8BA0" /></>}
      <Rain t={t} on={weather > 0.25 && weather < 0.55 ? 1 : 0} />
      <Plastico x={330} y={820} s={1.4} c={CORES[0]} fade={weather * 0.85} sag={P(t, W(2, 'mole') - 0.2, W(2, 'mole') + 0.6)} z={20} />
      {['SOL', 'CHUVA', 'MAIS SOL'].map((s, i) => { const at = [W(2, 'sol'), W(2, 'chuva'), W(2, 'mais')][i]; return <Abs key={i} style={{left: 60 + i * 330, top: 1440, width: 300, textAlign: 'center', zIndex: 40, fontWeight: 900, fontSize: 48, color: COFFEE, opacity: P(t, at, at + 0.2)}}>{s}</Abs>; })}
    </Scene>
    {/* 4 aniversário da neta… crec */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} zoom={[1.0, 1.1]}>
      <div style={{position: 'absolute', inset: 0, transform: shake(t, crec, 26)}}>
        <Varanda warm />
        <Baloes t={t} />
        <Abs style={{left: 600, top: 840, width: 420, height: 30, background: '#8A5A36', borderRadius: 6, zIndex: 24}} />
        <Bolo x={700} y={660} t={t} />
        <Plastico x={140} y={880} s={0.9} c={CORES[0]} fade={0.85} sag={0.6} broke={P(t, crec, crec + 0.25, E.back)} z={14} />
        <Char t={t} x={140} y={lerp(563, 700, P(t, crec, crec + 0.3, E.inq))} s={0.82} {...ANTONIO} lounge expr={t > crec ? 'shock' : 'happy'} armL={t > crec ? -150 : 10} armR={t > crec ? -150 : -10} z={16} />
        {t > crec && <Abs style={{left: 120, top: 1000, zIndex: 50, fontWeight: 900, fontSize: 150, color: '#E8322F', letterSpacing: '-0.04em', transform: `scale(${P(t, crec, crec + 0.25, E.back)}) rotate(-8deg)`, WebkitTextStroke: '6px #fff', paintOrder: 'stroke'}}>CREC!</Abs>}
      </div>
    </Scene>
    {/* 5 "Tá na hora de trocar essas cadeiras." */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} zoom={[1.0, 1.08]}>
      <Varanda warm />
      <Baloes t={t} />
      <Plastico x={560} y={1010} s={0.8} c={CORES[0]} fade={0.85} broke={1} z={10} />
      <Char t={t} x={200} y={546} s={0.9} {...ANTONIO} lounge expr="smile" talk={t > L(4) && t < LE(4)} armR={-60} z={16} />
    </Scene>
    {/* 6 a neta mostra o Puff Comfy no site */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg={CREAM} zoom={[1.0, 1.06]}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%,#FFFFFF,${CREAM} 60%,#E9DCC6)`}} />
      <Char t={t} x={20} y={560} s={0.86} {...NETA} expr="happy" armR={-80} look={1} z={10} />
      {(() => { const k = P(t, L(5) - 0.05, L(5) + 0.35, E.back); return <Abs style={{left: 430, top: 230, transform: `scale(${k}) rotate(3deg)`, transformOrigin: '50% 50%'}}><Phone x={0} y={0} w={500} z={20} glow={`${G}55`}><StatusBar /><div style={{position: 'relative', height: '100%', background: CREAM, fontFamily: SANS}}>
        <div style={{display: 'flex', justifyContent: 'center', padding: '10px 0 16px', borderBottom: `2px solid ${G}33`}}><Img src={staticFile('marca/surgilar-logo.png')} style={{height: 60}} /></div>
        <div style={{position: 'relative', height: 420}}><Comfy x={235} y={380} w={300} z={2} /></div>
        <div style={{padding: '0 30px', fontWeight: 900, fontSize: 40, color: COFFEE}}>Puff Comfy</div>
        <div style={{padding: '6px 30px', fontWeight: 700, fontSize: 22, color: '#8A7564'}}>Revestido em Corano</div>
        <div style={{margin: '18px 30px', borderRadius: 18, padding: '16px 0', textAlign: 'center', fontWeight: 900, fontSize: 24, color: '#fff', background: G}}>Chamar no direct</div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', fontWeight: 800, fontSize: 14, color: '#A8968A', letterSpacing: '0.1em'}}>ILUSTRAÇÃO · NÃO É FOTO DO PRODUTO</div>
      </div></Phone></Abs>; })()}
    </Scene>
    {/* 7 Corano, até 160 kg */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} bg={DARK} zoom={[1.0, 1.05]}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%,#4A3424,${DARK} 70%)`}} />
      <Bokeh t={t} n={14} color="226,185,90" />
      <Comfy x={540} y={860} w={480} sq={Math.max(0, Math.sin(Math.max(0, t - W(6, 'aguenta')) * 6)) * 0.5 * Math.exp(-Math.max(0, t - W(6, 'aguenta')) * 1.5)} />
      {(() => { const k = P(t, W(6, 'corano') - 0.1, W(6, 'corano') + 0.3, E.back); return <Abs style={{left: 110, top: 300, zIndex: 40, transform: `scale(${k})`, padding: '16px 34px', borderRadius: 40, border: `2px solid ${G2}`, background: 'rgba(255,255,255,.08)', color: CREAM, fontWeight: 800, fontSize: 44}}>Corano</Abs>; })()}
      {(() => { const a = W(6, 'cento'); const n = Math.round(160 * P(t, a, a + 1.0, E.out)); return <Abs style={{left: 0, right: 0, top: 890, textAlign: 'center', zIndex: 40, fontWeight: 900, fontSize: 190, color: G2, letterSpacing: '-0.05em', opacity: P(t, a - 0.1, a + 0.2), textShadow: `0 0 60px ${G}88`}}>{n} kg</Abs>; })()}
      <Abs style={{left: 0, right: 0, top: 1110, textAlign: 'center', zIndex: 40, fontWeight: 800, fontSize: 34, color: CREAM, opacity: P(t, W(6, 'quilos'), W(6, 'quilos') + 0.3)}}>de capacidade</Abs>
      <Small y={1520} txt="ILUSTRAÇÃO · NÃO É FOTO DO PRODUTO" color="rgba(246,239,228,.55)" />
    </Scene>
    {/* 8 "Cento e sessenta? Então aguenta até eu!" */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} zoom={[1.0, 1.08]}>
      <Varanda warm />
      <Baloes t={t} />
      {(() => { const sit = W(7, 'aguenta'); const k = P(t, sit - 0.2, sit + 0.3, E.io); const bounce = t > sit + 0.3 ? Math.abs(Math.sin((t - sit) * 7)) * 18 * Math.exp(-(t - sit) * 2) : 0; return <>
        <Comfy x={540} y={1180} w={580} sq={k * 0.6 + bounce / 80} z={10} />
        <Char t={t} x={360} y={lerp(399, 470, k) - Math.sin(Math.PI * k) * 160 - bounce} s={0.9} {...ANTONIO} sit={false} lounge={k > 0.5} expr="happy" talk={t > L(7) && t < LE(7)} armL={-140 * (1 - k) + 10} armR={-140} z={14} />
      </>; })()}
      <Bubble t={t} at={L(7) + 0.05} x={560} y={210} w={460} txt="Cento e sessenta?" tail="left" size={44} />
    </Scene>
    {/* 9 a família senta sem medo */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} zoom={[1.0, 1.05]}>
      <Varanda warm />
      <Bokeh t={t} n={12} color="226,185,90" z={40} />
      <Comfy x={200} y={1220} w={500} sq={0.6} z={10} /><Comfy x={540} y={1240} w={500} sq={0.6} z={10} /><Comfy x={880} y={1220} w={500} sq={0.6} z={10} />
      <Char t={t} x={52} y={640} s={0.74} {...FILHO} lounge expr="happy" armL={-30} z={14} />
      <Char t={t} x={392} y={660} s={0.74} {...ANTONIO} lounge expr="happy" armR={-90} z={14} />
      <Char t={t} x={732} y={640} s={0.74} {...NETA} lounge expr="smile" armR={-30} z={14} />
      <Small y={1520} txt="ILUSTRAÇÃO · NÃO É FOTO DO PRODUTO" color="rgba(58,42,32,.55)" />
    </Scene>
    <CtaLogo t={t} a={ctaA} pressAt={W(9, 'surgilar') + 0.4} callAt={W(9, 'chama')} handle="@surgilar" ac={G} bg="#14110E"
      logo="marca/surgilar-mark.png" logoBg={CREAM} title="SURGILAR" sub="Móveis de alto padrão" callA="Chama no" callB="DIRECT" />
    <Caption t={t} tl={tl} accent={G2} keys={['cidade', 'plástico', 'varanda', 'antônio', 'quatro', 'cor', 'sol', 'chuva', 'mole', 'aniversário', 'crec', 'trocar', 'comfy', 'surgilar', 'corano', 'cento', 'sessenta', 'quilos', 'família', 'medo']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
