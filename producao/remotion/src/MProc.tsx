import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './mproc.json';
import {Abs, Caption, clamp, Cta, E, Img, lerp, P, Scene, staticFile, Tags, TL, SANS} from './Story';

const tl = tlj as TL;
export const MPROC_LEN = Math.round(tl.total * 60);
const R = '#E8322F', BK = '#0E0E10', G = '#8a8d94';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };

const Dots: React.FC = () => <AbsoluteFill style={{background: `radial-gradient(70% 50% at 50% 40%, #1C1C20 0%, ${BK} 70%)`}}><svg width={1080} height={1920} style={{position: 'absolute'}}>{Array.from({length: 24 * 42}).map((_, i) => <circle key={i} cx={(i % 24) * 46 + 12} cy={Math.floor(i / 24) * 46 + 12} r={1.6} fill="#ffffff" opacity={0.07} />)}</svg></AbsoluteFill>;
const Title: React.FC<{t: number; at: number; top: number; size: number; color?: string; children: React.ReactNode; w?: number}> = ({t, at, top, size, color = '#fff', children, w = 900}) => { if (t < at) return null; const k = P(t, at, at + 0.35); return <Abs style={{left: 0, right: 0, top, height: size * 1.2, overflow: 'hidden', zIndex: 30}}><div style={{textAlign: 'center', fontFamily: SANS, fontWeight: w, fontSize: size, color, letterSpacing: '-0.04em', lineHeight: 1.1, transform: `translateY(${(1 - k) * size * 1.2}px)`}}>{children}</div></Abs>; };
const SRC = [['Pedidos', 200, 360], ['WhatsApp', 860, 360], ['Estoque', 120, 760], ['Financeiro', 960, 760], ['Entregas', 200, 1160], ['Clientes', 860, 1160]] as const;
const CX = 540, CY = 760;

export const MProc: React.FC = () => {
  const t = useCurrentFrame() / 60;
  const ctaA = LE(5) + 0.2;
  const STEPS = [['Pedido', 'Atendimento', ['Dados do cliente', 'Produto e quantidade', 'Forma de pagamento']], ['Separação', 'Estoque', ['Conferir produto', 'Embalar', 'Etiquetar']], ['Entrega', 'Logística', ['Rota definida', 'Cliente avisado', 'Comprovante']], ['Pós-venda', 'Atendimento', ['Mensagem de obrigado', 'Pedir avaliação', 'Oferecer recompra']]] as const;
  return <AbsoluteFill style={{background: BK, fontFamily: SANS}}>
    {/* 0–1 tudo passa por você */}
    <Scene t={t} a={0} b={L(2) - 0.1} base={1} zoom={[1.0, 1.08]}>
      <Dots />
      <svg width={1080} height={1920} style={{position: 'absolute', zIndex: 5}}>
        {SRC.map(([n, x, y], i) => { const k = P(t, 0.2 + i * 0.1, 0.7 + i * 0.1, E.io); const jam = P(t, L(1), L(1) + 1.2); const len = Math.hypot(CX - x, CY - y);
          return <line key={n} x1={x} y1={y} x2={CX} y2={CY} stroke={jam > 0 ? R : '#4a4b52'} strokeOpacity={0.5 + jam * 0.4} strokeWidth={4} strokeDasharray={len} strokeDashoffset={len * (1 - k)} />; })}
        {SRC.map(([n, x, y], i) => Array.from({length: 4}).map((_, j) => { const speed = lerp(0.8, 0.15, P(t, L(1), L(1) + 1.5)); const ph = ((t * speed + j / 4 + i * 0.13) % 1); const pr = Math.min(ph, lerp(1, 0.82, P(t, L(1), L(1) + 1))); return t > 0.8 ? <circle key={`${n}${j}`} cx={lerp(x, CX, pr)} cy={lerp(y, CY, pr)} r={9} fill={t > L(1) ? R : '#fff'} /> : null; }))}
      </svg>
      {SRC.map(([n, x, y], i) => { const k = P(t, 0.15 + i * 0.1, 0.5 + i * 0.1, E.back); return <Abs key={n} style={{left: x - 110, top: y - 40, width: 220, height: 80, borderRadius: 40, background: '#1E1F24', border: '2px solid #34353c', color: '#e6e6e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700, zIndex: 10, transform: `scale(${k})`}}>{n}</Abs>; })}
      {(() => { const pulse = 1 + 0.06 * Math.sin(t * (t > L(1) ? 14 : 6)); const k = P(t, 0.1, 0.5, E.back); return <Abs style={{left: CX - 130, top: CY - 130, width: 260, height: 260, borderRadius: '50%', background: R, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900, letterSpacing: '0.02em', zIndex: 12, transform: `scale(${k * pulse})`, boxShadow: `0 0 ${60 + 60 * P(t, L(1), L(1) + 1)}px ${R}99`}}>VOCÊ</Abs>; })()}
      {Array.from({length: 9}).map((_, i) => { const k = P(t, L(1) + 0.3 + i * 0.12, L(1) + 0.6 + i * 0.12, E.back); return <Abs key={i} style={{left: CX - 120 + (i % 3) * 8, top: CY + 150 + i * 22, width: 240, height: 34, borderRadius: 8, background: '#2a2b31', border: `2px solid ${R}88`, zIndex: 11, transform: `scale(${k}) rotate(${(i % 2 ? 2 : -2)}deg)`}} />; })}
      <Title t={t} at={W(0, 'férias')} top={150} size={84}>SUA EMPRESA PARA?</Title>
      {(() => { const k = P(t, W(1, 'gargalo'), W(1, 'gargalo') + 0.25, (x) => x); return <Abs style={{left: 200, top: 1350, width: 680, height: 150, zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `12px solid ${R}`, borderRadius: 22, color: R, fontWeight: 900, fontSize: 96, letterSpacing: '0.05em', transform: `rotate(-7deg) scale(${lerp(2, 1, k)})`, opacity: k, background: 'rgba(14,14,16,.7)'}}>GARGALO</Abs>; })()}
    </Scene>
    {/* 2 virada */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} bg="#000" base={1} zoom={[1.0, 1.05]}>
      <Title t={t} at={L(2)} top={520} size={72} color={G} w={800}>não depende de memória</Title>
      {(() => { const k = P(t, W(2, 'memória') + 0.2, W(2, 'memória') + 0.5); return <Abs style={{left: 170, top: 563, width: 740 * k, height: 8, background: R, zIndex: 31}} />; })()}
      <Title t={t} at={W(2, 'depende') + 0.9} top={700} size={70}>depende de</Title>
      {(() => { const k = P(t, W(2, 'processo'), W(2, 'processo') + 0.35, E.back); return <Abs style={{left: 0, right: 0, top: 800, textAlign: 'center', fontWeight: 900, fontSize: 170, color: R, letterSpacing: '-0.05em', transform: `scale(${k})`, textShadow: `0 0 60px ${R}66`, zIndex: 30}}>PROCESSO.</Abs>; })()}
      {[0, 1, 2, 3].map((i) => { const k = P(t, W(2, 'processo') + 0.3 + i * 0.1, W(2, 'processo') + 0.6 + i * 0.1, E.back); return <Abs key={i} style={{left: 180 + i * 200, top: 1090, width: 120, height: 120, borderRadius: '50%', border: `6px solid ${R}`, transform: `scale(${k})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 48}}>{i + 1}</Abs>; })}
    </Scene>
    {/* 3–4 processo em 4 etapas */}
    <Scene t={t} a={L(3) - 0.1} b={L(5) - 0.1} base={1} zoom={[1.0, 1.04]}>
      <Dots />
      <Abs style={{left: 120, top: 260, width: 6, height: 920 * P(t, L(3), L(3) + 1.6, E.io), background: R, borderRadius: 3, zIndex: 5}} />
      {STEPS.map(([n, who, ck], i) => { const k = P(t, W(3, 'etapa') - 0.2 + i * 0.2, W(3, 'etapa') + 0.2 + i * 0.2, E.back); const kw = P(t, W(3, 'quem') + i * 0.15, W(3, 'quem') + 0.35 + i * 0.15, E.back);
        return <React.Fragment key={n}>
          <Abs style={{left: 98, top: 300 + i * 225, width: 50, height: 50, borderRadius: '50%', background: R, color: '#fff', fontWeight: 900, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 8, transform: `scale(${k})`}}>{i + 1}</Abs>
          <Abs style={{left: 180, top: 270 + i * 225, width: 820, height: 200, borderRadius: 26, background: '#1A1B20', border: '1.5px solid #2f3037', zIndex: 7, transform: `translateX(${(1 - Math.min(1, k)) * 300}px)`, opacity: Math.min(1, k * 1.5), padding: '22px 26px', boxSizing: 'border-box', color: '#fff'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}><b style={{fontSize: 40, letterSpacing: '-0.02em'}}>{n}</b>
              <span style={{fontSize: 22, fontWeight: 700, background: '#2a2b31', borderRadius: 30, padding: '8px 16px', transform: `scale(${kw})`, display: 'inline-block'}}>👤 {who}</span></div>
            <div style={{display: 'flex', gap: 22, marginTop: 18, flexWrap: 'wrap'}}>{ck.map((c, j) => { const on = t > W(4, 'pronto') + i * 0.35 + j * 0.1; return <span key={j} style={{fontSize: 22, fontWeight: 600, color: on ? '#fff' : '#6a6b72', display: 'flex', alignItems: 'center', gap: 8}}><span style={{width: 26, height: 26, borderRadius: 7, border: `3px solid ${on ? R : '#4a4b52'}`, background: on ? R : 'transparent', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16}}>{on ? '✓' : ''}</span>{c}</span>; })}</div>
          </Abs>
        </React.Fragment>; })}
      <Abs style={{left: 0, right: 0, top: 170, textAlign: 'center', fontWeight: 900, fontSize: 52, color: '#fff', zIndex: 30, opacity: P(t, L(3), L(3) + 0.3)}}>1 Etapas · 2 Responsável · 3 Checklist</Abs>
      <Abs style={{left: 0, right: 0, top: 1200, textAlign: 'center', fontSize: 20, fontWeight: 800, letterSpacing: '.16em', color: '#6a6b72', zIndex: 30}}>EXEMPLO DE PROCESSO</Abs>
    </Scene>
    {/* 5 você acompanha */}
    <Scene t={t} a={L(5) - 0.1} b={ctaA} base={1} zoom={[1.0, 1.05]}>
      <Dots />
      {['Pedido', 'Separação', 'Entrega', 'Pós-venda'].map((n, i) => <Abs key={n} style={{left: 60 + i * 250, top: 980, width: 210, height: 90, borderRadius: 20, background: '#1A1B20', border: '1.5px solid #2f3037', color: '#fff', fontWeight: 800, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 6}}>{n}</Abs>)}
      <Abs style={{left: 160, top: 1022, width: 760, height: 6, background: `${R}55`, zIndex: 3}} />
      {Array.from({length: 7}).map((_, j) => { const ph = (t * 0.35 + j / 7) % 1; return <Abs key={j} style={{left: 140 + ph * 800, top: 1010, width: 30, height: 30, borderRadius: 8, background: R, zIndex: 4, boxShadow: `0 0 16px ${R}`}} />; })}
      {(() => { const k = P(t, L(5) + 0.3, L(5) + 0.7, E.back); return <Abs style={{left: 240, top: 420, width: 600, height: 400, borderRadius: 30, background: '#16171c', border: '1.5px solid #2f3037', zIndex: 10, transform: `scale(${k})`, padding: 30, boxSizing: 'border-box', color: '#fff'}}>
        <div style={{fontSize: 24, fontWeight: 800, color: G, letterSpacing: '.12em'}}>PAINEL · HOJE</div>
        {[['Pedidos', 0.9], ['Separação', 0.7], ['Entregas', 0.55], ['Pós-venda', 0.4]].map(([n, v], i) => <div key={i} style={{marginTop: 22}}><div style={{fontSize: 22, fontWeight: 700, marginBottom: 8}}>{n}</div><div style={{height: 16, borderRadius: 8, background: '#2a2b31'}}><div style={{height: '100%', width: `${Number(v) * 100 * P(t, L(5) + 0.6 + i * 0.15, L(5) + 1.3 + i * 0.15, E.io)}%`, borderRadius: 8, background: R}} /></div></div>)}
      </Abs>; })()}
      <Title t={t} at={W(5, 'acompanhar') - 0.2} top={210} size={92}>VOCÊ ACOMPANHA</Title>
      <Abs style={{left: 0, right: 0, top: 1110, textAlign: 'center', fontSize: 20, fontWeight: 800, letterSpacing: '.16em', color: '#6a6b72', zIndex: 30}}>EXEMPLO</Abs>
    </Scene>
    <Cta t={t} a={ctaA} pressAt={W(6, 'consulting') + 0.45} callAt={W(6, 'comenta')} handle="@gl12.consulting" accent={R} bg="#0A0A0A"
      logo={<div style={{width: 300, height: 300, borderRadius: 60, overflow: 'hidden', boxShadow: `0 0 80px ${R}66`}}><Img src={staticFile('story/cons_logo.png')} style={{width: 300, height: 300}} /></div>}
      title="GL12 CONSULTING" sub="CRM · Planilhas · Consultoria" callA="Comenta" callB="PROCESSO" />
    <Caption t={t} tl={tl} accent="#FF5A55" keys={['férias', 'gargalo', 'memória', 'processo', 'etapa', 'quem', 'pronto', 'incêndio', 'acompanhar']} hide={[6]} until={ctaA} top={1420} />
    <Tags t={t} total={tl.total} label="Conteúdo gerado por IA" />
  </AbsoluteFill>;
};
