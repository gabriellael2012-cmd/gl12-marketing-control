import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, cl, E, Grain, KText, lerp, P, Sc} from './UiKit';
import {CtaL, Disc, GlassTag, IN, LBg, NeonTag, Phone, useAdFonts} from './AdKit';

export const ADSTUDIOS_LEN = 1920;
const B = '#2F6BFF', CY = '#41D8FF', NAVY = '#060B24', BASE = '#F2F6FF', WARN = '#FF5A6A';
const A = [0, 3.2, 8, 11, 15, 19.5, 23.5, 27.5, 32];
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace';

/* perfil de Instagram desenhado (396×836). k: 0 = bagunçado, 1 = organizado */
const BAD = ['#cfcfcf', '#e8b86a', '#8c6d9c', '#6aa6c9', '#d9d3a0', '#b36a6a', '#7fa86a', '#e6e6e6', '#555', '#d98c5f', '#9cc', '#c0a'];
const Tile: React.FC<{i: number; good: boolean}> = ({i, good}) => {
  if (!good) return <div style={{width: '100%', height: '100%', background: BAD[i % BAD.length], position: 'relative', overflow: 'hidden'}}><div style={{position: 'absolute', left: (i * 17) % 60, top: (i * 29) % 70, width: 30 + (i * 13) % 50, height: 10 + (i * 7) % 20, background: 'rgba(0,0,0,.25)', transform: `rotate(${(i * 37) % 40 - 20}deg)`}} /><div style={{position: 'absolute', right: 8, bottom: 8, width: 26, height: 26, borderRadius: i % 2 ? 13 : 4, background: 'rgba(255,255,255,.6)'}} /></div>;
  const m = i % 4; const bg = [B, NAVY, '#EAF0FF', `linear-gradient(135deg, ${B}, ${CY})`][m];
  return <div style={{width: '100%', height: '100%', background: bg, position: 'relative', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 14, top: 18, width: 70, height: 9, borderRadius: 5, background: m === 2 ? B : '#fff'}} /><div style={{position: 'absolute', left: 14, top: 36, width: 46, height: 9, borderRadius: 5, background: m === 2 ? NAVY : 'rgba(255,255,255,.6)'}} />
    <div style={{position: 'absolute', right: 14, bottom: 14, width: 34, height: 34, borderRadius: 17, background: m === 2 ? B : m === 1 ? CY : '#fff', opacity: 0.9}} /></div>;
};
const Profile: React.FC<{k: number; stagger?: boolean}> = ({k, stagger}) => {
  const good = k >= 1 || (!stagger && k > 0.5);
  return <div style={{position: 'absolute', inset: 0, background: '#fff', fontFamily: IN}}>
    <div style={{height: 64}} />
    <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '8px 18px'}}>
      <div style={{width: 92, height: 92, borderRadius: '50%', background: k > 0.9 ? B : '#cfd2d8', border: k > 0.9 ? `4px solid ${CY}` : '4px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>{k > 0.9 ? <Img src={staticFile('ad3/g_white.png')} style={{width: 52}} /> : <div style={{fontSize: 34, color: '#fff', fontWeight: 800}}>?</div>}</div>
      <div style={{flex: 1, display: 'flex', justifyContent: 'space-around'}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 54, height: 34, borderRadius: 10, background: k > 0.9 ? '#EAF0FF' : '#ececec'}} />)}</div></div>
    <div style={{padding: '4px 18px'}}>
      <div style={{fontWeight: 800, fontSize: 19, color: k > 0.9 ? NAVY : '#b7b7bd'}}>{k > 0.9 ? 'Sua marca' : 'perfil'}</div>
      {k > 0.9 ? [0.8, 0.55].map((w, i) => <div key={i} style={{height: 11, width: `${w * 100}%`, borderRadius: 6, background: '#D9E3FF', marginTop: 8}} />) : [0.3, 0.7, 0.45].map((w, i) => <div key={i} style={{height: 10, width: `${w * 100}%`, borderRadius: 6, background: '#ececec', marginTop: 8, marginLeft: i * 12}} />)}</div>
    <div style={{display: 'flex', gap: 16, padding: '14px 18px 10px', height: 70}}>{k > 0.9 ? [0, 1, 2, 3].map((i) => <div key={i} style={{width: 52, height: 52, borderRadius: '50%', border: `3px solid ${B}`, background: '#EAF0FF'}} />) : null}</div>
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 3, padding: '0 0'}}>
      {Array.from({length: 12}).map((_, i) => { const kk = stagger ? cl(k * 16 - i * 1.1, 0, 1) : (good ? 1 : 0); const flip = kk > 0.5;
        return <div key={i} style={{height: 130, perspective: 600}}><div style={{width: '100%', height: '100%', transform: `rotateY(${(flip ? 1 - kk : kk) * 180}deg)`}}><Tile i={i} good={flip} /></div></div>; })}
    </div>
  </div>;
};

/* 1 — gancho */
const D1: React.FC<{t: number}> = ({t}) => <>
  <KText t={t} a={0.05} words={['Seu', 'cliente', 'achou', 'seu', 'Instagram.', 'E', 'agora?']} size={88} top={100} color={NAVY} hi={[5, 6]} hiColor={B} width={960} left={60} />
  <Phone cx={540} cy={915} s={1.4} rx={lerp(18, 4, E.out(cl(t / 1.2)))} ry={lerp(-30, -8, E.out(cl(t / 1.2))) + Math.sin(t * 1.4) * 2} rz={-1}><Profile k={0} /></Phone>
  <NeonTag x={600} y={470} text="último post: há meses" color={WARN} size={28} k={P(t, 1.5, 1.9, E.back)} style={{transform: `scale(${Math.min(1, P(t, 1.5, 1.9, E.back))}) rotate(4deg)`}} />
</>;

/* 2 — problema */
const D2: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a;
  const tags: [string, number, number, number][] = [['sem padrão', 20, 560, -5], ['sem constância', 600, 800, 4], ['sem identidade', 40, 1040, -3]];
  return <>
    <KText t={t} a={a + 0.05} words={['Um', 'perfil', 'abandonado', 'parece', 'uma', 'loja', 'fechada.']} size={80} top={100} color={NAVY} hi={[2]} hiColor={WARN} width={960} left={60} />
    <Phone cx={540} cy={960} s={1.18} rx={6} ry={-14 + Math.sin(lt * 1.3) * 6 + lt * 3} rz={2}><Profile k={0} /></Phone>
    {tags.map(([l, x, y, r], i) => { const k = P(lt, 0.5 + i * 0.6, 1.0 + i * 0.6, E.back); return <GlassTag key={l} x={x} y={y} text={l} color={NAVY} size={36} k={k} style={{transform: `scale(${Math.min(1, k)}) rotate(${r}deg)`, border: `2px solid ${WARN}`}} />; })}
  </>;
};

/* 3 — virada: a vitrine */
const D3: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const aw = E.out(cl((lt - 1.2) / 0.7)); const lit = P(lt, 2.0, 2.6);
  return <>
    <KText t={t} a={a + 0.05} words={['O', 'problema', 'não', 'é', 'o', 'seu', 'produto.']} size={92} top={110} color={NAVY} width={960} left={60} />
    <KText t={t} a={a + 1.2} words={['É', 'a', 'sua', 'vitrine.']} size={120} top={430} color={B} width={960} left={60} hi={[3]} hiColor={B} />
    <Abs style={{left: 190, top: 800, width: 700, height: 640, zIndex: 20, transform: `scale(${lerp(0.9, 1, E.out(cl(lt / 1)))})`}}>
      <div style={{position: 'absolute', left: 30, top: 140, width: 640, height: 480, borderRadius: 14, background: lit > 0 ? `linear-gradient(160deg, #fff, #DCE6FF)` : '#d8dbe3', border: `6px solid ${NAVY}`, boxShadow: lit > 0 ? `0 0 80px ${B}88` : 'none'}}>
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 40 + i * 190, top: 150, width: 150, height: 190, borderRadius: 18, background: `linear-gradient(150deg, ${[B, NAVY, CY][i]}, ${[ '#1B3DB8', '#1d2a66', B][i]})`, opacity: lit, transform: `translateY(${(1 - lit) * 30}px)`}} />)}
        <div style={{position: 'absolute', left: 40, right: 40, bottom: 30, height: 18, borderRadius: 9, background: NAVY, opacity: 0.12}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 70, width: 700, height: 150 * aw, overflow: 'hidden', transformOrigin: 'top'}}>
        <div style={{display: 'flex', width: 700, height: 130, borderRadius: '14px 14px 0 0', overflow: 'hidden'}}>{Array.from({length: 8}).map((_, i) => <div key={i} style={{flex: 1, background: i % 2 ? '#fff' : B}} />)}</div>
        <div style={{display: 'flex', width: 700}}>{Array.from({length: 8}).map((_, i) => <div key={i} style={{flex: 1, height: 36, borderRadius: '0 0 44px 44px', background: i % 2 ? '#fff' : B, boxShadow: '0 8px 14px rgba(0,0,0,.12)'}} />)}</div>
      </div>
    </Abs>
  </>;
};

/* 4 — planejamento */
const D4: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const days = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM']; const kinds = ['Reels', 'Carrossel', 'Story', 'Reels', 'Post', 'Reels', 'Story'];
  return <>
    <NeonTag x={60} y={120} text="01" color={CY} size={44} k={P(lt, 0.05, 0.4, E.back)} />
    <KText t={t} a={a + 0.1} words={['Planejamos', 'a', 'semana.']} size={104} top={240} color={NAVY} hi={[2]} hiColor={B} width={960} left={60} align="left" />
    <Abs style={{left: 60, top: 560, width: 960, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18, zIndex: 30}}>
      {days.map((d, i) => { const k = P(lt, 0.5 + i * 0.22, 0.95 + i * 0.22, E.back); const on = lt > 0.9 + i * 0.22;
        return <div key={d} style={{height: 230, borderRadius: 30, background: on ? `linear-gradient(160deg, ${B}, #1B3DB8)` : 'rgba(255,255,255,.8)', border: on ? 'none' : '2px solid #D5DEF5', boxShadow: '0 22px 40px -22px rgba(30,50,140,.5)', transform: `scale(${Math.min(1, k)}) translateY(${(1 - Math.min(1, k)) * 40}px)`, opacity: cl(k * 1.8), padding: 22, boxSizing: 'border-box', fontFamily: IN, color: on ? '#fff' : NAVY}}>
          <div style={{fontWeight: 800, fontSize: 28, letterSpacing: '0.1em'}}>{d}</div><div style={{marginTop: 20, fontWeight: 800, fontSize: 30, opacity: on ? 1 : 0.35}}>{kinds[i]}</div>
          <div style={{marginTop: 22, width: 44, height: 44, borderRadius: '50%', background: on ? CY : '#E4EAFA', color: NAVY, fontWeight: 900, fontSize: 28, textAlign: 'center', lineHeight: '44px'}}>{on ? '✓' : ''}</div></div>; })}
    </Abs>
  </>;
};

/* 5 — gravação e edição */
const D5: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const ph = cl((lt - 1.4) / 2.2); const blink = Math.floor(t * 2) % 2 === 0; const lock = P(lt, 0.8, 1.3, E.back);
  const clips: [number, number, number, string][] = [[0, 0, 0.3, B], [0, 0.32, 0.25, '#5B8CFF'], [0, 0.6, 0.38, B], [1, 0.1, 0.4, CY], [1, 0.55, 0.35, '#2BB6D8']];
  return <>
    <NeonTag x={60} y={120} text="02" color={CY} size={44} k={P(lt, 0.05, 0.4, E.back)} />
    <KText t={t} a={a + 0.1} words={['Gravamos', 'e', 'editamos.']} size={104} top={240} color={NAVY} hi={[2]} hiColor={B} width={960} left={60} align="left" />
    <div style={{position: 'absolute', left: 60, top: 560, width: 960, height: 520, borderRadius: 40, overflow: 'hidden', zIndex: 30, background: 'radial-gradient(circle at 55% 40%, #1B2B6B 0%, #0A1030 65%, #050816 100%)', boxShadow: '0 40px 80px -30px rgba(10,20,80,.6)', transform: `perspective(1600px) rotateY(${Math.sin(t * 0.9) * 3}deg)`}}>
      {[1, 2].map((i) => <Abs key={i} style={{left: 0, top: i * 173, width: 960, height: 2, background: 'rgba(255,255,255,.13)'}} />)}{[1, 2].map((i) => <Abs key={i} style={{left: i * 320, top: 0, width: 2, height: 520, background: 'rgba(255,255,255,.13)'}} />)}
      <Abs style={{left: 480 - lerp(150, 62, lock), top: 250 - lerp(150, 62, lock), width: lerp(300, 124, lock), height: lerp(300, 124, lock), border: `5px solid ${lock > 0.9 ? '#3DFF8B' : '#fff'}`, boxShadow: lock > 0.9 ? '0 0 26px #3DFF8B' : undefined, borderRadius: 8}} />
      <Abs style={{left: 44, top: 34, fontFamily: MONO, fontWeight: 800, fontSize: 30, color: '#fff'}}><span style={{color: '#FF3B4D', opacity: blink ? 1 : 0.15}}>● </span>REC 00:0{Math.floor(lt)}:{String(Math.floor((lt % 1) * 30)).padStart(2, '0')}</Abs>
      <Abs style={{right: 44, top: 38, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: '#fff'}}>4K · 60 fps</Abs>
    </div>
    <div style={{position: 'absolute', left: 60, top: 1120, width: 960, height: 330, borderRadius: 36, zIndex: 30, background: 'rgba(255,255,255,.85)', border: '2px solid #D5DEF5', boxShadow: '0 30px 60px -30px rgba(30,50,140,.45)', padding: 24, boxSizing: 'border-box', opacity: P(lt, 1.0, 1.5)}}>
      {[0, 1].map((tr) => <div key={tr} style={{position: 'relative', height: 74, margin: '0 0 14px', borderRadius: 14, background: '#EEF2FF'}}>{clips.filter((c) => c[0] === tr).map((c, i) => { const k = P(lt, 1.2 + i * 0.2 + tr * 0.1, 1.7 + i * 0.2 + tr * 0.1, E.back); return <div key={i} style={{position: 'absolute', left: c[1] * 880 + (1 - Math.min(1, k)) * 300, top: 6, width: c[2] * 880, height: 62, borderRadius: 12, background: c[3], opacity: cl(k * 2)}} />; })}</div>)}
      <div style={{height: 70, borderRadius: 14, background: '#EEF2FF', display: 'flex', alignItems: 'center', gap: 3, padding: '0 10px', overflow: 'hidden'}}>{Array.from({length: 80}).map((_, i) => <div key={i} style={{width: 6, flex: 'none', height: 8 + Math.abs(Math.sin(i * 0.5 + t * 4)) * 44, borderRadius: 3, background: B}} />)}</div>
      <Abs style={{left: 24 + ph * 880, top: 14, width: 4, height: 250, background: WARN, borderRadius: 2}} />
    </div>
  </>;
};

/* 6 — identidade */
const D6: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const k = cl((lt - 0.5) / 2.2);
  return <>
    <NeonTag x={60} y={120} text="03" color={CY} size={44} k={P(lt, 0.05, 0.4, E.back)} />
    <KText t={t} a={a + 0.1} words={['Organizamos', 'a', 'sua', 'identidade.']} size={96} top={240} color={NAVY} hi={[3]} hiColor={B} width={960} left={60} align="left" />
    <Phone cx={540} cy={1010} s={1.28} rx={4} ry={lerp(-18, -4, E.out(cl(lt / 2)))} rz={-1}><Profile k={k} stagger /></Phone>
    {[['paleta', 740, 640, B], ['tipografia', 40, 840, NAVY], ['padrão', 700, 1120, B]].map(([l, x, y, c], i) => <GlassTag key={l as string} x={x as number} y={y as number} text={l} color={c as string} size={34} k={P(lt, 1.0 + i * 0.5, 1.5 + i * 0.5, E.back)} />)}
  </>;
};

/* 7 — antes × depois */
const D7: React.FC<{t: number; a: number}> = ({t, a}) => { const lt = t - a; const k1 = E.out(cl(lt / 0.7)), k2 = E.out(cl((lt - 0.5) / 0.8));
  return <>
    <KText t={t} a={a + 0.05} words={['Mesma', 'empresa.', 'Outra', 'vitrine.']} size={96} top={110} color={NAVY} hi={[2, 3]} hiColor={B} width={960} left={60} />
    <div style={{opacity: 0.8 * k1, filter: 'saturate(.5)'}}><Phone cx={290} cy={1000} s={0.94} rx={4} ry={14} rz={-2} z={20}><Profile k={0} /></Phone></div>
    <Phone cx={760} cy={960 - (1 - k2) * 200} s={1.0} rx={4} ry={-12} rz={1.5} z={30}><Profile k={1} /></Phone>
    <GlassTag x={150} y={1450} text="ANTES" size={30} color={NAVY} k={P(lt, 0.8, 1.1, E.back)} />
    <NeonTag x={650} y={1450} text="DEPOIS" color={CY} size={30} k={P(lt, 1.3, 1.6, E.back)} />
  </>;
};

export const AdStudios: React.FC = () => {
  useAdFonts();
  const t = useCurrentFrame() / 60;
  return <AbsoluteFill style={{background: BASE, overflow: 'hidden'}}>
    <LBg t={t} base={BASE} c1="rgba(47,107,255,.26)" c2="rgba(65,216,255,.20)" dots="rgba(47,107,255,.10)" />
    <Sc t={t} a={A[0]} b={A[1]} id="s1" first><D1 t={t} /></Sc>
    <Sc t={t} a={A[1]} b={A[2]} id="s2"><D2 t={t} a={A[1]} /></Sc>
    <Sc t={t} a={A[2]} b={A[3]} id="s3"><D3 t={t} a={A[2]} /></Sc>
    <Sc t={t} a={A[3]} b={A[4]} id="s4"><D4 t={t} a={A[3]} /></Sc>
    <Sc t={t} a={A[4]} b={A[5]} id="s5"><D5 t={t} a={A[4]} /></Sc>
    <Sc t={t} a={A[5]} b={A[6]} id="s6"><D6 t={t} a={A[5]} /></Sc>
    <Sc t={t} a={A[6]} b={A[7]} id="s7"><D7 t={t} a={A[6]} /></Sc>
    <Sc t={t} a={A[7]} b={A[8] + 0.4} id="s8" last>
      <CtaL t={t} a={A[7] + 0.05} pressAt={A[7] + 2.3} callAt={A[7] + 2.9} handle="@gl12studios.tec" accent={B} ink={NAVY}
        logo={<div style={{width: 300, height: 300, borderRadius: 70, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 24px 70px ${B}88`}}><Img src={staticFile('ad3/g_white.png')} style={{width: 170}} /></div>}
        title="GL12 STUDIOS" sub="Sites · Edição · Redes · Gravação" callA="Comenta" callB="QUERO" />
      <Abs style={{left: 0, right: 0, top: 1250, textAlign: 'center', fontFamily: IN, fontWeight: 800, fontSize: 36, color: B, zIndex: 710, opacity: P(t, A[7] + 3.4, A[7] + 3.8)}}>Peça seu orçamento</Abs>
    </Sc>
    <Disc />
    <Grain />
    <AbsoluteFill style={{background: '#fff', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.18), P(t, 31.6, 32))}} />
  </AbsoluteFill>;
};
