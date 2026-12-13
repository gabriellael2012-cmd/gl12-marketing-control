import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, cl, E, Grain, KText, lerp, P, rnd, Sc} from './UiKit';
import {CtaL, Disc, GlassTag, IN, LBg, NeonTag, Phone, useAdFonts} from './AdKit';

export const ADCONSULT_LEN = 1920;
const R = '#E8322F', INK = '#0A0A0A', BASE = '#F7F4F1', GR = '#8d8e94';
const A = [0, 3.4, 8, 11, 15, 19, 23, 27.5, 32];
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

/* 1 — gancho: caixa de mensagens */
const E1: React.FC<{t: number}> = ({t}) => {
  const rows: [string, string, number][] = [['Cliente A', 'Oi, vocês fazem orçamento?', 2], ['Cliente B', 'Posso fechar hoje?', 1], ['Cliente C', 'Alguém aí?', 3], ['Cliente D', 'Pode me retornar?', 1], ['Cliente E', 'Fiquei no aguardo…', 2], ['Cliente F', 'Bom dia, ainda tem?', 1]];
  return <>
    <KText t={t} a={0.05} words={['Quantos', 'clientes', 'você', 'deixou', 'sem', 'resposta', 'esta', 'semana?']} size={84} top={95} color={INK} hi={[4, 5]} hiColor={R} width={960} left={60} />
    <Phone cx={540} cy={1010} s={1.3} rx={lerp(16, 3, E.out(cl(t / 1.1)))} ry={lerp(-28, -7, E.out(cl(t / 1.1))) + Math.sin(t * 1.4) * 1.5} rz={-1}>
      <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: IN}}>
        <div style={{height: 100, display: 'flex', alignItems: 'flex-end', padding: '0 20px 10px', fontWeight: 900, fontSize: 30, color: INK, borderBottom: '1px solid #eee'}}>Conversas</div>
        {rows.map(([n, m, c], i) => { const k = P(t, 0.4 + i * 0.22, 0.8 + i * 0.22, E.back);
          return <div key={n} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', borderBottom: '1px solid #f1f1f3', transform: `translateX(${(1 - Math.min(1, k)) * 120}px)`, opacity: cl(k * 1.8)}}>
            <div style={{width: 62, height: 62, borderRadius: '50%', background: '#dfe0e5', flex: 'none'}} />
            <div style={{flex: 1}}><div style={{fontWeight: 800, fontSize: 20, color: INK}}>{n}</div><div style={{fontWeight: 600, fontSize: 16, color: GR, marginTop: 3}}>{m}</div></div>
            <div style={{minWidth: 30, height: 30, borderRadius: 15, background: R, color: '#fff', fontWeight: 900, fontSize: 17, textAlign: 'center', lineHeight: '30px', transform: `scale(${P(t, 1.3 + i * 0.12, 1.55 + i * 0.12, E.back)})`}}>{c}</div></div>; })}
      </div>
    </Phone>
    <NeonTag x={640} y={500} text="sem resposta" color={R} size={30} k={P(t, 2.0, 2.4, E.back)} style={{transform: `scale(${Math.min(1, P(t, 2.0, 2.4, E.back))}) rotate(5deg)`}} />
  </>;
};

/* 2 — problema: anotado em qualquer lugar */
const E2: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const gone = P(lt, 3.0, 3.8, E.inq);
  const items = [
    {x: 80, y: 520, w: 400, h: 460, r: -8, k: 'note'}, {x: 520, y: 560, w: 440, h: 260, r: 6, k: 'sheet'}, {x: 300, y: 930, w: 360, h: 220, r: -3, k: 'sticky'}, {x: 640, y: 880, w: 330, h: 250, r: 9, k: 'sticky2'}];
  return <>
    <KText t={t} a={a + 0.05} words={['Anotado', 'em', 'qualquer', 'lugar.']} size={96} top={110} color={INK} width={960} left={60} />
    <KText t={t} a={a + 1.8} words={['Esquecido', 'no', 'dia', 'seguinte.']} size={96} top={320} color={R} width={960} left={60} />
    {items.map((it, i) => { const k = P(lt, 0.3 + i * 0.3, 0.9 + i * 0.3, E.back); const dy = gone * (300 + i * 80); const rot = it.r + gone * (i % 2 ? 30 : -30);
      const body = it.k === 'note' ? <div style={{width: '100%', height: '100%', background: '#fff', borderRadius: 14, boxShadow: '0 30px 50px -20px rgba(0,0,0,.35)', position: 'relative', overflow: 'hidden', backgroundImage: 'repeating-linear-gradient(transparent 0 39px, #dfe3ee 39px 41px)'}}><div style={{position: 'absolute', left: 54, top: 0, bottom: 0, width: 3, background: R, opacity: 0.6}} />{[0.7, 0.5, 0.8, 0.4, 0.6].map((w, j) => <div key={j} style={{position: 'absolute', left: 74, top: 30 + j * 80, width: `${w * 70}%`, height: 8, borderRadius: 4, background: '#333', opacity: 0.55, transform: `rotate(${(j % 2) * 1.2 - 0.6}deg)`}} />)}</div>
        : it.k === 'sheet' ? <div style={{width: '100%', height: '100%', background: '#fff', borderRadius: 14, boxShadow: '0 30px 50px -20px rgba(0,0,0,.35)', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gridTemplateRows: 'repeat(5,1fr)', border: '2px solid #d6d9e0', overflow: 'hidden'}}>{Array.from({length: 20}).map((_, j) => <div key={j} style={{border: '1px solid #e4e6ec', background: j === 6 || j === 13 ? 'rgba(232,50,47,.18)' : j < 4 ? '#f1f2f5' : '#fff', fontFamily: MONO, fontSize: 18, color: j === 6 ? R : '#999', padding: 6}}>{j === 6 ? '#REF!' : j === 13 ? '???' : ''}</div>)}</div>
        : <div style={{width: '100%', height: '100%', background: it.k === 'sticky' ? '#fff' : '#ECECEE', borderRadius: 6, boxShadow: '0 24px 40px -18px rgba(0,0,0,.4)', borderTop: `18px solid ${R}`, padding: 20, boxSizing: 'border-box', fontFamily: '"Caveat", cursive'}}>{[0.8, 0.55, 0.7].map((w, j) => <div key={j} style={{height: 8, width: `${w * 100}%`, background: '#444', opacity: 0.5, borderRadius: 4, margin: '22px 0'}} />)}</div>;
      return <div key={i} style={{position: 'absolute', left: it.x, top: it.y + dy, width: it.w, height: it.h, zIndex: 20 + i, transform: `scale(${Math.min(1, k)}) rotate(${rot}deg)`, opacity: cl(k * 1.6) * (1 - gone * 0.9)}}>{body}</div>; })}
  </>;
};

/* 3 — virada: o funil que vaza */
const E3: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a;
  return <>
    <KText t={t} a={a + 0.05} words={['Venda', 'não', 'se', 'perde', 'só', 'para', 'a', 'concorrência.']} size={86} top={110} color={INK} width={960} left={60} />
    <KText t={t} a={a + 1.4} words={['Perde-se', 'no', 'esquecimento.']} size={104} top={470} color={R} width={960} left={60} hi={[0, 1, 2]} hiColor={R} />
    <svg width={1080} height={900} style={{position: 'absolute', left: 0, top: 700, zIndex: 20}} viewBox="0 0 1080 900">
      <path d="M200 40 H880 L660 380 V640 H420 V380 Z" fill="rgba(10,10,10,.05)" stroke={INK} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - E.out(cl(lt / 1.2))} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const p = (lt * 0.6 + i / 8) % 1; const leak = i % 3 === 0; const x = leak ? lerp(560, 760, p) : 540 + Math.sin(i * 2) * 120 * (1 - p); const y = leak ? lerp(300, 840, p * p) : lerp(30, 620, p);
        return <circle key={i} cx={x} cy={y} r={leak ? 16 : 12} fill={leak ? R : INK} opacity={cl(lt * 2) * (leak ? 1 - p * 0.5 : 0.8)} />; })}
      <path d="M690 330 l40 56 l-30 14 l36 60" fill="none" stroke={R} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={P(lt, 1.0, 1.4)} />
    </svg>
  </>;
};

/* 4 — registrar */
const E4: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const fields: [string, string][] = [['NOME', 'Cliente A'], ['ORIGEM', 'Instagram'], ['INTERESSE', 'Orçamento'], ['RETORNO', 'Amanhã']]; const done = lt > 2.9;
  return <>
    <NeonTag x={60} y={120} text="01" color={R} size={44} k={P(lt, 0.05, 0.4, E.back)} />
    <KText t={t} a={a + 0.1} words={['Registre', 'cada', 'contato.']} size={104} top={240} color={INK} hi={[2]} hiColor={R} width={960} left={60} align="left" />
    <div style={{position: 'absolute', left: 60, top: 560, width: 960, height: 760, borderRadius: 44, zIndex: 30, background: 'linear-gradient(160deg, #fff, rgba(255,255,255,.7))', border: '2px solid #fff', boxShadow: '0 40px 80px -30px rgba(40,10,10,.4)', padding: 40, boxSizing: 'border-box', fontFamily: IN, transform: `perspective(1600px) rotateY(${-4 + Math.sin(lt) * 1.5}deg)`}}>
      <div style={{fontWeight: 800, fontSize: 26, letterSpacing: '0.2em', color: R, marginBottom: 20}}>NOVO CONTATO</div>
      {fields.map(([l, v], i) => { const n = Math.floor(cl((lt - 0.6 - i * 0.5) / 0.5) * v.length);
        return <div key={l} style={{margin: '0 0 22px', opacity: P(lt, 0.4 + i * 0.5, 0.7 + i * 0.5)}}><div style={{fontWeight: 800, fontSize: 22, color: GR, letterSpacing: '0.14em'}}>{l}</div><div style={{marginTop: 6, height: 84, borderRadius: 20, background: '#F3F4F7', border: `2px solid ${n > 0 && n < v.length ? R : '#E3E5EC'}`, display: 'flex', alignItems: 'center', padding: '0 26px', fontWeight: 800, fontSize: 42, color: INK}}>{v.slice(0, n)}{n > 0 && n < v.length && <span style={{color: R}}>|</span>}</div></div>; })}
      <div style={{position: 'absolute', right: 40, bottom: 36, padding: '16px 34px', borderRadius: 40, background: done ? R : '#E3E5EC', color: done ? '#fff' : GR, fontWeight: 900, fontSize: 34, transform: `scale(${done ? 1 + Math.sin(Math.min(1, (lt - 2.9) * 4) * Math.PI) * 0.1 : 1})`}}>{done ? 'Registrado ✓' : 'Salvar'}</div>
    </div>
  </>;
};

/* 5 — organizar: funil em colunas */
const E5: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const cols = ['NOVO', 'CONTATO', 'PROPOSTA', 'FECHADO']; const cw = 222, gx = 24, x0 = 60;
  const cards = [{n: 'Cliente A', path: [0, 1, 2, 3], at: [1.2, 1.9, 2.6]}, {n: 'Cliente B', path: [0, 1, 2], at: [1.6, 2.3]}, {n: 'Cliente C', path: [0, 1], at: [2.0]}, {n: 'Cliente D', path: [0], at: []}];
  return <>
    <NeonTag x={60} y={120} text="02" color={R} size={44} k={P(lt, 0.05, 0.4, E.back)} />
    <KText t={t} a={a + 0.1} words={['Organize', 'o', 'funil.']} size={104} top={240} color={INK} hi={[2]} hiColor={R} width={960} left={60} align="left" />
    {cols.map((c, i) => { const k = P(lt, 0.2 + i * 0.1, 0.6 + i * 0.1, E.back);
      return <div key={c} style={{position: 'absolute', left: x0 + i * (cw + gx), top: 540, width: cw, height: 760, borderRadius: 30, zIndex: 20, background: i === 3 ? 'rgba(232,50,47,.10)' : 'rgba(255,255,255,.75)', border: `2px solid ${i === 3 ? R : '#E3E5EC'}`, boxShadow: '0 30px 50px -30px rgba(40,10,10,.35)', transform: `scale(${Math.min(1, k)})`, opacity: cl(k * 1.8), textAlign: 'center', fontFamily: IN, fontWeight: 900, fontSize: 22, letterSpacing: '0.12em', paddingTop: 24, boxSizing: 'border-box', color: i === 3 ? R : INK}}>{c}</div>; })}
    {cards.map((cd, i) => { let col = 0; cd.at.forEach((tm, j) => { col += E.io(cl((lt - tm) / 0.5)); }); const ap = P(lt, 0.8 + i * 0.15, 1.2 + i * 0.15, E.back); const mv = cd.at.some((tm) => lt > tm && lt < tm + 0.5); const done = col >= 3 - 0.01;
      return <div key={cd.n} style={{position: 'absolute', left: x0 + 14 + col * (cw + gx), top: 620 + i * 140, width: cw - 28, height: 112, borderRadius: 22, zIndex: 40 + (mv ? 10 : 0), background: done ? R : '#fff', border: `2px solid ${done ? R : '#E3E5EC'}`, boxShadow: mv ? '0 30px 40px rgba(0,0,0,.35)' : '0 12px 24px -10px rgba(0,0,0,.3)', transform: `scale(${Math.min(1, ap) * (mv ? 1.07 : 1)}) rotate(${mv ? -4 : 0}deg)`, opacity: cl(ap * 1.8), fontFamily: IN, fontWeight: 800, fontSize: 24, color: done ? '#fff' : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>{done ? '✓ ' : ''}{cd.n}</div>; })}
  </>;
};

/* 6 — lembrar: tela de bloqueio */
const E6: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const ns: [string, string][] = [['CRM · agora', 'Retornar hoje: Cliente C'], ['CRM · 10 min', 'Proposta enviada: Cliente B'], ['CRM · 1 h', 'Cliente D sem resposta']];
  return <>
    <NeonTag x={60} y={120} text="03" color={R} size={44} k={P(lt, 0.05, 0.4, E.back)} />
    <KText t={t} a={a + 0.1} words={['Receba', 'o', 'lembrete.']} size={104} top={240} color={INK} hi={[2]} hiColor={R} width={960} left={60} align="left" />
    <Phone cx={540} cy={1000} s={1.3} rx={4} ry={lerp(-16, -3, E.out(cl(lt / 1.6)))} rz={-1}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg, #1b1b1f, #0a0a0c 60%, #3a0d0c)', fontFamily: IN, color: '#fff'}}>
        <div style={{textAlign: 'center', marginTop: 96, fontWeight: 800, fontSize: 24, opacity: 0.7}}>sexta-feira</div>
        <div style={{textAlign: 'center', fontWeight: 900, fontSize: 112, letterSpacing: '-0.04em', lineHeight: 1}}>09:41</div>
        {ns.map(([h, m], i) => { const k = P(lt, 0.7 + i * 0.7, 1.2 + i * 0.7, E.back); return <div key={m} style={{margin: '18px 16px 0', padding: '16px 20px', borderRadius: 24, background: i === 0 ? 'rgba(232,50,47,.92)' : 'rgba(255,255,255,.16)', backdropFilter: 'blur(10px)', transform: `translateY(${(1 - Math.min(1, k)) * -80}px) scale(${lerp(0.9, 1, Math.min(1, k))})`, opacity: cl(k * 1.8)}}><div style={{fontWeight: 800, fontSize: 15, opacity: 0.8, letterSpacing: '0.08em'}}>{h}</div><div style={{fontWeight: 800, fontSize: 22, marginTop: 4}}>{m}</div></div>; })}
      </div>
    </Phone>
  </>;
};

/* 7 — painel */
const E7: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const bars: [string, number][] = [['Novos', 1], ['Em contato', 0.78], ['Proposta', 0.52], ['Fechados', 0.3]];
  const rows: [string, string][] = [['Cliente A', 'Fechado'], ['Cliente B', 'Proposta'], ['Cliente C', 'Em contato'], ['Cliente D', 'Novo']];
  return <>
    <KText t={t} a={a + 0.05} words={['Tudo', 'em', 'um', 'só', 'lugar.']} size={108} top={110} color={INK} hi={[4]} hiColor={R} width={960} left={60} />
    <div style={{position: 'absolute', left: 60, top: 400, width: 960, height: 1000, borderRadius: 40, zIndex: 30, background: 'linear-gradient(160deg,#fff,rgba(255,255,255,.75))', border: '2px solid #fff', boxShadow: '0 50px 90px -30px rgba(40,10,10,.4)', padding: 36, boxSizing: 'border-box', fontFamily: IN, transform: `perspective(1800px) rotateX(${lerp(8, 2, E.out(cl(lt / 1.2)))}deg) rotateY(${-3 + Math.sin(lt) * 1.2}deg)`}}>
      <div style={{fontWeight: 800, fontSize: 24, letterSpacing: '0.2em', color: R, marginBottom: 20}}>FUNIL DE VENDAS</div>
      {bars.map(([l, w], i) => { const k = E.out(cl((lt - 0.4 - i * 0.25) / 0.7)); return <div key={l} style={{display: 'flex', alignItems: 'center', gap: 20, margin: '14px 0'}}><div style={{width: 190, fontWeight: 800, fontSize: 26, color: INK}}>{l}</div><div style={{flex: 1, height: 52, borderRadius: 14, background: '#F0F1F5'}}><div style={{width: `${w * k * 100}%`, height: '100%', borderRadius: 14, background: i === 3 ? R : INK}} /></div></div>; })}
      <div style={{fontWeight: 800, fontSize: 24, letterSpacing: '0.2em', color: R, margin: '36px 0 14px'}}>CLIENTES</div>
      {rows.map(([n, s], i) => { const k = P(lt, 1.5 + i * 0.25, 1.9 + i * 0.25, E.back); return <div key={n} style={{display: 'flex', alignItems: 'center', height: 92, borderTop: '2px solid #F0F1F5', opacity: cl(k * 1.8), transform: `translateX(${(1 - Math.min(1, k)) * 60}px)`}}><div style={{width: 54, height: 54, borderRadius: '50%', background: '#dfe0e5', marginRight: 20}} /><div style={{flex: 1, fontWeight: 800, fontSize: 32, color: INK}}>{n}</div><div style={{padding: '10px 24px', borderRadius: 30, background: s === 'Fechado' ? R : '#F0F1F5', color: s === 'Fechado' ? '#fff' : INK, fontWeight: 800, fontSize: 26}}>{s}</div></div>; })}
    </div>
    <Abs style={{left: 0, right: 0, top: 1440, textAlign: 'center', fontFamily: IN, fontWeight: 800, fontSize: 22, letterSpacing: '0.24em', color: GR, zIndex: 40}}>EXEMPLO ILUSTRATIVO</Abs>
  </>;
};

export const AdConsult: React.FC = () => {
  useAdFonts();
  const t = useCurrentFrame() / 60;
  return <AbsoluteFill style={{background: BASE, overflow: 'hidden'}}>
    <LBg t={t} base={BASE} c1="rgba(232,50,47,.20)" c2="rgba(232,50,47,.12)" dots="rgba(232,50,47,.10)" />
    <Sc t={t} a={A[0]} b={A[1]} id="k1" first><E1 t={t} /></Sc>
    <Sc t={t} a={A[1]} b={A[2]} id="k2"><E2 t={t} a={A[1]} /></Sc>
    <Sc t={t} a={A[2]} b={A[3]} id="k3"><E3 t={t} a={A[2]} /></Sc>
    <Sc t={t} a={A[3]} b={A[4]} id="k4"><E4 t={t} a={A[3]} /></Sc>
    <Sc t={t} a={A[4]} b={A[5]} id="k5"><E5 t={t} a={A[4]} /></Sc>
    <Sc t={t} a={A[5]} b={A[6]} id="k6"><E6 t={t} a={A[5]} /></Sc>
    <Sc t={t} a={A[6]} b={A[7]} id="k7"><E7 t={t} a={A[6]} /></Sc>
    <Sc t={t} a={A[7]} b={A[8] + 0.4} id="k8" last>
      <CtaL t={t} a={A[7] + 0.05} pressAt={A[7] + 2.3} callAt={A[7] + 2.9} handle="@gl12.consulting" accent={R} ink={INK}
        logo={<div style={{width: 300, height: 300, borderRadius: 70, overflow: 'hidden', boxShadow: `0 24px 70px ${R}77`}}><Img src={staticFile('ad3/cons_logo.png')} style={{width: 300, height: 300}} /></div>}
        title="GL12 CONSULTING" sub="CRM · Planilhas · Consultoria" callA="Comenta" callB="CRM" />
      <Abs style={{left: 0, right: 0, top: 1250, textAlign: 'center', fontFamily: IN, fontWeight: 800, fontSize: 36, color: R, zIndex: 710, opacity: P(t, A[7] + 3.4, A[7] + 3.8)}}>Peça seu diagnóstico</Abs>
    </Sc>
    <Disc />
    <Grain />
    <AbsoluteFill style={{background: '#fff', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.18), P(t, 31.6, 32))}} />
  </AbsoluteFill>;
};
