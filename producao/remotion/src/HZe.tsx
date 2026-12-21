import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hze.json';
import {Abs, Bokeh, Caption, Char, clamp, E, lerp, P, Phone, SANS, Scene, StatusBar, Tags, TL, useFonts} from './Story';
import {BrandPop, Bubble, CtaLogo, Msg, shake, tlHelpers} from './HKit';

/* GL12 Consulting — "Na minha cidade, todo mundo pede orçamento pro Zé eletricista." (historinha 21/12/2026, lote 2) */
const tl = tlj as TL;
const {L, LE, W, len} = tlHelpers(tl);
export const HZE_LEN = len;
const R = '#E8322F', INK = '#0A0A0A';
const ZE = {skin: '#B97A55', hair: '#2B1D16', hairStyle: 'short' as const, shirt: '#2D3A4F', shirt2: '#202B3C', pants: '#3A3A40', seed: 12};
const CLI = {skin: '#E9B48C', hair: '#8A5A36', hairStyle: 'bun' as const, shirt: '#3F7D5C', pants: '#2C3550', seed: 14};

/* capacete de eletricista por cima do Char (mesma escala) */
const Capacete: React.FC<{x: number; y: number; s: number; t: number; seed?: number; flip?: boolean}> = ({x, y, s, t, seed = 12}) => {
  const bob = Math.sin(t * 2.1 + seed) * 4 * s; const rot = Math.sin(t * 1.3 + seed) * 2.5;
  return <Abs style={{left: x, top: y + bob, width: 400 * s, height: 400 * s, zIndex: 30, transform: `rotate(${rot}deg)`, transformOrigin: `${200 * s}px ${300 * s}px`}}>
    <svg viewBox="0 0 400 400" width={400 * s} height={400 * s}><path d="M82 150 Q90 50 200 46 Q310 50 318 150 Z" fill="#F2B134" /><rect x={64} y={140} width={272} height={26} rx={13} fill="#E09A10" /><rect x={186} y={48} width={28} height={96} rx={10} fill="#FFD25E" /></svg>
  </Abs>;
};
const Casa: React.FC<{x: number; y: number; c: string; lit?: number}> = ({x, y, c, lit = 1}) => <Abs style={{left: x, top: y, width: 300, height: 420}}>
  <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, borderLeft: '150px solid transparent', borderRight: '150px solid transparent', borderBottom: '120px solid #8C4A3A'}} />
  <div style={{position: 'absolute', left: 14, right: 14, top: 120, bottom: 0, background: c}} />
  <div style={{position: 'absolute', left: 50, top: 180, width: 80, height: 80, background: lit ? '#FFE9A0' : '#5A6478', boxShadow: lit ? '0 0 40px #FFD25E' : 'none'}} />
  <div style={{position: 'absolute', left: 170, top: 260, width: 80, height: 160, background: '#6B4A33'}} />
</Abs>;
const Papel: React.FC<{x: number; y: number; rot?: number; s?: number; tag?: string; red?: boolean; z?: number}> = ({x, y, rot = 0, s = 1, tag = 'ORÇAMENTO', red, z = 20}) => <Abs style={{left: x, top: y, width: 220 * s, height: 280 * s, zIndex: z, transform: `rotate(${rot}deg)`, background: '#fff', borderRadius: 10 * s, boxShadow: '0 14px 30px rgba(0,0,0,.3)', padding: 18 * s, boxSizing: 'border-box', fontFamily: SANS}}>
  <div style={{fontWeight: 900, fontSize: 22 * s, color: red ? R : INK, letterSpacing: '0.06em'}}>{tag}</div>
  {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{height: 10 * s, borderRadius: 5 * s, background: '#E3E3E3', marginTop: 16 * s, width: `${90 - (i * 13) % 40}%`}} />)}
</Abs>;

/* quadro do CRM */
const Crm: React.FC<{t: number}> = ({t}) => {
  const aEt = W(7, 'etapa'), aAv = W(7, 'aviso'), aRet = W(7, 'retornar');
  const k = P(t, L(7) - 0.1, L(7) + 0.4, E.back);
  const cols = ['ENVIADO', 'CONVERSANDO', 'FECHADO'];
  const cards: [string, number, number][] = [['Ana · tomadas', 0, 0], ['Carlos · quadro de luz', 0, 1], ['Rita · chuveiro', 1, 0], ['Bruno · fiação', 2, 0]];
  const move = P(t, aEt - 0.1, aEt + 0.5, E.io);
  const alert = t > aAv - 0.05;
  return <Abs style={{left: 50, top: 230, width: 980, height: 900, zIndex: 30, transform: `scale(${k})`, background: '#141416', borderRadius: 34, boxShadow: '0 50px 100px rgba(0,0,0,.5)', overflow: 'hidden', fontFamily: SANS}}>
    <div style={{height: 96, display: 'flex', alignItems: 'center', padding: '0 34px', gap: 16, borderBottom: '2px solid #26262A'}}>
      <div style={{width: 22, height: 22, borderRadius: 6, background: R}} /><div style={{fontWeight: 900, fontSize: 34, color: '#fff'}}>Funil de orçamentos</div><div style={{flex: 1}} /><div style={{fontWeight: 800, fontSize: 20, color: '#77777f', letterSpacing: '0.12em'}}>CRM · TELA DE EXEMPLO</div>
    </div>
    <div style={{display: 'flex', gap: 18, padding: 26}}>
      {cols.map((c, ci) => <div key={ci} style={{flex: 1, height: 720, borderRadius: 22, background: '#1C1C20', padding: 14, boxSizing: 'border-box'}}>
        <div style={{fontWeight: 900, fontSize: 20, color: ci === 2 ? '#2E9E5B' : '#9a9aa3', letterSpacing: '0.12em', padding: '6px 8px 12px'}}>{c}</div>
      </div>)}
    </div>
    {cards.map(([name, col, row], i) => {
      const toCol = i === 0 ? lerp(col, 1, move) : col;
      const isAlert = i === 1 && alert;
      const x = 26 + 14 + toCol * ((980 - 52 - 36) / 3 + 18), y = 96 + 26 + 60 + (i === 0 ? lerp(row, 1, move) : row) * 150;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: 270, height: 130, borderRadius: 18, background: isAlert ? '#2A1313' : '#26262C', border: `2px solid ${isAlert ? R : '#33333A'}`, padding: 16, boxSizing: 'border-box', transform: isAlert ? `scale(${1 + 0.04 * Math.sin(t * 10)})` : undefined, boxShadow: isAlert ? `0 0 40px ${R}66` : 'none'}}>
        <div style={{fontWeight: 800, fontSize: 22, color: '#fff'}}>{name}</div>
        <div style={{fontWeight: 700, fontSize: 17, color: isAlert ? '#FF8A85' : '#8a8a93', marginTop: 10}}>{isAlert ? '🔔 Parado há 5 dias' : 'atualizado hoje'}</div>
        {isAlert && t > aRet - 0.1 && <div style={{marginTop: 8, display: 'inline-block', fontWeight: 900, fontSize: 17, color: '#fff', background: R, borderRadius: 10, padding: '4px 12px', transform: `scale(${P(t, aRet - 0.1, aRet + 0.2, E.back)})`}}>RETORNAR</div>}
      </div>;
    })}
  </Abs>;
};

export const HZe: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.15;
  return <AbsoluteFill style={{background: INK, fontFamily: SANS}}>
    {/* 1 gancho: o Zé eletricista da cidade */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.07]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#9FD0F5 0%,#E2F2FF 52%,#CFC2AE 52%)'}} />
      <Casa x={20} y={600} c="#F4E3C3" /><Casa x={390} y={560} c="#E8EFE4" /><Casa x={760} y={600} c="#F6DCD0" />
      <Abs style={{left: 340, top: 260, width: 22, height: 760, background: '#6B5847', zIndex: 3}} />
      <svg style={{position: 'absolute', left: 0, top: 0, zIndex: 3}} width={1080} height={900}><path d="M0 330 Q180 400 350 300 Q520 380 700 310 Q880 390 1080 320" stroke="#333" strokeWidth={5} fill="none" /></svg>
      <Char t={t} x={560} y={560} s={0.72} {...ZE} expr="happy" look={-1} armR={-40} z={12} />
      <Capacete x={560} y={560} s={0.72} t={t} />
      {[0, 1, 2].map((i) => { const at = W(0, 'orçamento') + i * 0.2; const k = P(t, at, at + 0.5, E.back); return <Papel key={i} x={70 + i * 150} y={lerp(1100, 980 - i * 40, k)} rot={-12 + i * 10} s={0.7 * k} z={20} />; })}
    </Scene>
    {/* 2 vai, olha, mede e manda o preço */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} bg="#F1ECE4" zoom={[1.0, 1.06]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#F4EFE7,#E6DED1)'}} />
      <Abs style={{left: 120, top: 280, width: 150, height: 220, borderRadius: 16, background: '#fff', boxShadow: '0 10px 20px rgba(0,0,0,.12)'}}><div style={{position: 'absolute', left: 45, top: 70, width: 60, height: 80, borderRadius: 12, border: '6px solid #ccc'}} /></Abs>
      {(() => { const k = P(t, W(1, 'mede') - 0.1, W(1, 'mede') + 0.5, E.io); return <Abs style={{left: 290, top: 400, width: 460 * k, height: 34, background: 'repeating-linear-gradient(90deg,#F2B134 0 18px,#E09A10 18px 20px)', zIndex: 15}} />; })()}
      <Char t={t} x={600} y={420} s={0.8} {...ZE} expr="think" look={-1} flip armL={-80} z={12} />
      <Capacete x={600} y={420} s={0.8} t={t} />
      {(() => { const k = P(t, W(1, 'manda') - 0.2, W(1, 'manda') + 0.3, E.back); return <Abs style={{left: 250, top: 860, transform: `scale(${k})`, zIndex: 30}}><Phone x={0} y={0} w={300} z={30}><StatusBar /><div style={{position: 'relative', height: '100%'}}><Msg t={t} at={W(1, 'manda')} y={60} txt="Orçamento: troca do quadro de luz · R$ 480 (exemplo)" me accent={R} w={240} /></div></Phone></Abs>; })()}
    </Scene>
    {/* 3 "Se o cliente quiser, ele me chama." */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} bg="#F1ECE4" zoom={[1.0, 1.08]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%,#FFFFFF,#E6DED1 70%)'}} />
      <Char t={t} x={300} y={420} s={1.0} {...ZE} expr="smile" talk={t > L(2) && t < LE(2)} armR={-140} z={12} />
      <Capacete x={300} y={420} s={1.0} t={t} />
      <Abs style={{left: 760, top: 540, fontSize: 120, zIndex: 20, transform: `scale(${P(t, L(2) + 0.2, L(2) + 0.5, E.back)})`}}>👍</Abs>
    </Scene>
    {/* 4 o cliente esquecia — e o Zé também */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} bg="#E7E1D8" zoom={[1.0, 1.05]}>
      <Abs style={{left: 0, top: 0, width: 540, height: 1920, background: '#EFE7DA'}} /><Abs style={{left: 540, top: 0, width: 540, height: 1920, background: '#DCE3EC'}} />
      <Abs style={{left: 537, top: 0, width: 6, height: 1920, background: '#fff', zIndex: 5}} />
      <Char t={t} x={60} y={520} s={0.78} {...CLI} lounge expr="neutral" armR={-90} z={10} />
      <Abs style={{left: 120, top: 260, width: 300, zIndex: 20}}>{['Promoção!', 'Grupo da família (34)', 'Boleto vence hoje', 'Orçamento do Zé'].map((m, i) => { const sink = P(t, L(3) + 0.2, W(3, 'esquecia') + 0.3); return <div key={i} style={{background: i === 3 ? '#fff' : '#f7f7f7', border: i === 3 ? `3px solid ${R}` : '2px solid #e5e5e5', borderRadius: 16, padding: '12px 16px', marginTop: 10, fontWeight: 800, fontSize: 22, color: '#222', transform: `translateY(${i === 3 ? sink * 60 : -sink * 0}px)`, opacity: i === 3 ? 1 - sink * 0.8 : 1}}>{m}</div>; })}</Abs>
      <Char t={t} x={600} y={480} s={0.78} {...ZE} expr="think" look={1} armL={-150} armR={-150} z={10} />
      <Capacete x={600} y={480} s={0.78} t={t} />
      {(() => { const k = P(t, W(3, 'zé'), W(3, 'zé') + 0.3, E.back); return <Abs style={{left: 780, top: 300, zIndex: 20, transform: `scale(${k})`}}><div style={{width: 120, height: 120, borderRadius: '50%', background: '#FFE9A0', boxShadow: '0 0 60px #FFD25E'}} /><div style={{width: 50, height: 40, margin: '0 auto', background: '#999', borderRadius: 6}} /></Abs>; })()}
      <Abs style={{left: 0, width: 540, top: 1130, textAlign: 'center', fontWeight: 900, fontSize: 40, color: '#8a7a66', zIndex: 20, letterSpacing: '0.08em'}}>CLIENTE</Abs>
      <Abs style={{left: 540, width: 540, top: 1130, textAlign: 'center', fontWeight: 900, fontSize: 32, color: '#66748a', zIndex: 20, letterSpacing: '0.06em', opacity: P(t, W(3, 'zé'), W(3, 'zé') + 0.3)}}>ZÉ, EM OUTRA OBRA</Abs>
    </Scene>
    {/* 5 ninguém voltava a falar */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} bg="#141416" zoom={[1.02, 1.08]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%,#2A2A30,#0A0A0B 75%)'}} />
      {Array.from({length: 7}).map((_, i) => { const at = L(4) + i * 0.32; const k = P(t, at, at + 0.3, E.back); return <Abs key={i} style={{left: 120 + (i % 3) * 270, top: 250 + Math.floor(i / 3) * 300 + (i % 2) * 40, transform: `scale(${k}) rotate(${(i % 3 - 1) * 6}deg)`, zIndex: 10 + i}}><Papel x={0} y={0} s={0.9} tag="ENVIADO" /><div style={{position: 'absolute', left: 10, top: 222, fontWeight: 800, fontSize: 20, color: '#aaa', fontFamily: SANS}}>sem resposta</div></Abs>; })}
    </Scene>
    {/* 6 "Eu mandei tanto orçamento esse mês… e fechei quase nada." */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg="#140707" zoom={[1.0, 1.12]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%,#4A1212,#0A0303 72%)', transform: shake(t, W(5, 'nada'), 10)}} />
      <Char t={t} x={330} y={360} s={1.0} {...ZE} expr={t > W(5, 'fechei') ? 'sad' : 'think'} talk={t > L(5) && t < LE(5)} armL={-30} armR={-30} z={10} />
      <Capacete x={330} y={360} s={1.0} t={t} />
      {Array.from({length: 9}).map((_, i) => <Papel key={i} x={40 + (i % 3) * 30} y={1040 - i * 34} rot={(i % 4 - 1.5) * 5} s={0.8} tag="ENVIADO" z={20 + i} />)}
      {(() => { const k = P(t, W(5, 'fechei'), W(5, 'fechei') + 0.3, E.back); return <Abs style={{left: 800, top: 1080, transform: `scale(${k})`, zIndex: 30}}><Papel x={0} y={0} s={0.8} tag="FECHADO" red z={30} /></Abs>; })()}
    </Scene>
    {/* 7 GL12 Consulting */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} zoom={[1.0, 1.05]}>
      <BrandPop t={t} at={W(6, 'gl12')} logo="marca/gl12-consulting-logo.png" logoScale={1.18} name="GL12 CONSULTING" ac={R} bg={INK} />
    </Scene>
    {/* 8 CRM: etapas + aviso de parado */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} bg="#0A0A0A" zoom={[1.0, 1.04]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%,#3A1212,#0A0A0A 70%)'}} />
      <Bokeh t={t} n={10} color="232,50,47" />
      <Crm t={t} />
    </Scene>
    {/* 9 o Zé retorna, o cliente lembra dele */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} bg="#F1ECE4" zoom={[1.0, 1.06]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#F4EFE7,#E6DED1)'}} />
      <Char t={t} x={60} y={440} s={0.86} {...ZE} expr="happy" armR={-140} z={10} />
      <Capacete x={60} y={440} s={0.86} t={t} />
      <Char t={t} x={640} y={480} s={0.8} {...CLI} expr="happy" look={-1} flip armL={-140} z={10} />
      <Bubble t={t} at={L(8) + 0.3} x={110} y={170} w={420} txt="Oi! Vamos fechar?" tail="left" size={38} />
      <Bubble t={t} at={W(8, 'lembra') - 0.1} x={560} y={250} w={420} txt="Fechado, Zé!" tail="right" size={38} />
      {(() => { const k = P(t, W(8, 'lembra'), W(8, 'lembra') + 0.35, E.back); return <Abs style={{left: 360, top: 980, zIndex: 30, transform: `scale(${k})`}}><Papel x={0} y={0} s={1.0} tag="FECHADO ✓" red z={30} /></Abs>; })()}
    </Scene>
    <CtaLogo t={t} a={ctaA} pressAt={W(9, 'consulting') + 0.4} callAt={W(9, 'comenta')} handle="@gl12.consulting" ac={R} bg="#0A0A0A"
      logo="marca/gl12-consulting-logo.png" logoScale={1.18} title="GL12 CONSULTING" sub="CRM · Planilhas · Consultoria" callA="Comenta" callB="CRM" callSize={170} />
    <Caption t={t} tl={tl} accent="#FF5A55" keys={['cidade', 'orçamento', 'zé', 'eletricista', 'mede', 'manda', 'preço', 'chama', 'esquecia', 'também', 'ninguém', 'tanto', 'nada', 'gl12', 'crm', 'etapa', 'parado', 'aviso', 'retornar', 'esquece', 'lembra']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
