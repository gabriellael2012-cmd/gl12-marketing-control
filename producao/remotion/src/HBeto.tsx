import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hbeto.json';
import {Abs, Bokeh, Caption, Char, clamp, E, lerp, P, Phone, SANS, Scene, StatusBar, Tags, TL, useFonts} from './Story';
import {BrandPop, Bubble, CtaLogo, tlHelpers} from './HKit';

/* GL12 Studios — "Na minha cidade, todo mundo sabe onde fica a pizzaria do Beto." (historinha 21/12/2026, lote 2) */
const tl = tlj as TL;
const {L, LE, W, len} = tlHelpers(tl);
export const HBETO_LEN = len;
const B = '#2F6BFF', NAVY = '#07102E', SOFT = '#E7EDFF', TOM = '#D9412B';
const BETO = {skin: '#E2A882', hair: '#2B1D16', hairStyle: 'short' as const, shirt: '#FFFFFF', shirt2: '#E6E1DA', pants: '#2B2B30', seed: 15};
const TUR = {skin: '#8D5B3E', hair: '#1D1410', hairStyle: 'curly' as const, shirt: '#F2B134', pants: '#2F3A55', seed: 17};
const VIZ = [{skin: '#F0C7A4', hair: '#6B4A2E', hairStyle: 'bun' as const, shirt: '#3F7D5C', pants: '#2C3550', seed: 19}, {skin: '#C98E6B', hair: '#A7A7A7', hairStyle: 'short' as const, shirt: '#5B6CFF', pants: '#3A3A40', seed: 21}];

const Chapeu: React.FC<{x: number; y: number; s: number; t: number; seed?: number}> = ({x, y, s, t, seed = 15}) => {
  const bob = Math.sin(t * 2.1 + seed) * 4 * s; const rot = Math.sin(t * 1.3 + seed) * 2.5;
  return <Abs style={{left: x, top: y + bob, width: 400 * s, height: 400 * s, zIndex: 30, transform: `rotate(${rot}deg)`, transformOrigin: `${200 * s}px ${300 * s}px`}}>
    <svg viewBox="0 0 400 400" width={400 * s} height={400 * s} style={{overflow: 'visible'}}><circle cx={140} cy={40} r={54} fill="#fff" /><circle cx={200} cy={20} r={62} fill="#fff" /><circle cx={262} cy={40} r={54} fill="#fff" /><rect x={100} y={40} width={200} height={90} rx={14} fill="#fff" /><rect x={96} y={112} width={208} height={30} rx={10} fill="#ECECEC" /></svg>
  </Abs>;
};
export const Pizza: React.FC<{size: number; rot?: number}> = ({size, rot = 0}) => <svg viewBox="0 0 200 200" width={size} height={size} style={{transform: `rotate(${rot}deg)`}}>
  <circle cx={100} cy={100} r={96} fill="#E7B76A" /><circle cx={100} cy={100} r={82} fill={TOM} /><circle cx={100} cy={100} r={78} fill="#F6D36B" opacity={0.85} />
  {[[70, 60], [130, 70], [100, 110], [60, 125], [140, 130], [95, 150]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={13} fill="#B3302A" />)}
  {[[85, 85], [120, 100], [75, 105], [125, 150]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={9} ry={5} fill="#3F7D3A" transform={`rotate(${i * 40} ${a} ${b})`} />)}
</svg>;
const Fachada: React.FC<{t: number}> = ({t}) => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#FFCF9E 0%,#FFE9CF 55%,#CDB9A2 55%,#BCA68C 100%)'}} />
  <Abs style={{left: 80, top: 300, width: 920, height: 760, background: '#F2E6D6', borderRadius: 10}} />
  <Abs style={{left: 60, top: 260, width: 960, height: 120, borderRadius: 12, background: '#1D5C3A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 64, color: '#FFF4E0', letterSpacing: '0.06em'}}>PIZZARIA DO BETO</Abs>
  <Abs style={{left: 140, top: 470, width: 360, height: 300, background: '#3A2418', border: '12px solid #fff', borderRadius: 8, overflow: 'hidden'}}><div style={{position: 'absolute', left: 60, top: 90, width: 240, height: 200, borderRadius: '120px 120px 0 0', background: `radial-gradient(circle at 50% 90%,#FF9A3C ${40 + 10 * Math.sin(t * 9)}%,#7A2A10 75%)`}} /></Abs>
  <Abs style={{left: 620, top: 480, width: 300, height: 580, background: '#7A5236', borderRadius: '8px 8px 0 0'}} />
  <Abs style={{left: 0, top: 1050, width: 1080, height: 20, background: '#9E8B74'}} />
</>;

/* site da pizzaria no celular */
const Site: React.FC<{t: number}> = ({t}) => {
  const hi = (w: string) => { const a = W(7, w); return P(t, a - 0.1, a + 0.25); };
  const sc = clamp((t - W(7, 'endereço')) / 1.2) * 300;
  return <div style={{height: '100%', background: '#FFF8EE', position: 'relative', overflow: 'hidden', fontFamily: SANS}}>
    <StatusBar />
    <div style={{transform: `translateY(${-sc}px)`}}>
      <div style={{padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 12}}><div style={{width: 40, height: 40, borderRadius: 12, background: '#1D5C3A'}} /><div style={{fontWeight: 900, fontSize: 28, color: '#1D2A22'}}>Pizzaria do Beto</div></div>
      <div style={{margin: '10px 20px', height: 250, borderRadius: 24, background: 'linear-gradient(135deg,#2A1A12,#4A2A1A)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: -20, boxShadow: hi('fotos') > 0 ? `0 0 0 ${4 * hi('fotos')}px ${B}` : 'none'}}><Pizza size={200} rot={t * 10} /><div style={{marginLeft: -60}}><Pizza size={150} rot={-t * 12} /></div></div>
      <div style={{margin: '18px 26px 6px', fontWeight: 900, fontSize: 24, color: '#1D5C3A', letterSpacing: '0.1em'}}>CARDÁPIO</div>
      {['Margherita', 'Calabresa', 'Quatro queijos', 'Portuguesa'].map((p, i) => <div key={i} style={{margin: '0 20px 10px', padding: '14px 18px', borderRadius: 16, background: '#fff', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 22, color: '#222', boxShadow: hi('cardápio') > 0 ? `0 0 0 ${3 * hi('cardápio')}px ${B}` : '0 2px 6px rgba(0,0,0,.06)', opacity: 0.4 + 0.6 * hi('cardápio')}}><span>{p}</span><span style={{color: '#999'}}>R$ —</span></div>)}
      <div style={{margin: '18px 26px 6px', fontWeight: 900, fontSize: 24, color: '#1D5C3A', letterSpacing: '0.1em'}}>ONDE FICA</div>
      <div style={{margin: '0 20px', height: 200, borderRadius: 22, overflow: 'hidden', position: 'relative', background: 'repeating-linear-gradient(0deg,#E6EEF2 0 38px,#fff 38px 42px),#E6EEF2', boxShadow: hi('mapa') > 0 ? `0 0 0 ${4 * hi('mapa')}px ${B}` : 'none'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 90, height: 18, background: '#fff'}} /><div style={{position: 'absolute', left: 150, top: 0, bottom: 0, width: 18, background: '#fff'}} />
        <div style={{position: 'absolute', left: 190, top: 40, width: 50, height: 50, borderRadius: '50% 50% 50% 0', background: '#E8322F', transform: `rotate(-45deg) translateY(${-Math.abs(Math.sin(t * 5)) * 10}px)`}} />
      </div>
    </div>
    <div style={{position: 'absolute', left: 20, right: 20, bottom: 40, borderRadius: 22, padding: '20px 0', textAlign: 'center', fontWeight: 900, fontSize: 26, color: '#fff', background: '#25A35A', transform: `scale(${1 + 0.08 * hi('botão') * Math.abs(Math.sin(t * 6))})`, boxShadow: hi('botão') > 0 ? `0 0 30px rgba(37,163,90,.7)` : 'none'}}>Pedir pelo WhatsApp</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center', fontWeight: 800, fontSize: 13, color: '#aaa', letterSpacing: '0.1em'}}>TELA DE EXEMPLO</div>
  </div>;
};

export const HBeto: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.15;
  return <AbsoluteFill style={{background: NAVY, fontFamily: SANS}}>
    {/* 1 gancho: a pizzaria do Beto */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.07]}>
      <Fachada t={t} />
      <Char t={t} x={600} y={500} s={0.74} {...BETO} expr="happy" look={-1} armR={-60} z={12} />
      <Chapeu x={600} y={500} s={0.74} t={t} />
      <Abs style={{left: 180, top: 850, zIndex: 14, transform: `scale(${P(t, W(0, 'beto') - 0.1, W(0, 'beto') + 0.3, E.back)})`}}><Pizza size={300} rot={t * 8} /></Abs>
    </Scene>
    {/* 2 é só perguntar pra qualquer um na rua */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} bg="#FFE9CF" zoom={[1.0, 1.06]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#FFD9A8 0%,#FFF1DE 55%,#CDB9A2 55%)'}} />
      <Char t={t} x={60} y={520} s={0.78} {...VIZ[0]} expr="think" look={1} armR={-110} z={10} />
      <Char t={t} x={560} y={500} s={0.8} {...VIZ[1]} expr="happy" look={1} armR={-150} z={10} />
      <Bubble t={t} at={W(1, 'perguntar') - 0.1} x={120} y={260} w={380} txt="Onde fica a pizzaria do Beto?" size={36} />
      <Bubble t={t} at={W(1, 'rua') - 0.15} x={560} y={240} w={380} txt="Segue reto, na esquina! →" tail="right" size={36} />
    </Scene>
    {/* 3 "Pizzaria boa a gente não precisa procurar." */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} bg="#2A1A12" zoom={[1.0, 1.08]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%,#7A3A1A,#1E120C 75%)'}} />
      <Bokeh t={t} n={14} color="255,170,90" />
      <Char t={t} x={330} y={360} s={1.0} {...BETO} expr="smile" talk={t > L(2) && t < LE(2)} armR={-60} armL={-60} z={10} />
      <Chapeu x={330} y={360} s={1.0} t={t} />
      <Abs style={{left: 300, top: 900, zIndex: 20}}><Pizza size={460} rot={t * 6} /></Abs>
    </Scene>
    {/* 4 quem vinha de fora procurava no Google */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} bg={SOFT} zoom={[1.0, 1.06]}>
      <Bokeh t={t} n={10} color="47,107,255" />
      <Char t={t} x={40} y={560} s={0.82} {...TUR} expr="think" look={1} armR={-120} z={10} />
      <Abs style={{left: 60, top: 1060, width: 150, height: 190, borderRadius: 18, background: '#C0392B', zIndex: 12, boxShadow: 'inset 0 -20px 0 rgba(0,0,0,.15)'}}><div style={{width: 70, height: 26, margin: '-26px auto 0', border: '8px solid #555', borderBottom: 'none', borderRadius: '14px 14px 0 0'}} /></Abs>
      <Phone x={470} y={230} w={500} rot={3} z={20}><StatusBar /><div style={{padding: 20, fontFamily: SANS}}>
        {(() => { const q = 'pizzaria perto de mim'; const n = Math.floor(q.length * clamp((t - L(3)) / 1.3)); return <div style={{border: '2px solid #DDE2EA', borderRadius: 30, padding: '16px 22px', fontWeight: 700, fontSize: 26, color: '#222'}}>🔍 {q.slice(0, n)}<span style={{color: B, opacity: Math.floor(t * 3) % 2}}>|</span></div>; })()}
      </div></Phone>
    </Scene>
    {/* 5 sem cardápio, endereço, telefone */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} bg={NAVY} zoom={[1.02, 1.08]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%,#1C2E6E,#050A1E 75%)'}} />
      {['CARDÁPIO', 'ENDEREÇO', 'TELEFONE'].map((s, i) => { const a = W(4, ['cardápio', 'endereço', 'telefone'][i]); const k = P(t, a - 0.05, a + 0.3, E.back); return <Abs key={i} style={{left: 120, top: 300 + i * 260, width: 840, height: 200, zIndex: 20, transform: `scale(${k})`, borderRadius: 30, background: 'rgba(255,255,255,.07)', border: '2px solid rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', padding: '0 46px', gap: 30, boxSizing: 'border-box'}}>
        <div style={{flex: 1, fontWeight: 900, fontSize: 66, color: '#fff', letterSpacing: '0.02em'}}>{s}</div>
        <div style={{width: 110, height: 110, borderRadius: '50%', background: '#E8322F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 70, color: '#fff', transform: `scale(${P(t, a + 0.15, a + 0.4, E.back)})`}}>✕</div>
      </Abs>; })}
    </Scene>
    {/* 6 achava a pizzaria do lado */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg={SOFT} zoom={[1.0, 1.08]}>
      <Phone x={290} y={200} w={500}><StatusBar /><div style={{padding: 20, fontFamily: SANS}}>
        <div style={{border: '2px solid #DDE2EA', borderRadius: 30, padding: '14px 20px', fontWeight: 700, fontSize: 22, color: '#222'}}>🔍 pizzaria perto de mim</div>
        <div style={{marginTop: 22, padding: 18, borderRadius: 18, background: '#fff', boxShadow: '0 4px 14px rgba(0,0,0,.1)', transform: `scale(${P(t, L(5), L(5) + 0.3, E.back)})`}}><div style={{fontWeight: 900, fontSize: 26, color: '#1a0dab'}}>Outra pizzaria</div><div style={{fontWeight: 700, fontSize: 18, color: '#555', marginTop: 6}}>Cardápio · Endereço · Ligar</div><div style={{color: '#F2B134', fontSize: 20, marginTop: 4}}>★★★★☆</div></div>
        <div style={{marginTop: 16, padding: 18, borderRadius: 18, background: '#F4F5F8', opacity: 0.6}}><div style={{fontWeight: 800, fontSize: 20, color: '#888'}}>Pizzaria do Beto</div><div style={{fontWeight: 700, fontSize: 16, color: '#aaa', marginTop: 6}}>Sem site · sem informações</div></div>
        <div style={{marginTop: 16, fontWeight: 800, fontSize: 13, color: '#aaa', letterSpacing: '0.1em', textAlign: 'center'}}>TELA DE EXEMPLO</div>
      </div></Phone>
    </Scene>
    {/* 7 GL12 Studios */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} zoom={[1.0, 1.05]}>
      <BrandPop t={t} at={W(6, 'gl12')} logo="marca/gl12-studios-logo.png" name="GL12 STUDIOS" ac={B} bg={NAVY} />
    </Scene>
    {/* 8 o site com cardápio, fotos, mapa e botão */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} bg={SOFT} zoom={[1.0, 1.04]}>
      <Bokeh t={t} n={10} color="47,107,255" />
      <Phone x={250} y={120} w={580} glow={`${B}55`}><Site t={t} /></Phone>
    </Scene>
    {/* 9 quem é de fora acha o Beto — e pede */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} zoom={[1.0, 1.06]}>
      <Fachada t={t} />
      <Char t={t} x={600} y={500} s={0.74} {...BETO} expr="happy" look={-1} armR={-120} z={12} />
      <Chapeu x={600} y={500} s={0.74} t={t} />
      <Char t={t} x={140} y={520} s={0.74} {...TUR} expr="happy" look={1} armR={-60} z={12} />
      {(() => { const at = W(8, 'pede'); const k = P(t, at - 0.1, at + 0.35, E.back); return <Abs style={{left: 90, top: 120, width: 900, zIndex: 60, transform: `translateY(${(1 - k) * -260}px)`, opacity: clamp(k * 2), background: 'rgba(255,255,255,.96)', borderRadius: 34, padding: '26px 30px', display: 'flex', alignItems: 'center', gap: 24, boxShadow: '0 30px 60px rgba(0,0,0,.35)'}}>
        <div style={{width: 80, height: 80, borderRadius: 22, background: '#25A35A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40}}>🍕</div>
        <div><div style={{fontWeight: 800, fontSize: 24, color: '#8A93A6'}}>Mensagem · agora</div><div style={{fontWeight: 900, fontSize: 38, color: '#111'}}>"Vi o site! Quero uma calabresa"</div><div style={{fontWeight: 800, fontSize: 18, color: '#aaa', letterSpacing: '0.1em'}}>EXEMPLO</div></div>
      </Abs>; })()}
    </Scene>
    <CtaLogo t={t} a={ctaA} pressAt={W(9, 'studios') + 0.35} callAt={W(9, 'comenta')} handle="@gl12studios.tec" ac={B} bg="#07090D"
      logo="marca/gl12-studios-logo.png" title="GL12 STUDIOS" sub="Sites · Sistemas · Vídeos" callA="Comenta" callB="SITE" callSize={170} />
    <Caption t={t} tl={tl} accent="#5C8DFF" keys={['cidade', 'pizzaria', 'beto', 'rua', 'procurar', 'fora', 'google', 'cardápio', 'endereço', 'telefone', 'lado', 'gl12', 'site', 'fotos', 'mapa', 'botão', 'whatsapp', 'acha', 'pede']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
