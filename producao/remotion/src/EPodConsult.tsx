import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import words from './podcons.json';
import {Abs, E, lerp, prog} from './lib';
import {Cta, SANS, Tags, useFonts} from './Story';
import {ConsLogo} from './Logos';

// Clipe de podcast para a GL12 Consulting: footage tratado + legenda + cortes de motion + cartão final.
// Tempos = tempos da fala (ElevenLabs Scribe). Trecho original 32,0 s – 66,0 s. Sem música.
const CLIP = 34.0, END = 3.7;
export const EPODCONS_LEN = Math.round((CLIP + END) * 60);
const R = '#E8322F', BK = '#0A0A0A', WH = '#FFFFFF';
const P = (t: number, a: number, b: number, e = E.out) => prog(t, a, b, e);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
type W = {w: string; s: number; e: number};
const WORDS = words as W[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-zà-ú]/g, '');

/* ---------- vídeo com punch-ins nos cortes ---------- */
const ZOOMS: [number, number][] = [[0, 1.0], [2.0, 1.12], [3.5, 1.0], [6.4, 1.13], [9.5, 1.0], [12.0, 1.12], [15.2, 1.0], [18.6, 1.14], [20.3, 1.0], [23.1, 1.12], [26.8, 1.0], [29.0, 1.14], [31.4, 1.06]];
const Footage: React.FC<{t: number}> = ({t}) => {
  let z = 1, a = 0; for (const [s, v] of ZOOMS) if (t >= s) { z = v; a = s; }
  const push = 1 + (t - a) * 0.012;
  const blurIn = t - a < 0.12 && a > 0 ? (0.12 - (t - a)) * 40 : 0;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${z * push})`, transformOrigin: '72% 34%', filter: blurIn > 0.3 ? `blur(${blurIn}px)` : undefined}}>
      <OffthreadVideo src={staticFile('pod/podvid.mp4')} muted style={{width: 1080, height: 1920}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(10,10,10,.5) 0%,rgba(10,10,10,0) 22%,rgba(10,10,10,0) 58%,rgba(10,10,10,.78) 100%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 60% 40%, transparent 55%, rgba(0,0,0,.35) 100%)'}} />
  </AbsoluteFill>;
};

/* ---------- legenda por frase, palavras-chave em vermelho ---------- */
const KEY = new Set(['propaganda', 'caos', 'câmara', 'debate', 'público', 'internet', 'padaria', 'população', 'transmissão', 'opinião', 'trabalhador', 'voto', 'empresário', 'ouvido', 'fair', 'process', 'estudo', 'mundo']);
type Chunk = {a: number; b: number; ws: W[]};
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = []; let cur: W[] = [];
  const flush = () => { if (cur.length) { out.push({a: cur[0].s, b: cur[cur.length - 1].e, ws: cur}); cur = []; } };
  WORDS.forEach((w, i) => {
    const gap = i ? w.s - WORDS[i - 1].e : 0;
    if (cur.length && (gap > 0.35 || cur.length >= 3 || /[.,?!"]$/.test(cur[cur.length - 1].w))) flush();
    cur.push(w);
  });
  flush();
  for (let i = 0; i < out.length; i++) { const nx = out[i + 1]; out[i].b = Math.min(nx ? nx.a : CLIP, out[i].b + 0.28); }
  return out;
})();
const Cap: React.FC<{t: number}> = ({t}) => {
  const c = CHUNKS.find((x) => t >= x.a - 0.04 && t < x.b); if (!c) return null;
  return <Abs style={{left: 50, right: 50, top: 1380, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 20px', zIndex: 60}}>
    {c.ws.map((w, i) => { const k = P(t, w.s - 0.02, w.s + 0.2, E.back); const key = KEY.has(norm(w.w)); const txt = w.w.replace(/["]/g, '').replace(/[.,?!]+$/, '');
      return <span key={i} style={{fontFamily: SANS, fontWeight: 900, fontSize: 92, letterSpacing: '-0.035em', color: WH, background: key ? R : 'transparent', padding: key ? '0 18px 6px' : '0', borderRadius: 14, display: 'inline-block', opacity: cl(k * 2), transform: `translateY(${(1 - Math.min(1, k)) * 22}px) scale(${0.9 + 0.1 * Math.min(1, k)})`, textShadow: key ? 'none' : '0 4px 28px rgba(0,0,0,.7)'}}>{txt}</span>; })}
  </Abs>;
};

/* ---------- etiqueta de seção + marca ---------- */
const SECS: [number, number, string][] = [[0.1, 5.95, '01 / A PROPOSTA'], [6.3, 19.9, '02 / O DEBATE PÚBLICO'], [20.2, 26.7, '03 / A POPULAÇÃO VOTA'], [26.8, CLIP, '04 / PROCESSO JUSTO']];
const Sec: React.FC<{t: number}> = ({t}) => { const s = SECS.find(([a, b]) => t >= a && t < b); if (!s) return null; const k = P(t, s[0], s[0] + 0.35) * (1 - P(t, s[1] - 0.2, s[1]));
  return <Abs style={{left: 0, right: 0, top: 190, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: '.14em', color: WH, opacity: k, zIndex: 70, textShadow: '0 2px 14px rgba(0,0,0,.6)'}}>
    <span style={{borderBottom: `4px solid ${R}`, paddingBottom: 8}}>{s[2]}</span></Abs>; };
const Bug: React.FC<{t: number}> = ({t}) => { const k = P(t, 0.2, 0.7) * (1 - P(t, CLIP - 0.2, CLIP));
  return <Abs style={{left: 56, top: 70, display: 'flex', alignItems: 'center', gap: 16, zIndex: 80, opacity: k}}>
    <div style={{borderRadius: 18, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,.4)'}}><ConsLogo size={78} /></div>
    <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: '.08em', color: WH, textShadow: '0 2px 12px rgba(0,0,0,.6)'}}>GL12 CONSULTING</span></Abs>; };

/* ---------- cortes de motion (tela cheia, a voz continua) ---------- */
const Cut: React.FC<{t: number; a: number; b: number; children: (lt: number) => React.ReactNode}> = ({t, a, b, children}) => {
  if (t < a || t > b + 0.3) return null;
  const k = P(t, a, a + 0.22, E.out), o = P(t, b, b + 0.28, E.inq);
  return <AbsoluteFill style={{zIndex: 20, background: BK, transform: `translateY(${(1 - k) * 100 + o * -100}px) scale(${1 + o * 0.04})`, opacity: k * (1 - o), overflow: 'hidden'}}>
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, rgba(232,50,47,.22), transparent 60%)`}} />
    {children(t - a)}
  </AbsoluteFill>;
};
const Title: React.FC<{lt: number; txt: string; sub?: string}> = ({lt, txt, sub}) => <>
  <Abs style={{left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 104, letterSpacing: '-0.04em', color: WH, opacity: P(lt, 0.05, 0.35), transform: `translateY(${(1 - P(lt, 0.05, 0.35)) * 24}px)`}}>{txt}</Abs>
  {sub && <Abs style={{left: 0, right: 0, top: 460, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 36, letterSpacing: '.06em', color: 'rgba(255,255,255,.65)', opacity: P(lt, 0.2, 0.5)}}>{sub}</Abs>}
</>;

// A: câmara (mesa redonda)
const Camara: React.FC<{lt: number}> = ({lt}) => <>
  <Title lt={lt} txt="Chamar a galera" sub="TODOS À MESA" />
  <Abs style={{left: 290, top: 700, width: 500, height: 500, borderRadius: '50%', background: '#161616', border: `6px solid ${R}`, boxShadow: '0 40px 80px rgba(0,0,0,.6)', transform: `scale(${P(lt, 0.1, 0.5, E.back)})`}} />
  {Array.from({length: 8}).map((_, i) => { const an = (i / 8) * Math.PI * 2 - Math.PI / 2; const k = P(lt, 0.35 + i * 0.1, 0.65 + i * 0.1, E.back);
    return <Abs key={i} style={{left: 540 + Math.cos(an) * 350 - 46, top: 950 + Math.sin(an) * 350 - 46, width: 92, height: 92, borderRadius: '50%', background: i % 3 === 0 ? R : WH, transform: `scale(${k})`, boxShadow: '0 10px 24px rgba(0,0,0,.5)'}} />; })}
  <Abs style={{left: 290, top: 700, width: 500, height: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 60, letterSpacing: '.1em', color: WH, opacity: P(lt, 0.6, 0.9)}}>CÂMARA</Abs>
</>;
// B: debate na internet
const Debate: React.FC<{lt: number}> = ({lt}) => <>
  <Title lt={lt} txt="Debate público" sub="NA INTERNET" />
  <Abs style={{left: 100, top: 620, width: 880, height: 720, background: '#161616', borderRadius: 28, border: '2px solid #2a2a2a', overflow: 'hidden', transform: `scale(${P(lt, 0.1, 0.5, E.back)})`}}>
    <div style={{height: 70, background: '#202020', display: 'flex', alignItems: 'center', gap: 10, padding: '0 24px'}}>{[R, '#fff', '#555'].map((c, i) => <div key={i} style={{width: 18, height: 18, borderRadius: '50%', background: c}} />)}
      <div style={{marginLeft: 'auto', background: R, color: WH, fontFamily: SANS, fontWeight: 900, fontSize: 24, padding: '6px 18px', borderRadius: 8, opacity: Math.floor(lt * 3) % 2 ? 1 : 0.55}}>● AO VIVO</div></div>
    {[0, 1, 2, 3, 4].map((i) => { const k = P(lt, 0.4 + i * 0.22, 0.7 + i * 0.22, E.back); return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, margin: '22px 28px', opacity: k, transform: `translateX(${(1 - k) * -40}px)`}}>
      <div style={{width: 62, height: 62, borderRadius: '50%', background: i % 2 ? R : '#fff'}} /><div style={{flex: 1}}><div style={{height: 16, width: `${60 + (i * 13) % 35}%`, background: '#3a3a3a', borderRadius: 8}} /><div style={{height: 14, width: `${30 + (i * 17) % 40}%`, background: '#2a2a2a', borderRadius: 8, marginTop: 10}} /></div></div>; })}
  </Abs>
</>;
// C: argumentos da população
const Chips: React.FC<{lt: number}> = ({lt}) => { const items: [string, number][] = [['A POPULAÇÃO', 0.0], ['DONO DE PADARIA', 1.2], ['ETC.', 1.84]];
  return <>
    <Title lt={lt} txt="Todos os argumentos" />
    {items.map(([c, at], i) => { const k = P(lt, at, at + 0.3, E.back); return <Abs key={i} style={{left: 90 + (i % 2) * 70, top: 640 + i * 170, padding: '24px 50px', background: i === 1 ? R : WH, color: i === 1 ? WH : BK, fontFamily: SANS, fontWeight: 900, fontSize: 64, letterSpacing: '-0.02em', borderRadius: 24, transform: `scale(${k}) rotate(${(i - 1) * 2}deg)`, transformOrigin: '0 50%', boxShadow: '0 24px 50px rgba(0,0,0,.5)'}}>{c}</Abs>; })}
  </>; };
// D: transmissão ao vivo
const Live: React.FC<{lt: number}> = ({lt}) => <>
  <Title lt={lt} txt="Transmitir tudo" />
  <Abs style={{left: 120, top: 620, width: 840, height: 560, border: `5px solid ${WH}`, borderRadius: 24, transform: `scale(${P(lt, 0.1, 0.45, E.back)})`}}>
    {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => <div key={i} style={{position: 'absolute', [x ? 'right' : 'left']: 22, [y ? 'bottom' : 'top']: 22, width: 46, height: 46, borderTop: y ? 'none' : `6px solid ${R}`, borderBottom: y ? `6px solid ${R}` : 'none', borderLeft: x ? 'none' : `6px solid ${R}`, borderRight: x ? `6px solid ${R}` : 'none'} as React.CSSProperties} />)}
    <div style={{position: 'absolute', left: 60, top: 54, display: 'flex', alignItems: 'center', gap: 16, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: WH}}>
      <div style={{width: 28, height: 28, borderRadius: '50%', background: R, opacity: Math.floor(lt * 3) % 2 ? 1 : 0.25}} />AO VIVO</div>
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{width: 0, height: 0, borderTop: '70px solid transparent', borderBottom: '70px solid transparent', borderLeft: `120px solid ${WH}`, opacity: 0.9}} /></div>
  </Abs>
</>;
// E: o voto (ilustração, sem números)
const Voto: React.FC<{lt: number}> = ({lt}) => <>
  <Title lt={lt} txt="O voto" sub="ILUSTRAÇÃO · SEM DADOS" />
  {[['TRABALHADORES', 480, R], ['EMPRESÁRIOS', 140, WH]].map(([n, h, c], i) => { const k = P(lt, 0.3 + i * 0.25, 1.0 + i * 0.25, E.out);
    return <React.Fragment key={i}>
      <Abs style={{left: 190 + i * 400, top: 1130 - (h as number) * k, width: 300, height: (h as number) * k, background: c as string, borderRadius: '20px 20px 0 0', boxShadow: '0 20px 50px rgba(0,0,0,.5)'}} />
      <Abs style={{left: 150 + i * 400, top: 1160, width: 380, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: '.06em', color: WH, opacity: P(lt, 0.3, 0.6)}}>{n}</Abs>
    </React.Fragment>; })}
  <Abs style={{left: 80, top: 1130, width: 920, height: 4, background: 'rgba(255,255,255,.3)'}} />
</>;
// F: empresário ouvido
const Ouvido: React.FC<{lt: number}> = ({lt}) => { const k = P(lt, 0.2, 0.6, E.back), ck = P(lt, 0.7, 1.0, E.back);
  return <>
    <Title lt={lt} txt="Ele se sente ouvido" />
    <Abs style={{left: 140, top: 700, width: 800, padding: '50px 60px', background: WH, borderRadius: '40px 40px 40px 8px', fontFamily: SANS, fontWeight: 900, fontSize: 96, letterSpacing: '-0.03em', color: BK, transform: `scale(${k})`, transformOrigin: '0 100%', boxShadow: '0 40px 90px rgba(0,0,0,.55)'}}>Fui ouvido.</Abs>
    <Abs style={{left: 790, top: 640, width: 150, height: 150, borderRadius: '50%', background: R, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${ck})`, boxShadow: '0 16px 40px rgba(232,50,47,.5)'}}>
      <svg width={90} height={90} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></Abs>
  </>; };
// G: fair process
const Fair: React.FC<{lt: number}> = ({lt}) => { const k = P(lt, 0.05, 0.4, E.back);
  return <AbsoluteFill style={{background: R}}>
    <Abs style={{left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 190, lineHeight: 0.92, letterSpacing: '-0.05em', color: WH, transform: `scale(${0.8 + 0.2 * k})`, opacity: cl(k * 2)}}>FAIR<br />PROCESS</Abs>
    <Abs style={{left: 0, right: 0, top: 1060, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: '.12em', color: 'rgba(255,255,255,.85)', opacity: P(lt, 0.5, 0.9)}}>ESTUDADO NO MUNDO INTEIRO</Abs>
  </AbsoluteFill>; };

/* ---------- composição ---------- */
export const EPodConsult: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ca = CLIP + 0.0;
  return <AbsoluteFill style={{background: BK, fontFamily: SANS}}>
    <Footage t={t} />
    <Cut t={t} a={3.55} b={5.6}>{(lt) => <Camara lt={lt} />}</Cut>
    <Cut t={t} a={7.0} b={8.9}>{(lt) => <Debate lt={lt} />}</Cut>
    <Cut t={t} a={14.4} b={16.1}>{(lt) => <Chips lt={lt} />}</Cut>
    <Cut t={t} a={18.75} b={20.25}>{(lt) => <Live lt={lt} />}</Cut>
    <Cut t={t} a={23.4} b={25.9}>{(lt) => <Voto lt={lt} />}</Cut>
    <Cut t={t} a={27.5} b={29.0}>{(lt) => <Ouvido lt={lt} />}</Cut>
    <Cut t={t} a={31.55} b={CLIP}>{(lt) => <Fair lt={lt} />}</Cut>
    {t < CLIP + 0.3 && <><Sec t={t} /><Bug t={t} /><Cap t={t} /></>}
    <Cta t={t} a={ca} pressAt={ca + 2.05} callAt={ca + 2.6} handle="@gl12.consulting" accent={R} bg={BK} logo={<ConsLogo size={300} />} title="GL12 Consulting" sub="CRMs, planilhas e consultoria" callA="" callB="" />
    <Tags t={t} total={CLIP + END} />
  </AbsoluteFill>;
};
