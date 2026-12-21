import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hfiado.json';
import {Abs, Bokeh, Caption, Char, clamp, E, lerp, P, Phone, SANS, Scene, StatusBar, Tags, TL, useFonts} from './Story';
import {BrandPop, Bubble, CtaLogo, shake, tlHelpers} from './HKit';

/* GL12 Consulting — "Na minha cidade, todo mundo compra fiado no Seu Jorge." (historinha 21/12/2026) */
const tl = tlj as TL;
const {L, LE, W, len} = tlHelpers(tl);
export const HFIADO_LEN = len;
const R = '#E8322F', INK = '#0A0A0A', PAPER = '#FBF7EC';
const JORGE = {skin: '#C98E6B', hair: '#A7A7A7', hairStyle: 'short' as const, shirt: '#FFFFFF', shirt2: '#E6E1DA', pants: '#2B2B30', seed: 3};
const CLIENTES = [
  {skin: '#E9B48C', hair: '#5A3A22', hairStyle: 'bun' as const, shirt: '#3F7D5C', pants: '#2C3550', seed: 5},
  {skin: '#8D5B3E', hair: '#1D1410', hairStyle: 'curly' as const, shirt: '#F2B134', pants: '#22283A', seed: 7},
  {skin: '#F0C7A4', hair: '#2B1D16', hairStyle: 'short' as const, shirt: '#5B6CFF', pants: '#3A3A40', seed: 9},
];
const HAND = '"Caveat", cursive';
const ITENS = ['Dona Cida — pão e leite', 'Zé — 2 refrigerantes', 'Marta — arroz e feijão', 'Seu Lúcio — café', 'Bia — biscoito'];

/* fachada da mercearia */
const Loja: React.FC<{t: number}> = ({t}) => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#BFE3FF 0%,#E9F5FF 55%,#D9CDBE 55%,#CBBBA6 100%)'}} />
  <Abs style={{left: 60, top: 260, width: 960, height: 760, background: '#F4EBDD', borderRadius: 10, boxShadow: '0 30px 60px rgba(0,0,0,.18)'}} />
  <Abs style={{left: 40, top: 230, width: 1000, height: 120, borderRadius: 12, background: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 64, color: '#fff', letterSpacing: '0.06em'}}>MERCEARIA DO JORGE</Abs>
  <Abs style={{left: 40, top: 350, width: 1000, height: 90, display: 'flex', overflow: 'hidden', borderRadius: '0 0 40px 40px'}}>
    {Array.from({length: 10}).map((_, i) => <div key={i} style={{flex: 1, background: i % 2 ? '#fff' : R, transform: `translateY(${Math.sin(t * 3 + i) * 3}px)`}} />)}
  </Abs>
  <Abs style={{left: 140, top: 520, width: 300, height: 260, background: '#CFE6F7', border: '12px solid #fff', borderRadius: 8}} />
  <Abs style={{left: 620, top: 500, width: 320, height: 520, background: '#7A5236', borderRadius: '8px 8px 0 0'}} />
  <Abs style={{left: 0, top: 1010, width: 1080, height: 20, background: '#9E8B74'}} />
</>;

/* balcão */
const Balcao: React.FC<{y?: number}> = ({y = 820}) => <Abs style={{left: 0, top: y, width: 1080, height: 600, zIndex: 20}}>
  <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 36, background: '#8A5A36', borderRadius: 6}} />
  <div style={{position: 'absolute', left: 30, right: 30, top: 36, bottom: 0, background: 'repeating-linear-gradient(90deg,#B07A4E 0 90px,#A06C42 90px 96px)'}} />
</Abs>;

/* caderninho com letra de mão */
const Caderno: React.FC<{t: number; a: number; n: number; wet?: number; x?: number; y?: number; s?: number; rot?: number}> = ({t, a, n, wet = 0, x = 190, y = 260, s = 1, rot = -4}) => <Abs style={{left: x, top: y, width: 700, height: 900, zIndex: 30, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 50%'}}>
  <div style={{position: 'absolute', inset: 0, background: PAPER, borderRadius: 18, boxShadow: '0 40px 80px rgba(0,0,0,.35)', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 90, top: 0, bottom: 0, width: 3, background: '#F2A0A0'}} />
    {Array.from({length: 14}).map((_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 150 + i * 56, height: 2, background: '#C9D8EE'}} />)}
    <div style={{position: 'absolute', left: 120, top: 60, fontFamily: HAND, fontWeight: 700, fontSize: 64, color: '#1F3A8A', filter: `blur(${wet * 7}px)`}}>FIADO</div>
    {ITENS.slice(0, n).map((it, i) => {
      const k = clamp((t - a - i * 0.45) / 0.5);
      return <div key={i} style={{position: 'absolute', left: 120, top: 158 + i * 112, fontFamily: HAND, fontWeight: 700, fontSize: 50, color: '#1F3A8A', whiteSpace: 'nowrap', clipPath: `inset(0 ${100 - k * 100}% 0 0)`, filter: `blur(${wet * (5 + i * 1.5)}px)`, transform: `translateY(${wet * i * 6}px)`}}>{it}</div>;
    })}
    {wet > 0 && Array.from({length: 7}).map((_, i) => <div key={i} style={{position: 'absolute', left: 120 + i * 80, top: 140, width: 26, height: 80 + wet * (300 + (i % 3) * 140), borderRadius: 13, background: 'rgba(31,58,138,.22)', filter: 'blur(4px)'}} />)}
    {wet > 0 && <div style={{position: 'absolute', left: 250, top: 300, width: 520 * wet, height: 420 * wet, borderRadius: '45% 55% 50% 50%', background: 'radial-gradient(circle,rgba(120,80,40,.35),rgba(120,80,40,0) 70%)'}} />}
  </div>
</Abs>;

/* planilha de contas a receber */
const Planilha: React.FC<{t: number}> = ({t}) => {
  const cA = W(7, 'quem'), cB = W(7, 'quanto'), cC = W(7, 'vence');
  const rows = [['Dona Cida', 'R$ 18,00', '05/01'], ['Zé', 'R$ 12,00', '05/01'], ['Marta', 'R$ 31,50', '10/01'], ['Seu Lúcio', 'R$ 9,00', '10/01'], ['Bia', 'R$ 6,50', '15/01']];
  const col = (c: number, at: number) => ({opacity: P(t, at + c * 0.0, at + 0.25), transform: `translateY(${(1 - P(t, at, at + 0.3)) * 20}px)`});
  const k = P(t, L(7) - 0.1, L(7) + 0.4, E.back);
  return <Abs style={{left: 120, top: 250, width: 840, height: 860, zIndex: 30, transform: `scale(${k})`, background: '#fff', borderRadius: 34, boxShadow: '0 50px 100px rgba(0,0,0,.45)', overflow: 'hidden', fontFamily: SANS}}>
    <div style={{height: 110, background: INK, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 20}}>
      <div style={{width: 22, height: 22, borderRadius: 6, background: R}} />
      <div style={{fontWeight: 900, fontSize: 38, color: '#fff'}}>Contas a receber</div>
      <div style={{flex: 1}} />
      <div style={{fontWeight: 800, fontSize: 22, color: '#9a9a9a', letterSpacing: '0.1em'}}>PLANILHA FINANCEIRA</div>
    </div>
    <div style={{display: 'grid', gridTemplateColumns: '1.3fr 1fr 0.8fr', padding: '26px 40px 10px', fontWeight: 900, fontSize: 28, color: R, letterSpacing: '0.06em'}}>
      <div style={col(0, cA)}>QUEM COMPROU</div><div style={col(1, cB)}>QUANTO</div><div style={col(2, cC)}>VENCE</div>
    </div>
    {rows.map((r, i) => <div key={i} style={{display: 'grid', gridTemplateColumns: '1.3fr 1fr 0.8fr', padding: '0 40px', height: 104, alignItems: 'center', borderTop: '2px solid #F0ECE6', fontWeight: 800, fontSize: 38, color: INK}}>
      <div style={{opacity: P(t, cA + 0.1 + i * 0.08, cA + 0.3 + i * 0.08)}}>{r[0]}</div>
      <div style={{opacity: P(t, cB + 0.1 + i * 0.08, cB + 0.3 + i * 0.08)}}>{r[1]}</div>
      <div style={{opacity: P(t, cC + 0.1 + i * 0.08, cC + 0.3 + i * 0.08), color: '#555'}}>{r[2]}</div>
    </div>)}
    <div style={{position: 'absolute', left: 40, bottom: 34, fontWeight: 800, fontSize: 22, letterSpacing: '0.12em', color: '#9a9a9a'}}>VALORES DE EXEMPLO</div>
  </Abs>;
};

export const HFiado: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.15;
  const crack = W(3, 'molhou');
  return <AbsoluteFill style={{background: INK, fontFamily: SANS}}>
    {/* 1 gancho: a mercearia e a fila */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.07]}>
      <Loja t={t} />
      {CLIENTES.map((c, i) => <Char key={i} t={t} x={60 + i * 250} y={720 - (i === 1 ? 10 : 0)} s={0.62} {...c} expr="smile" look={1} z={22 + i} armR={i === 0 ? -40 : -8} />)}
      <Char t={t} x={780} y={700} s={0.66} {...JORGE} expr="happy" look={-1} flip z={25} armL={-30} />
    </Scene>
    {/* 2 "anota aí" — caderninho */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} bg="#2A1F18" zoom={[1.02, 1.1]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%,#5A4434,#1E1611 75%)'}} />
      <Caderno t={t} a={W(1, 'anota') - 0.2} n={5} />
      <Bubble t={t} at={W(1, 'anota') - 0.15} x={540} y={130} w={420} txt={<span style={{fontFamily: HAND, fontSize: 64}}>"anota aí!"</span>} tail="left" />
      {(() => { const k = clamp((t - W(1, 'caderninho') + 0.6) / 2); return <Abs style={{left: 260 + k * 420, top: 360 + Math.floor(k * 5) * 112 + Math.sin(t * 30) * 6, zIndex: 40, transform: 'rotate(35deg)'}}><div style={{width: 26, height: 230, borderRadius: 8, background: 'linear-gradient(90deg,#F2B134,#E09A10)'}} /><div style={{width: 0, height: 0, marginLeft: 0, borderLeft: '13px solid transparent', borderRight: '13px solid transparent', borderTop: '34px solid #E9C9A0'}} /></Abs>; })()}
    </Scene>
    {/* 3 Seu Jorge: "Fim do mês, todo mundo acerta" */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} bg="#F4EBDD" zoom={[1.0, 1.08]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#F4EBDD 0%,#EADCC6 100%)'}} />
      {Array.from({length: 4}).map((_, r) => <Abs key={r} style={{left: 70, top: 200 + r * 150, width: 940, height: 14, background: '#B98E67', borderRadius: 4}}>{Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 20 + i * 104, top: -92, width: 70, height: 92, borderRadius: 10, background: ['#E8322F', '#F2B134', '#3F7D5C', '#5B6CFF', '#fff'][(i + r) % 5], boxShadow: 'inset 0 -10px 0 rgba(0,0,0,.12)'}} />)}</Abs>)}
      <Abs style={{left: 760, top: 160, width: 220, height: 250, background: '#fff', borderRadius: 14, boxShadow: '0 16px 30px rgba(0,0,0,.18)', zIndex: 5, fontFamily: SANS, textAlign: 'center', overflow: 'hidden'}}><div style={{background: R, color: '#fff', fontWeight: 900, fontSize: 30, padding: 10}}>DEZEMBRO</div><div style={{fontWeight: 900, fontSize: 130, color: INK}}>{Math.min(31, 22 + Math.floor(Math.max(0, t - L(2)) * 3))}</div></Abs>
      <Char t={t} x={300} y={420} s={0.95} {...JORGE} expr="smile" talk={t > L(2) && t < LE(2)} armR={-50} z={10} />
      <Balcao y={1010} />
    </Scene>
    {/* 4 o caderno molhou */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} bg="#1E1611" zoom={[1.0, 1.05]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%,#4A3828,#140E0A 75%)', transform: shake(t, crack, 14)}} />
      <Caderno t={t} a={-10} n={5} wet={P(t, crack, crack + 1.6, E.out)} />
      {(() => { const k = P(t, crack - 0.5, crack, E.inq); return <Abs style={{left: 650, top: 90, zIndex: 50, transform: `rotate(${lerp(0, 75, k)}deg)`, transformOrigin: '30% 90%'}}><div style={{width: 170, height: 190, borderRadius: '10px 10px 50px 50px', background: '#fff', boxShadow: 'inset -20px 0 0 rgba(0,0,0,.08)'}} /><div style={{position: 'absolute', right: -60, top: 40, width: 70, height: 90, borderRadius: '0 40px 40px 0', border: '16px solid #fff', borderLeft: 'none'}} /></Abs>; })()}
      {t > crack - 0.1 && Array.from({length: 14}).map((_, i) => { const d = t - crack + 0.1; return <Abs key={i} style={{left: 600 + Math.cos(i) * 40 - d * (60 + i * 18) * Math.cos(i * 0.7), top: 300 + d * d * 900 + i * 6, width: 22, height: 30, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#6B4528', opacity: clamp(1 - d / 1.6), zIndex: 45}} />; })}
    </Scene>
    {/* 5 ninguém lembrava */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} bg="#F4EBDD" zoom={[1.0, 1.06]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#F7F0E5,#E9DCC8)'}} />
      {CLIENTES.map((c, i) => <React.Fragment key={i}>
        <Char t={t} x={40 + i * 340} y={520} s={0.72} {...c} expr="think" look={i - 1} z={10} armR={-110} />
        <Bubble t={t} at={L(4) + 0.15 + i * 0.25} x={90 + i * 340} y={300} w={200} txt={<span style={{fontSize: 90, color: R}}>?</span>} tail="left" />
      </React.Fragment>)}
      <Abs style={{left: 0, right: 0, top: 160, textAlign: 'center', fontWeight: 900, fontSize: 62, color: INK, letterSpacing: '-0.02em', opacity: P(t, W(4, 'quanto'), W(4, 'quanto') + 0.3)}}>"Era quanto mesmo?"</Abs>
    </Scene>
    {/* 6 "Eu vendi. Só não sei pra quem." */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg="#140707" zoom={[1.0, 1.16]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%,#5A1414,#0A0303 72%)'}} />
      <Char t={t} x={340} y={400} s={1.0} {...JORGE} expr={t < W(5, 'só') ? 'sad' : 'shock'} talk={t > L(5) && t < LE(5)} armL={-40} armR={-40} z={10} />
      <Caderno t={t} a={-10} n={5} wet={1} x={310} y={950} s={0.6} rot={6} />
    </Scene>
    {/* 7 GL12 Consulting */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} zoom={[1.0, 1.05]}>
      <BrandPop t={t} at={W(6, 'gl12')} logo="marca/gl12-consulting-logo.png" logoScale={1.18} name="GL12 CONSULTING" ac={R} bg={INK} />
    </Scene>
    {/* 8 planilha financeira — contas a receber */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} bg="#141414" zoom={[1.0, 1.04]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%,#3A1212,#0A0A0A 70%)'}} />
      <Bokeh t={t} n={10} color="232,50,47" />
      <Planilha t={t} />
    </Scene>
    {/* 9 o fiado continua, com nome e data */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} bg="#F4EBDD" zoom={[1.0, 1.06]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#F7F0E5,#E9DCC8)'}} />
      <Char t={t} x={80} y={420} s={0.92} {...JORGE} expr="happy" armR={-120} z={10} />
      <Char t={t} x={640} y={470} s={0.8} {...CLIENTES[0]} expr="smile" look={-1} flip z={10} armL={-60} />
      <Phone x={330} y={240} w={300} rot={-4} z={30}><StatusBar /><div style={{padding: '10px 18px', fontFamily: SANS}}>
        <div style={{fontWeight: 900, fontSize: 22, color: INK}}>Contas a receber</div>
        {[['Dona Cida', '05/01'], ['Zé', '05/01'], ['Marta', '10/01'], ['Seu Lúcio', '10/01']].map((r, i) => <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, fontWeight: 800, fontSize: 19, color: '#333'}}><span>{r[0]}</span><span style={{color: '#888'}}>{r[1]}</span><span style={{width: 26, height: 26, borderRadius: 13, background: i === 0 && t > W(8, 'nome') ? '#2E9E5B' : '#eee', color: '#fff', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i === 0 && t > W(8, 'nome') ? '✓' : ''}</span></div>)}
        <div style={{marginTop: 22, fontSize: 13, fontWeight: 800, color: '#aaa', letterSpacing: '0.1em'}}>EXEMPLO</div>
      </div></Phone>
      {[['NOME', W(8, 'nome')], ['DATA', W(8, 'data')]].map(([s, at], i) => <Abs key={i} style={{left: 180 + i * 400, top: 140, zIndex: 40, transform: `scale(${P(t, at as number, (at as number) + 0.3, E.back)})`, background: R, color: '#fff', fontWeight: 900, fontSize: 52, borderRadius: 26, padding: '14px 34px'}}>{s as string} ✓</Abs>)}
    </Scene>
    <CtaLogo t={t} a={ctaA} pressAt={W(9, 'consulting') + 0.4} callAt={W(9, 'comenta')} handle="@gl12.consulting" ac={R} bg="#0A0A0A"
      logo="marca/gl12-consulting-logo.png" logoScale={1.18} title="GL12 CONSULTING" sub="Planilhas · CRM · Consultoria" callA="Comenta" callB="PLANILHA" callSize={124} />
    <Caption t={t} tl={tl} accent="#FF5A55" keys={['cidade', 'fiado', 'jorge', 'anota', 'caderninho', 'mês', 'acerta', 'molhou', 'borrado', 'data', 'ninguém', 'devia', 'vendi', 'quem', 'gl12', 'planilha', 'receber', 'quanto', 'vence', 'nome']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
