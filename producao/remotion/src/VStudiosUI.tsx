import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, Backdrop, cl, Counter, Cube, E, Glass, Grain, KText, lerp, P, rnd, SANS, Sc, Tap} from './UiKit';
import {Cta} from './Story';

export const STUDIOSUI_LEN = 1800;
const BP = 60 / 129.2, SL = 8 * BP; const S = (i: number) => i * SL;
const B = '#2F6BFF', B2 = '#7FA6FF', CY = '#41D8FF', BG = '#050816';
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';
const Kick: React.FC<{t: number; a: number; text: string; top?: number}> = ({t, a, text, top = 130}) => <Abs style={{left: 0, right: 0, top, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: '0.42em', color: CY, opacity: P(t, a, a + 0.35), zIndex: 40}}>{text}</Abs>;

/* 1 — gancho: o cronômetro do cliente */
const H1: React.FC<{t: number}> = ({t}) => {
  const out = P(t, 2.7, 3.0, E.inq); const red = P(t, 2.55, 2.85); const lt = t;
  return <>
    <KText t={t} a={0.05} words={['Seu', 'site', 'abre', 'em']} size={104} top={170} width={1000} hi={[]} />
    <div style={{opacity: 1 - out}}><Counter t={t} a={0.25} b={3.0} to={3} fmt={(v) => v.toFixed(1).replace('.', ',') + ' s'} size={300} top={380} color={red > 0.5 ? '#FF5A6A' : '#fff'} /></div>
    <Abs style={{left: 110, top: 760, width: 860, height: 14, borderRadius: 7, background: 'rgba(255,255,255,.14)', zIndex: 30, opacity: 1 - out}}><div style={{width: `${100 * (1 - E.out(cl((t - 0.25) / 2.75)))}%`, height: '100%', borderRadius: 7, background: red > 0.5 ? '#FF5A6A' : B, boxShadow: `0 0 24px ${red > 0.5 ? '#FF5A6A' : B}`}} /></Abs>
    <KText t={t} a={3.05} words={['…e', 'o', 'cliente', 'já', 'saiu.']} size={120} top={380} hi={[2, 3, 4]} hiColor="#FF5A6A" width={1000} />
    <Glass x={330} y={860} w={420} h={600} r={64} style={{transform: `perspective(1400px) rotateY(${-12 + Math.sin(t * 1.3) * 4}deg) rotateX(6deg) translateY(${-out * 40}deg)`, padding: 28, boxSizing: 'border-box', overflow: 'hidden'}}>
      <div style={{height: 14, width: 120, borderRadius: 7, background: 'rgba(255,255,255,.35)', margin: '8px auto 24px'}} />
      <div style={{display: 'flex', justifyContent: 'center', margin: '70px 0 40px'}}><div style={{width: 96, height: 96, borderRadius: '50%', border: '10px solid rgba(255,255,255,.2)', borderTopColor: red > 0.5 ? '#FF5A6A' : '#fff', transform: `rotate(${t * 420}deg)`}} /></div>
      {[0.9, 0.6, 0.75].map((w, i) => <div key={i} style={{height: 18, width: `${w * 100}%`, borderRadius: 9, background: 'rgba(255,255,255,.18)', margin: '18px 0'}} />)}
      {red > 0.5 && <Abs style={{left: 0, right: 0, bottom: 40, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 40, color: '#FF5A6A', opacity: red}}>✕ saiu da página</Abs>}
    </Glass>
  </>;
};

/* 2 — sites: o layout se monta e vira celular (responsivo) */
const DESK: number[][] = [[0, 0, 860, 56], [24, 76, 812, 236], [48, 112, 380, 30], [48, 156, 300, 30], [48, 224, 170, 50], [24, 336, 256, 190], [302, 336, 256, 190], [580, 336, 256, 190]];
const MOB: number[][] = [[0, 0, 380, 56], [16, 72, 348, 270], [36, 112, 250, 26], [36, 150, 200, 26], [36, 280, 150, 46], [16, 362, 348, 112], [16, 490, 348, 112], [16, 618, 348, 112]];
const S2: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const m = E.io(cl((lt - 2.0) / 0.9)); const W0 = lerp(860, 380, m), H0 = lerp(560, 760, m); const x0 = 540 - W0 / 2, y0 = lerp(560, 470, m);
  const colr = ['#0E1538', B, '#fff', '#fff', CY, '#1B2A66', '#1B2A66', '#1B2A66'];
  return <>
    <Kick t={t} a={a + 0.1} text="SERVIÇO 01" />
    <KText t={t} a={a + 0.1} words={['Sites', 'que', 'vendem.']} size={118} top={170} hi={[2]} hiColor={CY} width={1000} />
    <div style={{position: 'absolute', left: x0, top: y0, width: W0, height: H0, borderRadius: lerp(28, 56, m), background: 'linear-gradient(160deg, #0E1A4A, #070C26)', border: '2px solid rgba(127,166,255,.5)', boxShadow: `0 50px 100px rgba(0,0,0,.6), 0 0 90px ${B}55`, zIndex: 30, overflow: 'hidden', transform: `perspective(1800px) rotateX(${lerp(14, 4, m)}deg) rotateY(${lerp(-14, 0, m) + Math.sin(t * 1.2) * 3}deg)`}}>
      {DESK.map((d, i) => { const p = MOB[i]; const k = P(lt, 0.2 + i * 0.16, 0.7 + i * 0.16, E.back); const x = lerp(d[0], p[0], m), y = lerp(d[1], p[1], m), w = lerp(d[2], p[2], m), h = lerp(d[3], p[3], m);
        const isText = i === 2 || i === 3; const isBtn = i === 4;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: isText ? 12 : i === 0 ? 0 : 20, background: i === 1 ? `linear-gradient(135deg, ${B}, #1B3DB8)` : isText ? 'rgba(255,255,255,.92)' : isBtn ? CY : i === 0 ? 'rgba(255,255,255,.08)' : 'linear-gradient(160deg,#243987,#16245C)', transform: `scale(${Math.min(1, k)}) translateY(${(1 - Math.min(1, k)) * 40}px)`, opacity: cl(k * 1.6), boxShadow: i >= 5 ? '0 12px 30px rgba(0,0,0,.35)' : undefined}}>
          {i === 0 && <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', height: '100%'}}><div style={{width: 26, height: 26, borderRadius: 8, background: CY}} /><div style={{marginLeft: 'auto', display: 'flex', gap: 10}}>{[0, 1, 2].map((j) => <div key={j} style={{width: m > 0.5 ? 0 : 56, height: 10, borderRadius: 5, background: 'rgba(255,255,255,.4)'}} />)}{m > 0.5 && <div style={{width: 30, height: 4, background: '#fff', boxShadow: '0 -10px 0 #fff, 0 10px 0 #fff'}} />}</div></div>}
          {isBtn && <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 22, color: '#04122e', textAlign: 'center', lineHeight: `${h}px`}}>Comprar</div>}
          {i >= 5 && <div style={{margin: 14, height: '56%', borderRadius: 12, background: 'rgba(127,166,255,.28)'}} />}
        </div>; })}
      {lt > 3.0 && <Abs style={{right: 24, bottom: 24, width: 74, height: 74, borderRadius: '50%', background: '#25D366', boxShadow: '0 0 40px #25D36699', transform: `scale(${P(lt, 3.0, 3.4, E.back)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10}}><svg width={40} height={40} viewBox="0 0 24 24"><path fill="#fff" d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.7l4.8-1.3A9.8 9.8 0 1 0 12 2.2z" /></svg></Abs>}
    </div>
    <Abs style={{left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center', gap: 16, zIndex: 40}}>{['Landing pages', 'Lojas', 'Institucional'].map((c, i) => { const k = P(lt, 1.2 + i * 0.15, 1.6 + i * 0.15, E.back); return <div key={c} style={{padding: '14px 26px', borderRadius: 40, background: 'rgba(255,255,255,.12)', border: '1.5px solid rgba(255,255,255,.3)', fontFamily: SANS, fontWeight: 800, fontSize: 28, color: '#fff', transform: `scale(${Math.min(1, k)})`, opacity: cl(k * 1.8)}}>{c}</div>; })}</Abs>
  </>;
};

/* 3 — edição de vídeo */
const S3: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const ph = cl((lt - 0.6) / 2.6); const cap = ['ESSE', 'É', 'O', 'CORTE', 'CERTO']; const n = Math.floor(cl((lt - 0.9) / 1.8) * cap.length);
  const clips = [[0, 0, 0.30, B], [0, 0.32, 0.30, '#5B8CFF'], [0, 0.64, 0.34, B], [1, 0.08, 0.34, CY], [1, 0.46, 0.4, '#2BB6D8']];
  const tc = Math.floor(ph * 30);
  return <>
    <Kick t={t} a={a + 0.1} text="SERVIÇO 02" />
    <KText t={t} a={a + 0.1} words={['Edição', 'de', 'vídeo.']} size={118} top={170} hi={[0]} hiColor={CY} width={1000} />
    <Glass x={60} y={450} w={360} h={560} r={44} style={{overflow: 'hidden', transform: `perspective(1400px) rotateY(10deg)`}}>
      <Abs style={{left: 0, top: 0, right: 0, bottom: 0, background: 'linear-gradient(160deg,#1B2B6B,#0B1238)'}} />
      <Abs style={{left: 110, top: 130, width: 140, height: 140, borderRadius: '50%', background: '#33478f'}} /><Abs style={{left: 60, top: 290, width: 240, height: 200, borderRadius: '120px 120px 0 0', background: '#33478f'}} />
      <Abs style={{left: 0, right: 0, bottom: 56, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 38, letterSpacing: '-0.03em'}}>{cap.slice(0, n).map((w, i) => <span key={i} style={{margin: '0 6px', color: i === n - 1 ? '#FFD25E' : '#fff', textShadow: '0 4px 0 rgba(0,0,0,.5)'}}>{w}</span>)}</Abs>
      <Abs style={{left: 18, top: 16, fontFamily: MONO, fontWeight: 700, fontSize: 22, color: '#fff'}}><span style={{color: '#FF5A6A'}}>● </span>00:00:{String(tc).padStart(2, '0')}</Abs>
    </Glass>
    <Glass x={450} y={450} w={570} h={560} r={44} style={{padding: 30, boxSizing: 'border-box'}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 24, color: CY, letterSpacing: '0.2em', marginBottom: 18}}>FERRAMENTAS</div>
      {['Cortes no ritmo', 'Legendas', 'Zoom e movimento', 'Cor e áudio'].map((n2, i) => { const on = lt > 1.0 + i * 0.5; return <div key={n2} style={{display: 'flex', alignItems: 'center', gap: 18, margin: '16px 0', padding: '18px 20px', borderRadius: 20, background: on ? 'rgba(47,107,255,.35)' : 'rgba(255,255,255,.07)', border: `1.5px solid ${on ? B2 : 'rgba(255,255,255,.12)'}`, transform: `scale(${on ? 1 : 0.97})`}}>
        <div style={{width: 40, height: 40, borderRadius: 12, background: on ? B : 'transparent', border: `3px solid ${on ? B : '#4a5a99'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 900}}>{on ? '✓' : ''}</div><div style={{fontFamily: SANS, fontWeight: 800, fontSize: 32}}>{n2}</div></div>; })}
    </Glass>
    <Glass x={60} y={1040} w={960} h={440} r={44} style={{padding: 26, boxSizing: 'border-box', overflow: 'hidden'}}>
      <div style={{position: 'relative', height: '100%'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 18, color: '#8fa0d8', marginBottom: 14}}>{[0, 1, 2, 3, 4, 5].map((i) => <span key={i}>00:0{i}</span>)}</div>
        {[0, 1].map((tr) => <div key={tr} style={{position: 'relative', height: 78, margin: '0 0 14px', borderRadius: 14, background: 'rgba(255,255,255,.06)'}}>{clips.filter((c) => c[0] === tr).map((c, i) => { const k = P(lt, 0.3 + i * 0.22 + tr * 0.1, 0.85 + i * 0.22 + tr * 0.1, E.back); const x = (c[1] as number) * 880, w = (c[2] as number) * 880;
          return <div key={i} style={{position: 'absolute', left: x + (1 - Math.min(1, k)) * 400, top: 6, width: w, height: 66, borderRadius: 12, background: c[3] as string, opacity: cl(k * 2), boxShadow: '0 8px 20px rgba(0,0,0,.35)'}} />; })}</div>)}
        <div style={{height: 86, borderRadius: 14, background: 'rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', gap: 3, padding: '0 12px', overflow: 'hidden'}}>{Array.from({length: 86}).map((_, i) => <div key={i} style={{width: 6, flex: 'none', height: 8 + Math.abs(Math.sin(i * 0.5 + t * 4)) * 60 * (0.3 + rnd(i) * 0.7) * cl((lt - 0.5) / 0.8), borderRadius: 3, background: B2}} />)}</div>
        <Abs style={{left: 20 + ph * 860, top: 22, width: 4, height: 330, background: '#FF5A6A', boxShadow: '0 0 16px #FF5A6A', borderRadius: 2}} />
      </div>
    </Glass>
  </>;
};

/* 4 — gestão de redes */
const S4: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const days = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
  const tiles = [B, '#5B8CFF', CY, '#7B5CFF', '#2BB6D8', B, '#8AA9FF', '#3C4FE0', CY, '#5B8CFF', '#7B5CFF', B];
  return <>
    <Kick t={t} a={a + 0.1} text="SERVIÇO 03" />
    <KText t={t} a={a + 0.1} words={['Gestão', 'de', 'redes.']} size={118} top={170} hi={[0]} hiColor={CY} width={1000} />
    <Abs style={{left: 60, top: 460, width: 960, display: 'flex', gap: 10, zIndex: 30}}>{days.map((d, i) => { const k = P(lt, 0.3 + i * 0.1, 0.7 + i * 0.1, E.back); const on = lt > 1.0 + i * 0.28; return <Glass key={d} x={0} y={0} w={126} h={150} r={28} style={{position: 'relative', transform: `scale(${Math.min(1, k)})`, background: on ? `linear-gradient(160deg, ${B}, #1B3DB8)` : undefined, textAlign: 'center', paddingTop: 22, boxSizing: 'border-box'}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: '0.1em'}}>{d}</div><div style={{margin: '18px auto 0', width: 34, height: 34, borderRadius: '50%', background: on ? CY : 'rgba(255,255,255,.2)', boxShadow: on ? `0 0 20px ${CY}` : undefined, fontSize: 22, lineHeight: '34px', fontWeight: 900, color: '#04122e'}}>{on ? '✓' : ''}</div></Glass>; })}</Abs>
    <div style={{position: 'absolute', left: 60, top: 650, width: 960, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, zIndex: 30}}>
      {tiles.map((c, i) => { const k = P(lt, 1.0 + i * 0.1, 1.6 + i * 0.1, E.io); return <div key={i} style={{height: 215, perspective: 800}}><div style={{width: '100%', height: '100%', borderRadius: 24, background: `linear-gradient(150deg, ${c}, #0B1238)`, transform: `rotateY(${(1 - k) * 180}deg)`, backfaceVisibility: 'hidden', opacity: k > 0.5 ? 1 : 0, boxShadow: '0 14px 34px rgba(0,0,0,.4)', position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 18, bottom: 16, fontFamily: SANS, fontWeight: 900, fontSize: 24, opacity: 0.9}}>{['Dica', 'Bastidor', 'Antes/depois', 'Reels', 'Oferta', 'Pergunta', 'Prova', 'Tutorial', 'Novo', 'Carrossel', 'Story', 'Reels'][i]}</div></div></div>; })}
    </div>
    <Abs style={{left: 0, right: 0, top: 1420, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: '0.2em', color: '#8fa0d8', zIndex: 40}}>EXEMPLO DE PLANEJAMENTO</Abs>
  </>;
};

/* 5 — gravação */
const S5: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const lock = P(lt, 1.2, 1.7, E.back); const rec = lt > 0.6; const blink = Math.floor(t * 2) % 2 === 0;
  return <>
    <Kick t={t} a={a + 0.1} text="SERVIÇO 04" />
    <KText t={t} a={a + 0.1} words={['Gravação', 'de', 'vídeo.']} size={118} top={170} hi={[0]} hiColor={CY} width={1000} />
    <div style={{position: 'absolute', left: 70, top: 450, width: 940, height: 1000, borderRadius: 44, overflow: 'hidden', zIndex: 30, background: 'radial-gradient(circle at 55% 40%, #1B2B6B 0%, #0A1030 60%, #050816 100%)', border: '2px solid rgba(127,166,255,.35)', boxShadow: `0 50px 100px rgba(0,0,0,.55), 0 0 90px ${B}44`, transform: `perspective(1700px) rotateY(${Math.sin(t * 0.9) * 5}deg)`}}>
      <Abs style={{left: 300 + Math.sin(t * 0.8) * 40, top: 240, width: 340, height: 340, borderRadius: '50%', background: `radial-gradient(circle, ${B2}55, transparent 70%)`}} />
      {[1, 2].map((i) => <Abs key={i} style={{left: 0, top: i * 333, width: 940, height: 2, background: 'rgba(255,255,255,.14)'}} />)}{[1, 2].map((i) => <Abs key={i} style={{left: i * 313, top: 0, width: 2, height: 1000, background: 'rgba(255,255,255,.14)'}} />)}
      {[[40, 40, 1, 1], [820, 40, -1, 1], [40, 880, 1, -1], [820, 880, -1, -1]].map(([x, y, sx, sy], i) => <Abs key={i} style={{left: x, top: y, width: 80, height: 80, borderTop: sy === 1 ? '6px solid #fff' : undefined, borderBottom: sy === -1 ? '6px solid #fff' : undefined, borderLeft: sx === 1 ? '6px solid #fff' : undefined, borderRight: sx === -1 ? '6px solid #fff' : undefined, opacity: 0.9}} />)}
      <Abs style={{left: 470 - lerp(170, 70, lock), top: 400 - lerp(170, 70, lock), width: lerp(340, 140, lock), height: lerp(340, 140, lock), border: `5px solid ${lock > 0.9 ? '#3DFF8B' : '#fff'}`, boxShadow: lock > 0.9 ? '0 0 30px #3DFF8B' : undefined, borderRadius: 10}} />
      {lock > 0.9 && <Abs style={{left: 400, top: 560, fontFamily: MONO, fontWeight: 800, fontSize: 26, color: '#3DFF8B'}}>FOCO ✓</Abs>}
      <Abs style={{left: 50, top: 38, fontFamily: MONO, fontWeight: 800, fontSize: 34, color: '#fff'}}>{rec && <span style={{color: '#FF3B4D', opacity: blink ? 1 : 0.15}}>● </span>}REC 00:0{Math.floor(lt)}:{String(Math.floor((lt % 1) * 30)).padStart(2, '0')}</Abs>
      <Abs style={{right: 54, top: 42, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: '#fff'}}>4K · 60 fps</Abs>
      <Abs style={{left: 50, bottom: 120, fontFamily: MONO, fontWeight: 700, fontSize: 28, color: '#cfe0ff'}}>ISO 400 · f/1.8 · 1/120</Abs>
      <Abs style={{right: 50, bottom: 60, display: 'flex', gap: 5, alignItems: 'flex-end', height: 120}}>{Array.from({length: 12}).map((_, i) => <div key={i} style={{width: 12, height: 14 + Math.abs(Math.sin(t * 7 + i * 0.9)) * 100 * (0.4 + rnd(i) * 0.6), borderRadius: 4, background: i > 9 ? '#FF5A6A' : i > 7 ? '#FFD25E' : '#3DFF8B'}} />)}</Abs>
      <Abs style={{left: 50, bottom: 52, width: 150, height: 40, borderRadius: 8, border: '3px solid #fff'}}><div style={{width: '78%', height: '100%', background: '#3DFF8B', borderRadius: 4}} /></Abs>
    </div>
  </>;
};

/* 6 — 4 serviços, 1 equipe */
const S6: React.FC<{t: number; a: number}> = ({t, a}) => {
  const lt = t - a; const sv = ['Sites', 'Edição', 'Redes', 'Gravação'];
  return <>
    <Counter t={t} a={a + 0.3} b={a + 1.5} to={4} size={360} top={180} color="#fff" />
    <KText t={t} a={a + 0.5} words={['serviços.']} size={110} top={560} hi={[0]} hiColor={CY} width={1000} />
    <KText t={t} a={a + 1.3} words={['1', 'equipe.']} size={150} top={720} hi={[0]} hiColor={B2} width={1000} />
    <div style={{position: 'absolute', left: 90, top: 1000, width: 900, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, zIndex: 30}}>{sv.map((n, i) => { const k = P(lt, 0.9 + i * 0.15, 1.4 + i * 0.15, E.back); return <Glass key={n} x={0} y={0} w={439} h={150} r={36} style={{position: 'relative', transform: `scale(${Math.min(1, k)})`, opacity: cl(k * 1.8), display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', boxSizing: 'border-box'}}><div style={{width: 54, height: 54, borderRadius: 16, background: `linear-gradient(135deg, ${B}, ${CY})`, fontFamily: SANS, fontWeight: 900, fontSize: 30, textAlign: 'center', lineHeight: '54px'}}>{i + 1}</div><div style={{fontFamily: SANS, fontWeight: 900, fontSize: 44, letterSpacing: '-0.02em'}}>{n}</div></Glass>; })}</div>
  </>;
};

/* 7 — cubo */
const S7: React.FC<{t: number; a: number}> = ({t, a}) => {
  const face = <div style={{width: '100%', height: '100%', background: `linear-gradient(145deg, ${B}, #1235B0)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile('ui/g_white.png')} style={{width: 230}} /></div>;
  return <>
    <Kick t={t} a={a + 0.2} text="GL12 STUDIOS" top={190} />
    <Cube t={t} a={a + 0.1} size={380} x={540} y={760} faces={[face, face, face, face, <div style={{width: '100%', height: '100%', background: `linear-gradient(135deg, ${CY}, ${B})`}} />]} glow={`${B}aa`} ring={CY} />
    <KText t={t} a={a + 0.8} words={['Sua', 'marca', 'no', 'ar.']} size={128} top={1090} hi={[3]} hiColor={CY} width={1000} />
  </>;
};

export const VStudiosUI: React.FC = () => {
  const t = useCurrentFrame() / 60;
  return <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
    <Backdrop t={t} base={BG} c1="rgba(47,107,255,.42)" c2="rgba(65,216,255,.20)" dots="rgba(127,166,255,.10)" />
    <Sc t={t} a={S(0)} b={S(1)} id="b1" first><H1 t={t} /></Sc>
    <Sc t={t} a={S(1)} b={S(2)} id="b2"><S2 t={t} a={S(1)} /></Sc>
    <Sc t={t} a={S(2)} b={S(3)} id="b3"><S3 t={t} a={S(2)} /></Sc>
    <Sc t={t} a={S(3)} b={S(4)} id="b4"><S4 t={t} a={S(3)} /></Sc>
    <Sc t={t} a={S(4)} b={S(5)} id="b5"><S5 t={t} a={S(4)} /></Sc>
    <Sc t={t} a={S(5)} b={S(6)} id="b6"><S6 t={t} a={S(5)} /></Sc>
    <Sc t={t} a={S(6)} b={S(7)} id="b7"><S7 t={t} a={S(6)} /></Sc>
    <Sc t={t} a={S(7)} b={S(8) + 0.4} id="b8" last>
      <Cta t={t} a={S(7) + 0.05} pressAt={S(7) + 4 * BP * 1.5 - 0.1} callAt={S(7) + 4 * BP * 1.5 + 0.5} handle="@gl12studios.tec" accent={B} bg="transparent"
        logo={<div style={{width: 300, height: 300, borderRadius: 70, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 90px ${B}88`}}><Img src={staticFile('ui/g_white.png')} style={{width: 170}} /></div>}
        title="GL12 STUDIOS" sub="Sites · Edição · Redes · Gravação" callA="Comenta" callB="QUERO" />
    </Sc>
    <Grain />
    <AbsoluteFill style={{background: '#000', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.18), P(t, 29.6, 30))}} />
  </AbsoluteFill>;
};
