import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, Backdrop, cl, Counter, Cube, Donut, E, Glass, Grain, KText, lerp, P, rnd, SANS, Sc} from './UiKit';
import {Cta} from './Story';

export const CONSULTUI_LEN = 1800;
const BP = 60 / 112.3, SL = 8 * BP; const S = (i: number) => i * SL;
const R = '#E8322F', R2 = '#FF6B63', BG = '#0A0A0A', GR = '#8d8e94';
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';
const brl = (v: number) => 'R$ ' + Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const Kick: React.FC<{t: number; a: number; text: string; top?: number}> = ({t, a, text, top = 130}) => <Abs style={{left: 0, right: 0, top, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: '0.42em', color: R, opacity: P(t, a, a + 0.35), zIndex: 40}}>{text}</Abs>;
const Tag: React.FC<{t: number; a: number; top: number; text?: string}> = ({t, a, top, text = 'DADOS DE EXEMPLO'}) => <Abs style={{left: 0, right: 0, top, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: '0.24em', color: GR, zIndex: 40, opacity: P(t, a, a + 0.4)}}>{text}</Abs>;

/* 1 — gancho: a pergunta que o dono não consegue responder */
const H1: React.FC<{t: number}> = ({t}) => {
  const rows: [string, string, boolean][] = [['Vendas', 'R$ 4.2', false], ['Despesas', '#REF!', true], ['Fornecedor', 'R$ ???', true], ['Estoque', '#DIV/0!', true], ['Lucro', '#N/D', true], ['Saldo', '—', false]];
  const out = P(t, 2.75, 3.05, E.inq);
  return <>
    <KText t={t} a={0.05} words={['Quanto', 'sobrou', 'no', 'caixa', 'este', 'mês?']} size={108} top={170} hi={[5]} hiColor={R} width={1000} />
    <div style={{opacity: 1 - out, transform: `translateY(${-out * 40}px)`}}>
      <Glass x={80} y={560} w={920} h={700} r={34} style={{overflow: 'hidden', transform: `perspective(1600px) rotateX(5deg) rotateY(${-6 + Math.sin(t * 1.2) * 2}deg)`}}>
        <div style={{display: 'flex', height: 70, background: 'rgba(255,255,255,.10)', fontFamily: MONO, fontWeight: 800, fontSize: 28, color: GR, alignItems: 'center'}}><div style={{width: 80, textAlign: 'center'}}>#</div><div style={{width: 460, paddingLeft: 20}}>A</div><div style={{flex: 1}}>B</div></div>
        {rows.map(([a, b, bad], i) => { const k = P(t, 0.4 + i * 0.13, 0.8 + i * 0.13, E.back); const er = bad && t > 1.5 + i * 0.16; const sh = er && t < 2.7 ? Math.sin(t * 60 + i) * 3 : 0;
          return <div key={a} style={{display: 'flex', height: 100, alignItems: 'center', borderTop: '1.5px solid rgba(255,255,255,.12)', opacity: cl(k * 1.8), transform: `translateX(${(1 - Math.min(1, k)) * 80}px)`, fontFamily: SANS}}>
            <div style={{width: 80, textAlign: 'center', fontFamily: MONO, fontSize: 28, color: GR}}>{i + 1}</div>
            <div style={{width: 460, paddingLeft: 20, fontWeight: 700, fontSize: 40}}>{a}</div>
            <div style={{flex: 1, height: '100%', display: 'flex', alignItems: 'center', paddingLeft: 24, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: er ? '#fff' : '#dcdde0', background: er ? R : 'transparent', transform: `translateX(${sh}px)`}}>{b}</div>
          </div>; })}
      </Glass>
    </div>
    <KText t={t} a={3.1} words={['Sem', 'controle,', 'é', 'só', 'chute.']} size={132} top={700} hi={[3, 4]} hiColor={R} width={1000} />
  </>;
};

/* 2 — planilhas */
const S2: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const items: [string, number][] = [['Produto A', 1200], ['Produto B', 850], ['Produto C', 2300], ['Produto D', 640]];
  const f = '=SOMA(B2:B5)'; const nf = Math.floor(cl((lt - 0.6) / 1.2) * f.length); const tot = lt > 2.4;
  return <>
    <Kick t={t} a={a + 0.1} text="SOLUÇÃO 01" />
    <KText t={t} a={a + 0.1} words={['Planilhas', 'que', 'se', 'calculam', 'sozinhas.']} size={100} top={170} hi={[4]} hiColor={R} width={1000} />
    <Glass x={60} y={500} w={960} h={96} r={26} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', boxSizing: 'border-box', opacity: P(lt, 0.2, 0.6)}}>
      <div style={{fontFamily: MONO, fontWeight: 900, fontSize: 34, color: '#fff', background: R, borderRadius: 12, padding: '4px 16px'}}>fx</div>
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 42, color: '#fff'}}>{f.slice(0, nf)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: R}}>|</span></div>
    </Glass>
    <Glass x={60} y={630} w={960} h={600} r={34} style={{overflow: 'hidden', transform: `perspective(1600px) rotateY(${-5 + Math.sin(t * 1.1) * 2}deg)`}}>
      <div style={{display: 'flex', height: 66, background: 'rgba(255,255,255,.10)', fontFamily: MONO, fontWeight: 800, fontSize: 26, color: GR, alignItems: 'center'}}><div style={{width: 70, textAlign: 'center'}}>#</div><div style={{width: 520, paddingLeft: 20}}>A · PRODUTO</div><div style={{flex: 1}}>B · VALOR</div></div>
      {items.map(([n, v], i) => { const k = P(lt, 0.7 + i * 0.35, 1.1 + i * 0.35, E.back);
        return <div key={n} style={{display: 'flex', height: 96, alignItems: 'center', borderTop: '1.5px solid rgba(255,255,255,.12)', fontFamily: SANS, opacity: cl(k * 1.8), transform: `translateX(${(1 - Math.min(1, k)) * 60}px)`, background: tot ? 'rgba(232,50,47,.10)' : 'transparent'}}>
          <div style={{width: 70, textAlign: 'center', fontFamily: MONO, fontSize: 26, color: GR}}>{i + 2}</div><div style={{width: 520, paddingLeft: 20, fontWeight: 700, fontSize: 38}}>{n}</div><div style={{flex: 1, fontFamily: MONO, fontWeight: 800, fontSize: 38}}>{brl(v)}</div></div>; })}
      <div style={{position: 'relative', display: 'flex', height: 130, alignItems: 'center', background: R, opacity: P(lt, 2.2, 2.5), fontFamily: SANS}}>
        <div style={{width: 70, textAlign: 'center', fontFamily: MONO, fontSize: 26, color: 'rgba(255,255,255,.7)'}}>6</div><div style={{width: 520, paddingLeft: 20, fontWeight: 900, fontSize: 44}}>TOTAL</div>
        <Counter t={lt} a={2.4} b={3.4} to={4990} fmt={brl} size={52} top={36} left={590} width={340} align="left" />
      </div>
    </Glass>
    <Tag t={lt} a={1.0} top={1262} />
    <Abs style={{left: 0, right: 0, top: 1340, display: 'flex', justifyContent: 'center', gap: 16, zIndex: 40}}>{['Financeira', 'Estoque', 'Controle'].map((c, i) => { const k = P(lt, 2.0 + i * 0.15, 2.4 + i * 0.15, E.back); return <div key={c} style={{padding: '14px 28px', borderRadius: 40, background: 'rgba(255,255,255,.10)', border: '1.5px solid rgba(255,255,255,.3)', fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#fff', transform: `scale(${Math.min(1, k)})`, opacity: cl(k * 1.8)}}>{c}</div>; })}</Abs>
  </>;
};

/* 3 — CRM: funil em colunas */
const S3: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const colX = [60, 380, 700]; const cw = 320;
  const cards: {n: string; c: number[]; at: number[]}[] = [
    {n: 'Cliente A', c: [0, 1, 2], at: [1.7, 2.7]}, {n: 'Cliente B', c: [0, 1, 1], at: [2.3, 9]}, {n: 'Cliente C', c: [0, 0, 0], at: [9, 9]}];
  return <>
    <Kick t={t} a={a + 0.1} text="SOLUÇÃO 02" />
    <KText t={t} a={a + 0.1} words={['CRM:', 'nenhum', 'cliente', 'esquecido.']} size={104} top={170} hi={[3]} hiColor={R} width={1000} />
    {['NOVO', 'EM CONTATO', 'FECHADO'].map((h, i) => { const k = P(lt, 0.2 + i * 0.12, 0.7 + i * 0.12, E.back);
      return <Glass key={h} x={colX[i] - 10 + 0} y={520} w={cw - 20} h={720} r={34} style={{transform: `scale(${Math.min(1, k)})`, opacity: cl(k * 1.8), border: i === 2 ? `1.5px solid ${R}` : undefined}}>
        <div style={{textAlign: 'center', marginTop: 26, fontFamily: SANS, fontWeight: 900, fontSize: 28, letterSpacing: '0.16em', color: i === 2 ? R : '#fff'}}>{h}</div></Glass>; })}
    {cards.map((cd, i) => { const m1 = E.io(cl((lt - cd.at[0]) / 0.5)), m2 = E.io(cl((lt - cd.at[1]) / 0.5)); const col = lerp(lerp(0, 1, m1), 2, m2); const appear = P(lt, 0.8 + i * 0.22, 1.3 + i * 0.22, E.back);
      const slot = i === 0 ? 0 : i === 1 ? 1 : 2; const moving = (m1 > 0 && m1 < 1) || (m2 > 0 && m2 < 1); const done = m2 >= 1;
      return <div key={cd.n} style={{position: 'absolute', left: lerp(colX[0], colX[2], col / 2) , top: 610 + slot * 150 - (col > 1 ? 0 : 0), width: 262, height: 120, borderRadius: 26, zIndex: 50 + (moving ? 5 : 0), background: done ? R : 'linear-gradient(155deg, rgba(255,255,255,.22), rgba(255,255,255,.08))', border: `1.5px solid ${done ? R2 : 'rgba(255,255,255,.35)'}`, boxShadow: moving ? '0 40px 60px rgba(0,0,0,.6)' : '0 12px 30px rgba(0,0,0,.4)', transform: `scale(${Math.min(1, appear) * (moving ? 1.06 : 1)}) rotate(${moving ? -4 : 0}deg)`, opacity: cl(appear * 1.8), display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', boxSizing: 'border-box', fontFamily: SANS}}>
        <div style={{width: 48, height: 48, borderRadius: '50%', background: done ? '#fff' : 'rgba(255,255,255,.25)', color: R, fontWeight: 900, fontSize: 30, textAlign: 'center', lineHeight: '48px'}}>{done ? '✓' : ''}</div>
        <div style={{fontWeight: 800, fontSize: 32}}>{cd.n}</div></div>; })}
    <Glass x={60} y={1290} w={960} h={110} r={30} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '0 34px', boxSizing: 'border-box', transform: `scale(${Math.min(1, P(lt, 3.2, 3.6, E.back))})`, opacity: cl(P(lt, 3.2, 3.5) * 2), border: `1.5px solid ${R}`}}>
      <div style={{width: 22, height: 22, borderRadius: '50%', background: R, boxShadow: `0 0 20px ${R}`}} /><div style={{fontFamily: SANS, fontWeight: 800, fontSize: 36}}>Lembrete: retornar hoje · Cliente C</div></Glass>
    <Tag t={lt} a={1.2} top={1440} text="EXEMPLO ILUSTRATIVO" />
  </>;
};

/* 4 — painel financeiro / estoque */
const S4: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const bars = [0.42, 0.55, 0.38, 0.68, 0.6, 0.82, 0.74]; const mo = ['J', 'F', 'M', 'A', 'M', 'J', 'J'];
  const dk = P(lt, 0.4, 2.2, E.out); const al = P(lt, 3.0, 3.35, E.back);
  return <>
    <Kick t={t} a={a + 0.1} text="SOLUÇÃO 03" />
    <KText t={t} a={a + 0.1} words={['Finanças', 'e', 'estoque', 'na', 'tela.']} size={104} top={170} hi={[0, 2]} hiColor={R} width={1000} />
    <Glass x={60} y={500} w={460} h={430} r={40} style={{opacity: P(lt, 0.2, 0.6), transform: `translateY(${(1 - P(lt, 0.2, 0.7, E.back)) * 60}px)`}}>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 40}}><Donut size={280} pct={0.72 * dk} color={R} track="rgba(255,255,255,.14)" stroke={32}><div style={{fontFamily: SANS, fontWeight: 900, fontSize: 74, letterSpacing: '-0.04em'}}>{Math.round(72 * dk)}%</div></Donut></div>
      <div style={{textAlign: 'center', marginTop: 22, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: GR, letterSpacing: '0.1em'}}>META DO MÊS</div></Glass>
    <Glass x={540} y={500} w={480} h={430} r={40} style={{opacity: P(lt, 0.35, 0.75), transform: `translateY(${(1 - P(lt, 0.35, 0.85, E.back)) * 60}px)`}}>
      <div style={{padding: '38px 34px', fontFamily: SANS}}><div style={{fontWeight: 800, fontSize: 28, color: GR, letterSpacing: '0.1em'}}>ENTRADAS</div>
        <div style={{position: 'relative', height: 90}}><Counter t={lt} a={0.6} b={2.4} to={48200} fmt={brl} size={66} top={14} left={0} width={420} align="left" /></div>
        <svg width={410} height={170} style={{marginTop: 22}}><polyline fill="none" stroke={R} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dk} points="0,150 60,120 120,132 180,84 240,96 300,50 360,64 410,16" /></svg></div></Glass>
    <Glass x={60} y={960} w={960} h={340} r={40} style={{opacity: P(lt, 0.5, 0.9)}}>
      <div style={{position: 'absolute', left: 50, right: 50, bottom: 56, top: 40, display: 'flex', alignItems: 'flex-end', gap: 22}}>{bars.map((b, i) => { const k = P(lt, 0.9 + i * 0.1, 1.6 + i * 0.1, E.back); return <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%'}}><div style={{width: '100%', height: `${b * 100 * Math.min(1.04, k)}%`, borderRadius: 14, background: i === 5 ? R : 'rgba(255,255,255,.55)'}} /></div>; })}</div>
      <div style={{position: 'absolute', left: 50, right: 50, bottom: 14, display: 'flex', gap: 22, fontFamily: MONO, fontWeight: 800, fontSize: 24, color: GR}}>{mo.map((m, i) => <div key={i} style={{flex: 1, textAlign: 'center'}}>{m}</div>)}</div></Glass>
    <Glass x={60} y={1330} w={960} h={104} r={30} tint="rgba(232,50,47,.40)" border={R} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '0 34px', boxSizing: 'border-box', transform: `scale(${Math.min(1, al)})`, opacity: cl(al * 1.8)}}>
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 34, background: '#fff', color: R, borderRadius: 12, padding: '2px 14px'}}>!</div><div style={{fontFamily: SANS, fontWeight: 800, fontSize: 36}}>Estoque baixo: 3 itens para repor</div></Glass>
    <Tag t={lt} a={1.4} top={1470} />
  </>;
};

/* 5 — consultoria: o método */
const S5: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const st: [string, string][] = [['Diagnóstico', 'entendemos como a empresa funciona hoje'], ['Organização', 'processos e responsáveis definidos'], ['Implantação', 'CRM e planilhas no ar'], ['Acompanhamento', 'ajustes depois da entrega']];
  return <>
    <Kick t={t} a={a + 0.1} text="SOLUÇÃO 04" />
    <KText t={t} a={a + 0.1} words={['Consultoria', 'que', 'organiza.']} size={112} top={170} hi={[2]} hiColor={R} width={1000} />
    <Abs style={{left: 134, top: 620, width: 6, height: lerp(0, 3 * 200, E.io(cl((lt - 0.5) / 2.0))), background: R, boxShadow: `0 0 20px ${R}`, borderRadius: 3, zIndex: 30}} />
    {st.map(([h, s], i) => { const k = P(lt, 0.5 + i * 0.55, 1.0 + i * 0.55, E.back); const on = lt > 0.9 + i * 0.55;
      return <Glass key={h} x={60} y={520 + i * 200} w={960} h={170} r={38} style={{transform: `translateX(${(1 - Math.min(1, k)) * 120}px) scale(${lerp(0.94, 1, Math.min(1, k))})`, opacity: cl(k * 1.8), border: on ? `1.5px solid ${R}` : undefined, display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px', boxSizing: 'border-box'}}>
        <div style={{width: 76, height: 76, borderRadius: '50%', flex: 'none', background: on ? R : 'rgba(255,255,255,.14)', boxShadow: on ? `0 0 34px ${R}aa` : undefined, fontFamily: SANS, fontWeight: 900, fontSize: 40, textAlign: 'center', lineHeight: '76px'}}>{i + 1}</div>
        <div><div style={{fontFamily: SANS, fontWeight: 900, fontSize: 48, letterSpacing: '-0.02em'}}>{h}</div><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, color: '#b9bac0', marginTop: 4}}>{s}</div></div></Glass>; })}
  </>;
};

/* 6 — cubo */
const S6: React.FC<{t: number; a: number}> = ({t, a}) => {
  const face = <Img src={staticFile('cons/logo.png')} style={{width: '100%', height: '100%'}} />;
  return <>
    <Kick t={t} a={a + 0.2} text="GL12 CONSULTING" top={190} />
    <Cube t={t} a={a + 0.1} size={380} x={540} y={760} faces={[face, face, face, face, <div style={{width: '100%', height: '100%', background: `linear-gradient(135deg, ${R2}, ${R})`}} />]} glow={`${R}aa`} ring="#ffffff" />
    <KText t={t} a={a + 0.8} words={['Empresa', 'organizada.']} size={124} top={1090} hi={[1]} hiColor={R} width={1000} />
  </>;
};

export const VConsultUI: React.FC = () => {
  const t = useCurrentFrame() / 60;
  return <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
    <Backdrop t={t} base={BG} c1="rgba(232,50,47,.34)" c2="rgba(232,50,47,.14)" dots="rgba(255,255,255,.07)" />
    <Sc t={t} a={S(0)} b={S(1)} id="c1" first><H1 t={t} /></Sc>
    <Sc t={t} a={S(1)} b={S(2)} id="c2"><S2 t={t} a={S(1)} /></Sc>
    <Sc t={t} a={S(2)} b={S(3)} id="c3"><S3 t={t} a={S(2)} /></Sc>
    <Sc t={t} a={S(3)} b={S(4)} id="c4"><S4 t={t} a={S(3)} /></Sc>
    <Sc t={t} a={S(4)} b={S(5)} id="c5"><S5 t={t} a={S(4)} /></Sc>
    <Sc t={t} a={S(5)} b={S(6)} id="c6"><S6 t={t} a={S(5)} /></Sc>
    <Sc t={t} a={S(6)} b={S(7) + 0.4} id="c7" last>
      <Cta t={t} a={S(6) + 0.05} pressAt={S(6) + 4 * BP * 1.5 - 0.1} callAt={S(6) + 4 * BP * 1.5 + 0.5} handle="@gl12.consulting" accent={R} bg="transparent"
        logo={<div style={{width: 300, height: 300, borderRadius: 70, overflow: 'hidden', boxShadow: `0 0 90px ${R}88`}}><Img src={staticFile('cons/logo.png')} style={{width: 300, height: 300}} /></div>}
        title="GL12 CONSULTING" sub="CRM · Planilhas · Consultoria" callA="Comenta" callB="CONTROLE" />
    </Sc>
    <Grain />
    <AbsoluteFill style={{background: '#000', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.18), P(t, 29.6, 30))}} />
  </AbsoluteFill>;
};
