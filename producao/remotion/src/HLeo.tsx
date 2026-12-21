import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hleo.json';
import {Abs, Bokeh, Caption, Char, clamp, E, lerp, P, Phone, SANS, Scene, StatusBar, Tags, TL, useFonts} from './Story';
import {BrandPop, CtaLogo, Msg, shake, tlHelpers} from './HKit';

/* GL12 Studios — "Na minha cidade, todo mundo corta o cabelo com o Léo." (historinha 21/12/2026) */
const tl = tlj as TL;
const {L, LE, W, len} = tlHelpers(tl);
export const HLEO_LEN = len;
const B = '#2F6BFF', NAVY = '#07102E', SOFT = '#E7EDFF';
const LEO = {skin: '#A86E4B', hair: '#16100C', hairStyle: 'short' as const, shirt: '#16181D', shirt2: '#0C0D10', pants: '#2F3A55', seed: 4};
const CLIENTE = {skin: '#E9B48C', hair: '#6B4A2E', hairStyle: 'curly' as const, shirt: '#F4F4F4', pants: '#22283A', seed: 8};

/* barbearia */
const Barbearia: React.FC<{t: number}> = ({t}) => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#22283A 0%,#2E3650 62%,#B9A68E 62%,#A38E74 100%)'}} />
  {Array.from({length: 7}).map((_, i) => <Abs key={i} style={{left: 0, top: 1190 + i * 40, width: 1080, height: 3, background: 'rgba(0,0,0,.1)'}} />)}
  <Abs style={{left: 250, top: 230, width: 580, height: 560, borderRadius: 24, background: 'linear-gradient(160deg,#AFC4E8,#6E86B8)', border: '16px solid #C9A96E', boxShadow: '0 30px 60px rgba(0,0,0,.35)'}}><div style={{position: 'absolute', left: 60, top: 40, width: 120, height: 460, background: 'rgba(255,255,255,.25)', transform: 'skewX(-12deg)'}} /></Abs>
  <Abs style={{left: 70, top: 260, width: 70, height: 520, borderRadius: 35, overflow: 'hidden', border: '8px solid #ddd', background: `repeating-linear-gradient(-35deg,#E8322F 0 26px,#fff 26px 52px,${B} 52px 78px,#fff 78px 104px)`, backgroundPositionY: `${(t * 120) % 520}px`}} />
  <Abs style={{left: 930, top: 240, width: 110, height: 110, borderRadius: '50%', background: '#fff', border: '8px solid #C9A96E', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{width: 6, height: 40, background: '#111', transformOrigin: '50% 100%', transform: `translateY(-20px) rotate(${t * 40}deg)`}} /></Abs>
</>;
/* cadeira de barbeiro */
const Cadeira: React.FC<{x: number; y: number; z?: number}> = ({x, y, z = 6}) => <Abs style={{left: x, top: y, width: 360, height: 640, zIndex: z}}>
  <div style={{position: 'absolute', left: 60, top: 0, width: 240, height: 330, borderRadius: '40px 40px 16px 16px', background: '#8B1E1E'}} />
  <div style={{position: 'absolute', left: 30, top: 300, width: 300, height: 90, borderRadius: 30, background: '#A52828'}} />
  <div style={{position: 'absolute', left: 160, top: 390, width: 40, height: 170, background: '#B8BCC6'}} />
  <div style={{position: 'absolute', left: 60, top: 560, width: 240, height: 40, borderRadius: 20, background: '#9EA3AE'}} />
</Abs>;
/* máquina de cortar */
const Capa: React.FC<{x: number}> = ({x}) => <Abs style={{left: x + 30, top: 722, width: 250, height: 330, zIndex: 9, borderRadius: '46% 46% 14px 14px', background: 'repeating-linear-gradient(90deg,#E8EEF8 0 30px,#D7E0EF 30px 34px)', boxShadow: '0 10px 30px rgba(0,0,0,.2)'}} />;
const Maquina: React.FC<{x: number; y: number; rot?: number; z?: number; t: number}> = ({x, y, rot = 0, z = 40, t}) => <Abs style={{left: x, top: y, zIndex: z, transform: `rotate(${rot + Math.sin(t * 60) * 1.5}deg)`}}>
  <div style={{width: 64, height: 170, borderRadius: 24, background: 'linear-gradient(90deg,#2B2E35,#4A4F5A)'}} /><div style={{width: 76, height: 22, marginLeft: -6, marginTop: -2, borderRadius: 4, background: 'repeating-linear-gradient(90deg,#D5D8DE 0 6px,#8A8F99 6px 9px)'}} />
</Abs>;

/* agenda online no celular */
const Agenda: React.FC<{t: number}> = ({t}) => {
  const aDia = W(7, 'dia'), aHora = W(7, 'horário'), aConf = W(7, 'confirma');
  const dias = ['SEG 4', 'TER 5', 'QUA 6', 'QUI 7', 'SEX 8'];
  const horas = ['09:00', '10:30', '13:00', '15:00', '16:30', '18:00'];
  const sel = (at: number) => t > at + 0.1;
  const confirmed = t > aConf + 0.35;
  return <div style={{height: '100%', background: '#fff', position: 'relative', fontFamily: SANS}}>
    <StatusBar />
    <div style={{padding: '6px 26px'}}>
      <div style={{fontWeight: 900, fontSize: 34, color: '#111'}}>Barbearia do Léo</div>
      <div style={{fontWeight: 700, fontSize: 20, color: '#8A93A6', marginTop: 4}}>Agende seu horário</div>
      <div style={{fontWeight: 900, fontSize: 18, color: B, marginTop: 24, letterSpacing: '0.1em'}}>1. ESCOLHA O DIA</div>
      <div style={{display: 'flex', gap: 10, marginTop: 12}}>{dias.map((d, i) => <div key={i} style={{flex: 1, textAlign: 'center', padding: '14px 0', borderRadius: 16, fontWeight: 800, fontSize: 17, background: i === 2 && sel(aDia) ? B : '#F1F3F8', color: i === 2 && sel(aDia) ? '#fff' : '#333', transform: `scale(${i === 2 ? 1 + 0.08 * Math.max(0, 1 - Math.abs(t - aDia - 0.1) * 6) : 1})`}}>{d.split(' ')[0]}<br /><span style={{fontSize: 24}}>{d.split(' ')[1]}</span></div>)}</div>
      <div style={{fontWeight: 900, fontSize: 18, color: B, marginTop: 26, letterSpacing: '0.1em', opacity: 0.35 + 0.65 * P(t, aDia, aDia + 0.3)}}>2. ESCOLHA O HORÁRIO</div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 12, opacity: 0.35 + 0.65 * P(t, aDia, aDia + 0.3)}}>{horas.map((h, i) => <div key={i} style={{textAlign: 'center', padding: '16px 0', borderRadius: 16, fontWeight: 800, fontSize: 22, background: i === 3 && sel(aHora) ? B : '#F1F3F8', color: i === 3 && sel(aHora) ? '#fff' : i === 1 ? '#bbb' : '#333', textDecoration: i === 1 ? 'line-through' : 'none'}}>{h}</div>)}</div>
      <div style={{marginTop: 34, borderRadius: 22, padding: '22px 0', textAlign: 'center', fontWeight: 900, fontSize: 26, color: '#fff', background: confirmed ? '#2E9E5B' : B, opacity: 0.35 + 0.65 * P(t, aHora, aHora + 0.3), transform: `scale(${t > aConf && t < aConf + 0.15 ? 0.94 : 1})`}}>{confirmed ? '✓ Horário confirmado' : 'Confirmar'}</div>
      <div style={{marginTop: 16, fontWeight: 800, fontSize: 14, color: '#aaa', letterSpacing: '0.1em', textAlign: 'center'}}>TELA DE EXEMPLO</div>
    </div>
  </div>;
};
const Tap: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => { const k = P(t, at - 0.35, at, E.io), r = P(t, at, at + 0.4); if (t < at - 0.4 || t > at + 0.5) return null; return <>
  <Abs style={{left: x - 60 * r, top: y - 60 * r, width: 120 * r, height: 120 * r, borderRadius: '50%', border: `5px solid ${B}`, opacity: 1 - r, zIndex: 90}} />
  <Abs style={{left: x - 20 + (1 - k) * 80, top: y - 10 + (1 - k) * 120, width: 70, height: 96, borderRadius: '35px 35px 30px 30px', background: '#E9B48C', zIndex: 91, boxShadow: '0 10px 20px rgba(0,0,0,.25)'}} />
</>; };

export const HLeo: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.15;
  const qs = [W(2, 'tem'), W(2, 'que'), W(2, 'quanto')];
  return <AbsoluteFill style={{background: NAVY, fontFamily: SANS}}>
    {/* 1 gancho: o barbeiro da cidade */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.07]}>
      <Barbearia t={t} />
      <Cadeira x={360} y={760} />
      <Char t={t} x={340} y={470} s={0.78} {...CLIENTE} sit expr="smile" z={8} />
      <Capa x={340} />
      <Char t={t} x={700} y={460} s={0.82} {...LEO} expr="happy" look={-1} flip armL={-70} z={12} />
      <Maquina x={690} y={640} rot={-40} t={t} />
    </Scene>
    {/* 2 todo mundo marca mandando mensagem */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} bg={SOFT} zoom={[1.0, 1.08]}>
      <Bokeh t={t} n={10} color="47,107,255" />
      <Phone x={300} y={170} w={480} rot={-2}><StatusBar /><div style={{padding: '0 0 0 0', position: 'relative', height: '100%'}}>
        <div style={{padding: '8px 22px 14px', borderBottom: '2px solid #F0F1F4', fontWeight: 900, fontSize: 26, color: '#111'}}>Léo Barbeiro</div>
        <Msg t={t} at={W(1, 'todo')} y={90} txt="Opa, Léo! Tem horário?" />
        <Msg t={t} at={W(1, 'horário')} y={170} txt="Amanhã cedo dá?" />
        <Msg t={t} at={W(1, 'jeito')} y={250} txt="Corte e barba, quanto fica?" />
        <Msg t={t} at={W(1, 'mandando')} y={340} txt="Léo???" />
        <Msg t={t} at={W(1, 'mensagem') + 0.1} y={420} txt="Tô passando aí 🙂" />
      </div></Phone>
    </Scene>
    {/* 3 enxurrada de perguntas */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} bg={NAVY} zoom={[1.02, 1.1]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%,#1C2E6E,#050A1E 75%)', transform: shake(t, qs[2], 10)}} />
      {['Tem horário hoje?', 'Que horas fecha?', 'Quanto é a barba?'].map((q, i) => { const k = P(t, qs[i] - 0.05, qs[i] + 0.3, E.back); return <Abs key={i} style={{left: [90, 380, 160][i], top: [220, 470, 720][i], zIndex: 30, transform: `scale(${k}) rotate(${[-4, 3, -2][i]}deg)`, background: '#fff', borderRadius: 34, padding: '26px 38px', fontWeight: 900, fontSize: 58, color: '#111', boxShadow: '0 30px 60px rgba(0,0,0,.45)'}}>{q}</Abs>; })}
      {(() => { const n = Math.min(27, Math.floor(Math.max(0, t - L(2)) * 9)); return <Abs style={{left: 780, top: 140, width: 190, height: 190, borderRadius: '50%', background: '#E8322F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 92, color: '#fff', zIndex: 40, transform: `scale(${1 + 0.06 * Math.sin(t * 20)})`, boxShadow: '0 0 60px rgba(232,50,47,.6)'}}>{n}</Abs>; })()}
      <Abs style={{left: 0, right: 0, top: 1040, textAlign: 'center', fontWeight: 900, fontSize: 40, color: '#8FA8FF', letterSpacing: '0.12em', zIndex: 40}}>MENSAGENS NÃO LIDAS</Abs>
    </Scene>
    {/* 4 máquina numa mão, celular na outra */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} zoom={[1.0, 1.08]}>
      <Barbearia t={t} />
      <Cadeira x={100} y={760} />
      <Char t={t} x={80} y={470} s={0.78} {...CLIENTE} sit expr={t > W(3, 'outra') ? 'think' : 'neutral'} z={8} look={1} />
      <Capa x={80} />
      <Char t={t} x={520} y={440} s={0.86} {...LEO} expr="think" look={1} armL={-80} armR={-80} z={12} />
      <Maquina x={470} y={600} rot={-60} t={t} z={14} />
      {(() => { const k = P(t, W(3, 'celular') - 0.3, W(3, 'celular') + 0.2, E.back); return <Abs style={{left: 860, top: 560, zIndex: 15, transform: `scale(${k}) rotate(12deg)`}}><Phone x={0} y={0} w={150} z={15} glow={`${B}88`}><div style={{height: '100%', background: '#F1F3F8', padding: 12, paddingTop: 30}}>{[0, 1, 2, 3].map((i) => <div key={i} style={{height: 26, borderRadius: 10, background: i % 2 ? '#DDE3F0' : B, marginTop: 10, width: `${60 + (i * 13) % 35}%`}} />)}</div></Phone></Abs>; })()}
    </Scene>
    {/* 5 "Desculpa, só vi agora!" */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} bg={SOFT} zoom={[1.0, 1.12]}>
      <Char t={t} x={80} y={520} s={0.95} {...LEO} expr="sad" talk={t > L(4) && t < LE(4)} armR={-120} z={10} />
      <Phone x={560} y={260} w={420} rot={3} z={20}><StatusBar /><div style={{position: 'relative', height: '100%'}}>
        <div style={{padding: '8px 22px 14px', borderBottom: '2px solid #F0F1F4', fontWeight: 900, fontSize: 24, color: '#111'}}>Cliente</div>
        <Msg t={t} at={-1} y={80} txt="Tem horário hoje?" w={280} />
        <div style={{position: 'absolute', left: 18, top: 160, fontWeight: 700, fontSize: 16, color: '#aaa'}}>enviada às 10:02 · exemplo</div>
        <Msg t={t} at={L(4) + 0.05} y={210} txt="Desculpa, só vi agora!" me accent={B} w={300} />
        <div style={{position: 'absolute', right: 18, top: 290, fontWeight: 700, fontSize: 16, color: '#aaa', opacity: P(t, L(4) + 0.2, L(4) + 0.4)}}>enviada às 13:47</div>
      </div></Phone>
    </Scene>
    {/* 6 já marcou em outro lugar */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg="#0B0F1E" zoom={[1.0, 1.06]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%,#1A2342,#05070F 75%)'}} />
      <Phone x={300} y={190} w={480}><StatusBar /><div style={{position: 'relative', height: '100%'}}>
        <div style={{padding: '8px 22px 14px', borderBottom: '2px solid #F0F1F4', fontWeight: 900, fontSize: 26, color: '#111'}}>Cliente</div>
        <Msg t={t} at={-1} y={90} txt="Desculpa, só vi agora!" me accent={B} />
        <Msg t={t} at={W(5, 'marcado')} y={180} txt="Já marquei em outro lugar 👍" w={360} />
      </div></Phone>
      <Abs style={{left: 0, right: 0, top: 1080, textAlign: 'center', fontWeight: 900, fontSize: 60, color: '#FF6B6B', letterSpacing: '0.02em', opacity: P(t, W(5, 'outro'), W(5, 'outro') + 0.3), transform: `scale(${P(t, W(5, 'outro'), W(5, 'outro') + 0.35, E.back)})`}}>CLIENTE PERDIDO</Abs>
    </Scene>
    {/* 7 GL12 Studios */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} zoom={[1.0, 1.05]}>
      <BrandPop t={t} at={W(6, 'gl12')} logo="marca/gl12-studios-logo.png" name="GL12 STUDIOS" ac={B} bg={NAVY} />
    </Scene>
    {/* 8 agenda online */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} bg={SOFT} zoom={[1.0, 1.04]}>
      <Bokeh t={t} n={10} color="47,107,255" />
      <Phone x={250} y={120} w={580} glow={`${B}55`}><Agenda t={t} /></Phone>
      <Tap t={t} at={W(7, 'dia') + 0.1} x={537} y={361} />
      <Tap t={t} at={W(7, 'horário') + 0.1} x={370} y={559} />
      <Tap t={t} at={W(7, 'confirma')} x={537} y={659} />
    </Scene>
    {/* 9 o Léo só corta; o celular avisa */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} zoom={[1.0, 1.06]}>
      <Barbearia t={t} />
      <Cadeira x={360} y={760} />
      <Char t={t} x={340} y={470} s={0.78} {...CLIENTE} sit expr="happy" z={8} />
      <Capa x={340} />
      <Char t={t} x={700} y={460} s={0.82} {...LEO} expr="happy" look={-1} flip armL={-70} z={12} />
      <Maquina x={690} y={640} rot={-40} t={t} />
      {(() => { const at = W(8, 'avisa'); const k = P(t, at - 0.1, at + 0.35, E.back); return <Abs style={{left: 90, top: 120, width: 900, zIndex: 60, transform: `translateY(${(1 - k) * -260}px)`, opacity: clamp(k * 2), background: 'rgba(255,255,255,.96)', borderRadius: 34, padding: '26px 30px', display: 'flex', alignItems: 'center', gap: 24, boxShadow: '0 30px 60px rgba(0,0,0,.4)'}}>
        <div style={{width: 80, height: 80, borderRadius: 22, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, color: '#fff', fontWeight: 900}}>✓</div>
        <div><div style={{fontWeight: 800, fontSize: 24, color: '#8A93A6'}}>Agenda · agora</div><div style={{fontWeight: 900, fontSize: 40, color: '#111'}}>Horário confirmado · Qui 15:00</div><div style={{fontWeight: 800, fontSize: 18, color: '#aaa', letterSpacing: '0.1em'}}>EXEMPLO</div></div>
      </Abs>; })()}
    </Scene>
    <CtaLogo t={t} a={ctaA} pressAt={W(9, 'studios') + 0.35} callAt={W(9, 'comenta')} handle="@gl12studios.tec" ac={B} bg="#07090D"
      logo="marca/gl12-studios-logo.png" title="GL12 STUDIOS" sub="Sites · Sistemas · Vídeos" callA="Comenta" callB="AGENDA" />
    <Caption t={t} tl={tl} accent="#5C8DFF" keys={['cidade', 'léo', 'cabelo', 'horário', 'mensagem', 'hoje', 'fecha', 'barba', 'máquina', 'celular', 'agora', 'outro', 'gl12', 'agenda', 'dia', 'sozinho', 'corta', 'confirmado']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
