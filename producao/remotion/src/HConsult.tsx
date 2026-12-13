import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hconsult.json';
import {Abs, Bokeh, Caption, Char, clamp, Cta, E, Img, lerp, P, Phone, SANS, Scene, StatusBar, staticFile, Tags, TL, useFonts} from './Story';

const tl = tlj as TL;
export const HCONSULT_LEN = Math.round(tl.total * 60);
const R = '#E8322F', BK = '#111113';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };
const AN = {skin: '#9A6646', hair: '#1B1210', hairStyle: 'curly' as const, shirt: '#7A1E1E', pants: '#1E1E24', seed: 3};

const Gift: React.FC<{x: number; y: number; w: number; c: string; r?: string}> = ({x, y, w, c, r = '#F2C14E'}) => <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 0.8, background: c, borderRadius: 6, boxShadow: 'inset 0 -14px 0 rgba(0,0,0,.18)'}}>
  <div style={{position: 'absolute', left: w * 0.44, top: 0, width: w * 0.12, height: '100%', background: r}} /><div style={{position: 'absolute', left: 0, top: w * 0.3, width: '100%', height: w * 0.1, background: r}} />
  <div style={{position: 'absolute', left: w * 0.3, top: -w * 0.16, width: w * 0.4, height: w * 0.2, borderRadius: '50%', border: `${w * 0.06}px solid ${r}`, boxSizing: 'border-box'}} />
</div>;
const Shop: React.FC<{empty?: boolean}> = ({empty}) => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#2A2427 0%,#3A3034 58%,#5B4638 58%,#4A392E 100%)'}} />
  <Bokeh t={0} n={0} />
  {[0, 1, 2].map((r) => <Abs key={r} style={{left: 70, top: 260 + r * 180, width: 940, height: 18, background: '#8A6A4E', borderRadius: 4, boxShadow: '0 10px 20px rgba(0,0,0,.35)'}}>
    {!(empty && r >= 1) && Array.from({length: 6}).map((_, i) => <Gift key={i} x={24 + i * 152} y={-96} w={110} c={['#B3262A', '#1F5E3B', '#7A1E1E', '#2C4A6B'][(i + r) % 4]} />)}
  </Abs>)}
  {Array.from({length: 9}).map((_, i) => <Abs key={i} style={{left: 80 + i * 115, top: 150, width: 14, height: 14, borderRadius: '50%', background: '#FFD978', boxShadow: '0 0 24px 8px rgba(255,217,120,.5)'}} />)}
  <Abs style={{left: 60, top: 152, width: 960, height: 4, background: '#2a2a2a', borderRadius: 2}} />
</>;
const Counter: React.FC = () => <Abs style={{left: 0, top: 960, width: 1080, height: 260, background: 'linear-gradient(180deg,#5E4634,#4A3727)', zIndex: 8}}><div style={{height: 26, background: '#7A5C44'}} /></Abs>;
const Msg: React.FC<{t: number; at: number; me?: boolean; children: React.ReactNode}> = ({t, at, me, children}) => { const k = P(t, at, at + 0.3, E.back); return <div style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '78%', margin: '8px 14px', background: me ? '#DCF8C6' : '#fff', borderRadius: me ? '18px 18px 4px 18px' : '18px 18px 18px 4px', padding: '12px 16px', fontSize: 21, fontWeight: 600, color: '#111', transform: `scale(${k})`, transformOrigin: me ? '100% 100%' : '0% 100%', opacity: Math.min(1, k * 1.5), boxShadow: '0 2px 2px rgba(0,0,0,.08)'}}>{children}</div>; };
const Chat: React.FC<{t: number; items: {at: number; me?: boolean; txt: React.ReactNode}[]; typing?: [number, number]}> = ({t, items, typing}) => <div style={{height: '100%', background: '#ECE5DD', display: 'flex', flexDirection: 'column'}}>
  <div style={{background: '#075E54', color: '#fff', paddingBottom: 14}}><StatusBar dark /><div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '4px 18px'}}><div style={{width: 46, height: 46, borderRadius: '50%', background: '#C9A3A3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800}}>CL</div><div><b style={{fontSize: 19}}>Cliente</b><div style={{fontSize: 14, opacity: 0.8}}>online</div></div></div></div>
  <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 30}}>
    {items.filter((m) => t >= m.at).map((m, i) => <Msg key={i} t={t} at={m.at} me={m.me}>{m.txt}</Msg>)}
    {typing && t > typing[0] && t < typing[1] && <div style={{margin: '8px 14px', background: '#fff', borderRadius: 18, padding: '14px 18px', width: 70, display: 'flex', gap: 6}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 10, height: 10, borderRadius: '50%', background: '#999', opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 6 + i))}} />)}</div>}
  </div>
</div>;
const Notebook: React.FC<{t: number; a: number}> = ({t, a}) => { const lines = ['Caneca ............ 12', 'Vela aromática ..... 8', 'Kit de Natal ....... 5', 'Cartão ............ 20'];
  return <Abs style={{left: 140, top: 230, width: 800, height: 900, background: '#FBF6E9', borderRadius: 12, boxShadow: '0 40px 80px rgba(0,0,0,.5)', transform: 'rotate(-3deg)', overflow: 'hidden'}}>
    {Array.from({length: 16}).map((_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 150 + i * 56, height: 2, background: '#C9DAF0'}} />)}
    <div style={{position: 'absolute', left: 90, top: 0, bottom: 0, width: 3, background: '#E8A0A0'}} />
    <div style={{position: 'absolute', left: 120, top: 60, fontFamily: 'Caveat', fontSize: 64, color: '#2A3A6B'}}>Estoque · dezembro</div>
    {lines.map((l, i) => { const k = clamp((t - a - 0.1 - i * 0.18) / 0.35); const hi = i === 2; return <div key={i} style={{position: 'absolute', left: 120, top: 196 + i * 112, fontFamily: 'Caveat', fontSize: 58, color: hi ? '#1B2A55' : '#3A4A7B', clipPath: k < 1 ? `inset(0 ${(1 - k) * 100}% 0 0)` : undefined, fontWeight: 700}}>{l}{hi && t > a + 1.2 && <span style={{position: 'absolute', right: -36, top: -6, width: 90, height: 90, borderRadius: '50%', border: `6px solid ${R}`, transform: `scale(${P(t, a + 1.2, a + 1.5, E.back)})`}} />}</div>; })}
  </Abs>; };
const Sheet: React.FC<{t: number; rows: {p: string; ent: number; sai: number; min?: number}[]; entAt: number; saiAt: number; alertAt: number}> = ({t, rows, entAt, saiAt, alertAt}) => <Abs style={{left: 110, top: 300, width: 860, background: '#fff', borderRadius: 24, overflow: 'hidden', boxShadow: '0 50px 100px rgba(0,0,0,.55)', fontFamily: SANS}}>
  <div style={{height: 72, background: '#F8F9FA', borderBottom: '1px solid #E3E3E3', display: 'flex', alignItems: 'center', gap: 16, padding: '0 26px', fontSize: 26, fontWeight: 700, color: '#3c4043'}}><div style={{width: 34, height: 42, borderRadius: 5, background: '#1E8E3E'}} />Estoque — Dezembro</div>
  <div style={{display: 'grid', gridTemplateColumns: '1.7fr 1fr 1fr 1.1fr', fontSize: 27}}>
    {['Produto', 'Entrada', 'Saída', 'Saldo'].map((h) => <div key={h} style={{padding: '18px 20px', fontWeight: 800, background: '#FCE8E6', color: '#5F1210', borderBottom: '1px solid #eee'}}>{h}</div>)}
    {rows.map((r, i) => { const e = t > entAt + i * 0.12 ? r.ent : 0; const s = t > saiAt + i * 0.12 ? r.sai : 0; const saldo = e - s; const low = r.min !== undefined && t > alertAt && saldo <= r.min;
      const bg = low ? '#FDECEA' : 'transparent'; const cell = {padding: '20px', borderBottom: '1px solid #eee', background: bg, fontWeight: 600 as const};
      return <React.Fragment key={i}>
        <div style={{...cell, fontWeight: 800}}>{r.p}</div>
        <div style={{...cell, color: '#137333'}}>{e ? `+${e}` : '—'}</div>
        <div style={{...cell, color: '#C5221F'}}>{s ? `−${s}` : '—'}</div>
        <div style={{...cell, fontWeight: 900, color: low ? '#C5221F' : '#111'}}>{e ? saldo : '—'}{low && <span style={{marginLeft: 12, fontSize: 18, background: R, color: '#fff', borderRadius: 20, padding: '4px 12px', verticalAlign: 'middle'}}>REPOR</span>}</div>
      </React.Fragment>; })}
  </div>
</Abs>;

export const HConsult: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.1;
  const rows = [{p: 'Caneca', ent: 12, sai: 5, min: 3}, {p: 'Vela aromática', ent: 8, sai: 3, min: 2}, {p: 'Kit de Natal', ent: 10, sai: 8, min: 3}, {p: 'Cartão', ent: 20, sai: 6, min: 5}];
  return <AbsoluteFill style={{background: BK, fontFamily: SANS}}>
    {/* 1 gancho */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.07]}>
      <Shop />
      <Char t={t} x={170} y={330} s={0.95} {...AN} expr={t < LE(0) - 0.4 ? 'smile' : 'neutral'} armR={-140} armL={8} look={1} z={6} />
      <Counter />
      <Phone x={610} y={300} w={360} rot={5} z={20}><Chat t={t} items={[{at: 0.3, txt: 'Oi! Ainda tem o kit de Natal?'}, {at: W(0, 'vendeu'), me: true, txt: <>Tem sim! Pedido confirmado ✅</>}]} /></Phone>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent 40%, rgba(232,50,47,${0.45 * P(t, W(0, 'não'), LE(0))}) 100%)`, zIndex: 30}} />
    </Scene>
    {/* 2 caderno */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} bg="#1A1718" zoom={[1.0, 1.12]} pan={[0, 0, 0, -60]}>
      <Notebook t={t} a={L(1)} />
    </Scene>
    {/* 3 prateleira vazia */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} zoom={[1.08, 1.0]}>
      <Shop empty />
      <Abs style={{left: 380, top: 400, background: '#F4EBDD', borderRadius: 8, padding: '8px 18px', fontWeight: 900, fontSize: 26, color: '#5F1210', zIndex: 5, transform: 'rotate(-2deg)'}}>KIT DE NATAL</Abs>
      <Bokeh t={t} n={16} color="230,220,200" seed={4} />
      <Char t={t} x={620} y={620} s={0.7} {...AN} expr="shock" armL={-30} armR={30} look={-1} z={12} />
    </Scene>
    {/* 4 cliente esperando */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} bg="#1A1718" zoom={[1.0, 1.06]}>
      <Phone x={300} y={200} w={480}><Chat t={t} items={[{at: L(3) - 0.5, me: true, txt: 'Pedido confirmado ✅'}, {at: W(3, 'esperando'), txt: 'Oi! Meu kit já saiu?'}, {at: W(3, 'pedido') + 0.2, txt: 'Preciso pra sexta 🙏'}]} typing={[W(3, 'confirmado'), LE(3) + 0.4]} /></Phone>
    </Scene>
    {/* 5 cancelar */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} bg="#1A1718" zoom={[1.0, 1.05]}>
      <Phone x={300} y={200} w={480}><Chat t={t} items={[{at: 0, txt: 'Preciso pra sexta 🙏'}, {at: W(4, 'cancelar') - 0.3, me: true, txt: 'Desculpa… acabou. Vou ter que cancelar.'}]} /></Phone>
      {(() => { const k = P(t, W(4, 'cancelar'), W(4, 'cancelar') + 0.25, (x) => x); return <Abs style={{left: 230, top: 620, width: 620, height: 180, zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `12px solid ${R}`, borderRadius: 24, color: R, fontWeight: 900, fontSize: 80, letterSpacing: '0.04em', transform: `rotate(-9deg) scale(${lerp(2.2, 1, k)})`, opacity: k, background: 'rgba(17,17,19,.6)'}}>CANCELADO</Abs>; })()}
    </Scene>
    {/* 6 virada */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} bg={BK} zoom={[1.0, 1.05]}>
      <Abs style={{left: 0, right: 0, top: 380, textAlign: 'center', fontWeight: 800, fontSize: 64, color: '#8a8d94', letterSpacing: '-0.03em', opacity: P(t, L(5), L(5) + 0.3)}}>Não era falta<br />de produto.</Abs>
      <Abs style={{left: 0, right: 0, top: 640, textAlign: 'center', fontWeight: 900, fontSize: 70, color: '#fff', letterSpacing: '-0.03em', opacity: P(t, W(5, 'era') + 0.9, W(5, 'era') + 1.2)}}>Era falta de</Abs>
      <Abs style={{left: 0, right: 0, top: 730, textAlign: 'center', fontWeight: 900, fontSize: 150, color: R, letterSpacing: '-0.05em', transform: `scale(${P(t, W(5, 'controle'), W(5, 'controle') + 0.35, E.back)})`, textShadow: `0 0 60px ${R}66`}}>CONTROLE.</Abs>
    </Scene>
    {/* 7 planilha */}
    <Scene t={t} a={L(6) - 0.1} b={L(8) - 0.1} bg="#1A1718" zoom={[1.0, 1.06]}>
      <Bokeh t={t} n={10} color="232,50,47" />
      <Sheet t={t} rows={rows} entAt={W(6, 'entrada')} saiAt={W(6, 'saída')} alertAt={W(7, 'mínimo')} />
      {(() => { const k = P(t, W(7, 'avisa'), W(7, 'avisa') + 0.35, E.back); return <Abs style={{left: 200, top: 860, width: 680, zIndex: 30, transform: `scale(${k})`, display: 'flex', alignItems: 'center', gap: 20, background: R, color: '#fff', borderRadius: 24, padding: '24px 30px', boxShadow: `0 20px 50px ${R}66`}}><svg width={48} height={48} viewBox="0 0 24 24"><path fill="#fff" d="M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5-6.7V3.5a2 2 0 0 0-4 0v.8A7 7 0 0 0 5 11v5l-2 2v1h18v-1z" /></svg><div><b style={{fontSize: 34, display: 'block'}}>Kit de Natal no mínimo</b><span style={{fontSize: 24, opacity: 0.9}}>Repor antes de vender</span></div></Abs>; })()}
    </Scene>
    {/* 9 confere em 2 s */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} zoom={[1.0, 1.06]}>
      <Shop />
      <Char t={t} x={170} y={330} s={0.95} {...AN} expr={t > W(8, 'confere') ? 'smile' : 'think'} armR={-140} armL={8} look={1} z={6} />
      <Counter />
      <Phone x={600} y={300} w={360} rot={5} z={20}><div style={{height: '100%', background: '#fff'}}><StatusBar /><div style={{padding: '10px 18px', fontWeight: 800, fontSize: 20, color: '#3c4043'}}>Estoque — Dezembro</div>
        {['Caneca · 7', 'Vela aromática · 5', 'Kit de Natal · 3', 'Cartão · 14'].map((r, i) => <div key={i} style={{margin: '8px 14px', padding: '16px', borderRadius: 14, background: i === 2 && t > W(8, 'confere') ? '#E6F4EA' : '#F4F5F7', fontSize: 20, fontWeight: i === 2 ? 900 : 600, border: i === 2 && t > W(8, 'confere') ? '3px solid #1E8E3E' : '3px solid transparent'}}>{r}{i === 2 && t > W(8, 'confere') && ' ✓'}</div>)}</div></Phone>
      {(() => { const k = P(t, W(8, 'dois'), W(8, 'dois') + 0.35, E.back); return <Abs style={{left: 150, top: 230, zIndex: 30, transform: `scale(${k})`, background: '#fff', borderRadius: 60, padding: '16px 30px', fontWeight: 900, fontSize: 44, color: '#111', boxShadow: '0 20px 40px rgba(0,0,0,.4)'}}>⏱ 2 segundos</Abs>; })()}
    </Scene>
    <Cta t={t} a={ctaA} pressAt={W(9, 'consulting') + 0.45} callAt={W(9, 'comenta')} handle="@gl12.consulting" accent={R} bg="#0A0A0A"
      logo={<div style={{width: 300, height: 300, borderRadius: 60, overflow: 'hidden', boxShadow: `0 0 80px ${R}66`}}><Img src={staticFile('story/cons_logo.png')} style={{width: 300, height: 300}} /></div>}
      title="GL12 CONSULTING" sub="CRM · Planilhas · Consultoria" callA="Comenta" callB="ESTOQUE" />
    <Caption t={t} tl={tl} accent="#FF5A55" keys={['tinha', 'cinco', 'nenhum', 'cancelar', 'controle', 'entrada', 'saída', 'mínimo', 'dois', 'segundos']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
