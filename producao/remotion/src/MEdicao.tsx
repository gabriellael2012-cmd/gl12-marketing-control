import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './medicao.json';
import {Abs, Caption, clamp, Cta, E, lerp, P, SANS, Tags, TL} from './Story';
import {Backdrop, Grain, KText, Sc} from './UiKit';
import {GMark} from './Logos';
import {rnd} from './lib';

// Motion de quarta 16/12 — GL12 Studios · Edição de vídeo: 3 erros. Tudo ilustrativo, sem dados reais.
const tl = tlj as TL;
export const MEDICAO_LEN = Math.round(tl.total * 60);
const B = '#2F6BFF', B2 = '#7FA6FF', NAVY = '#060A1A', RED = '#FF4D5E', OK = '#35D07F';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };

const Badge: React.FC<{t: number; at: number; n: string; txt: string; color?: string}> = ({t, at, n, txt, color = B}) => { const k = P(t, at, at + 0.4, E.back);
  return <Abs style={{left: 0, right: 0, top: 175, display: 'flex', justifyContent: 'center', zIndex: 60, transform: `translateY(${(1 - Math.min(1, k)) * 30}px) scale(${lerp(0.9, 1, Math.min(1, k))})`, opacity: clamp(k * 2)}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 38px 16px 18px', borderRadius: 60, background: `${color}29`, border: `2px solid ${color}99`, fontFamily: SANS}}>
      <div style={{width: 62, height: 62, borderRadius: 31, background: color, color: '#fff', fontWeight: 900, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      <span style={{fontSize: 56, fontWeight: 900, color: '#fff', letterSpacing: '-0.03em'}}>{txt}</span></div></Abs>; };
const Note: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => <Abs style={{left: 0, right: 0, top, textAlign: 'center', fontSize: 22, fontWeight: 800, letterSpacing: '.14em', color: '#A9B8E6', fontFamily: SANS, zIndex: 40}}>{children}</Abs>;

/* celular simples, 9:16, com tela interna */
const Ph: React.FC<{x: number; y: number; w: number; rot?: number; k?: number; z?: number; children: React.ReactNode}> = ({x, y, w, rot = 0, k = 1, z = 20, children}) => <Abs style={{left: x, top: y, width: w, height: w * 1.9, borderRadius: w * 0.12, background: '#0b0d14', border: `${Math.max(4, w * 0.025)}px solid #1d2230`, boxShadow: '0 50px 100px rgba(0,0,0,.6), 0 0 0 2px #2b3142', overflow: 'hidden', transform: `rotate(${rot}deg) scale(${k})`, zIndex: z}}>{children}</Abs>;
const Fake: React.FC<{t: number; hue?: number; flat?: boolean}> = ({t, hue = 215, flat}) => <AbsoluteFill style={{background: flat ? 'linear-gradient(180deg,#4a4d55,#3b3d44)' : `linear-gradient(160deg,hsl(${hue},80%,42%),hsl(${hue + 40},70%,18%))`}}>
  <Abs style={{left: '30%', top: '22%', width: '40%', height: '22%', borderRadius: '50%', background: flat ? '#6a6d75' : 'rgba(255,255,255,.85)'}} />
  <Abs style={{left: '14%', top: '46%', width: '72%', height: '40%', borderRadius: '40% 40% 0 0', background: flat ? '#585b63' : 'rgba(255,255,255,.55)'}} />
</AbsoluteFill>;

/* 0 — gancho */
const Hook: React.FC<{t: number}> = ({t}) => { const k = P(t, 0.2, 0.8, E.back), st = P(t, W(0, 'amador') - 0.05, W(0, 'amador') + 0.25, E.back);
  return <>
    <Abs style={{left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 420, lineHeight: 1, letterSpacing: '-0.06em', color: '#fff', transform: `scale(${k})`, textShadow: `0 0 80px ${B}`}}>3</Abs>
    <Abs style={{left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: '.12em', color: B2, opacity: P(t, 0.5, 0.9)}}>ERROS DE EDIÇÃO</Abs>
    <Ph x={360} y={760} w={360} rot={-3} k={k}><Fake t={t} flat /></Ph>
    <Abs style={{left: 250, top: 1010, padding: '14px 40px', border: `8px solid ${RED}`, color: RED, borderRadius: 14, fontFamily: SANS, fontWeight: 900, fontSize: 90, letterSpacing: '.05em', transform: `rotate(-12deg) scale(${st * 1.0})`, opacity: st, zIndex: 40, background: 'rgba(6,10,26,.55)'}}>AMADOR</Abs>
  </>; };

/* 1 — áudio */
const Audio: React.FC<{t: number}> = ({t}) => { const a = L(1), gone = W(2, 'vai'); const bars = 34;
  return <>
    <Badge t={t} at={a} n="1" txt="O ÁUDIO" color={RED} />
    <Abs style={{left: 70, top: 520, width: 940, height: 360, display: 'flex', alignItems: 'center', gap: 8}}>
      {Array.from({length: bars}).map((_, i) => { const k = P(t, a + 0.2 + i * 0.015, a + 0.5 + i * 0.015, E.back);
        const noisy = 0.25 + 0.75 * rnd(i * 3.7 + Math.floor(t * 14)); const h = 360 * noisy * k;
        const clip = noisy > 0.9; return <div key={i} style={{flex: 1, height: h, borderRadius: 8, background: clip ? RED : '#7a8299', opacity: 0.9}} />; })}
    </Abs>
    <Note top={900}>ÁUDIO ABAFADO · CHIADO · VOLUME IRREGULAR</Note>
    <Abs style={{left: 0, right: 0, top: 1010, display: 'flex', justifyContent: 'center', gap: 22}}>
      {Array.from({length: 7}).map((_, i) => { const go = P(t, gone + i * 0.12, gone + 0.7 + i * 0.12, E.inq); const k = P(t, a + 1.2 + i * 0.07, a + 1.5 + i * 0.07, E.back);
        return <div key={i} style={{width: 92, height: 92, borderRadius: '50%', background: i % 2 ? B : B2, transform: `translateX(${go * 700}px) scale(${k})`, opacity: (1 - go) * clamp(k), boxShadow: '0 12px 30px rgba(0,0,0,.4)'}} />; })}
    </Abs>
    <Note top={1130}>{t > gone ? 'ESPECTADORES SAINDO' : 'ESPECTADORES'}</Note>
  </>; };

/* 2 — legenda */
const Legenda: React.FC<{t: number}> = ({t}) => { const a = L(3), mute = W(4, 'sem'), small = W(4, 'pequena');
  const m = P(t, mute - 0.1, mute + 0.3, E.back); const x = P(t, small + 0.9, small + 1.2, E.back);
  return <>
    <Badge t={t} at={a} n="2" txt="A LEGENDA" color={RED} />
    <Ph x={130} y={440} w={380} rot={-2} k={P(t, a + 0.1, a + 0.5, E.back)}><Fake t={t} /><Abs style={{left: 0, right: 0, bottom: '14%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 18, color: 'rgba(255,255,255,.8)'}}>legenda pequena</Abs></Ph>
    <Ph x={570} y={440} w={380} rot={2} k={P(t, a + 0.3, a + 0.7, E.back)}><Fake t={t} hue={260} /><Abs style={{left: 0, right: 0, bottom: '12%', textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 52, lineHeight: 1, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.6)'}}>LEGENDA <span style={{background: B, padding: '0 8px', borderRadius: 8}}>GRANDE</span></Abs></Ph>
    <Abs style={{left: 205, top: 440 + 380 * 1.9 + 24, width: 230, textAlign: 'center', fontSize: 34, fontWeight: 800, color: RED, fontFamily: SANS, opacity: x, transform: `scale(${x})`}}>✕ não segura</Abs>
    <Abs style={{left: 645, top: 440 + 380 * 1.9 + 24, width: 230, textAlign: 'center', fontSize: 34, fontWeight: 800, color: OK, fontFamily: SANS, opacity: P(t, small + 1.3, small + 1.6, E.back)}}>✓ destaca</Abs>
    <Abs style={{left: 465, top: 1245, width: 150, height: 150, borderRadius: '50%', background: '#161a2a', border: `5px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${m})`, zIndex: 60, boxShadow: '0 20px 60px rgba(0,0,0,.6)'}}>
      <svg width={84} height={84} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z" fill="#fff" /><path d="M22 9l-6 6M16 9l6 6" stroke={RED} strokeWidth={2.2} /></svg></Abs>
  </>; };

/* 3 — começo lento */
const Inicio: React.FC<{t: number}> = ({t}) => { const a = L(5), d = W(6, 'decidem'); const k = P(t, a + 0.2, a + 0.6, E.back);
  const prog = clamp((t - (a + 0.5)) / 2.2); const sec = Math.min(3, prog * 3);
  const pts = Array.from({length: 40}).map((_, i) => { const x = i / 39; const y = 1 - 0.86 * Math.pow(1 - x, 0.35) * (x < 0.12 ? 1 : 1) - 0.0; return [x, Math.min(1, Math.max(0.05, 1 - (1 - Math.exp(-x * 4.2)) * 0.9 + 0.0))]; });
  const draw = clamp((t - (d - 0.2)) / 1.6);
  const path = pts.slice(0, Math.max(2, Math.round(pts.length * draw))).map(([x, y], i) => `${i ? 'L' : 'M'}${(60 + x * 760).toFixed(1)} ${(40 + (1 - y) * 360 + 360 * (y - 1) * 0 + 0).toFixed(1)}`).join(' ');
  return <>
    <Badge t={t} at={a} n="3" txt="O COMEÇO LENTO" color={RED} />
    <Abs style={{left: 340, top: 420, width: 400, height: 400, transform: `scale(${k})`}}>
      <svg width={400} height={400} viewBox="0 0 400 400"><circle cx={200} cy={200} r={180} stroke="#1d2338" strokeWidth={22} fill="none" /><circle cx={200} cy={200} r={180} stroke={B} strokeWidth={22} fill="none" strokeLinecap="round" strokeDasharray={`${prog * 1130} 1130`} transform="rotate(-90 200 200)" /></svg>
      <Abs style={{left: 0, right: 0, top: 100, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 190, color: '#fff', letterSpacing: '-0.05em'}}>{sec.toFixed(0)}<span style={{fontSize: 80}}>s</span></Abs>
    </Abs>
    <Abs style={{left: 110, top: 900, width: 860, height: 440, background: '#0e1220', borderRadius: 28, border: '2px solid #222a42', opacity: P(t, d - 0.4, d, E.out), transform: `translateY(${(1 - P(t, d - 0.4, d)) * 40}px)`}}>
      <svg width={860} height={440} viewBox="0 0 860 440"><path d={path} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <line x1={60} y1={400} x2={820} y2={400} stroke="rgba(255,255,255,.25)" strokeWidth={3} />
        <line x1={250} y1={40} x2={250} y2={400} stroke={B2} strokeWidth={3} strokeDasharray="8 10" opacity={P(t, d + 0.6, d + 0.9)} /></svg>
      <Abs style={{left: 232, top: 8, fontFamily: SANS, fontWeight: 800, fontSize: 28, color: B2, opacity: P(t, d + 0.6, d + 0.9)}}>3s</Abs>
      <Abs style={{left: 30, top: 14, fontFamily: SANS, fontWeight: 800, fontSize: 24, color: '#A9B8E6', letterSpacing: '.1em'}}>ATENÇÃO DO PÚBLICO</Abs>
    </Abs>
    <Note top={1380}>ILUSTRAÇÃO · SEM DADOS REAIS</Note>
  </>; };

/* 4 — antes e depois */
const Depois: React.FC<{t: number}> = ({t}) => { const a = L(7); const wipe = P(t, a + 0.7, a + 1.7, E.io); const k = P(t, a + 0.05, a + 0.5, E.back);
  return <>
    <Abs style={{left: 0, right: 0, top: 190, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 70, letterSpacing: '-0.03em', color: '#fff', opacity: P(t, a, a + 0.4)}}>O mesmo vídeo.</Abs>
    <Ph x={290} y={330} w={500} k={k}>
      <Fake t={t} flat />
      <AbsoluteFill style={{clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`}}><Fake t={t} hue={225} />
        <Abs style={{left: 0, right: 0, bottom: '13%', textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 64, lineHeight: 1, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.6)'}}>PARECE <span style={{background: B, padding: '0 10px', borderRadius: 10}}>OUTRO</span></Abs>
      </AbsoluteFill>
      <Abs style={{left: `${wipe * 100}%`, top: 0, bottom: 0, width: 5, background: '#fff', boxShadow: `0 0 24px ${B}`, opacity: wipe > 0 && wipe < 1 ? 1 : 0}} />
      <Abs style={{left: 16, top: 16, fontFamily: SANS, fontWeight: 900, fontSize: 24, color: '#fff', background: 'rgba(0,0,0,.55)', padding: '6px 14px', borderRadius: 8}}>{wipe > 0.5 ? 'DEPOIS' : 'ANTES'}</Abs>
    </Ph>
    <Note top={1360}>ILUSTRAÇÃO</Note>
  </>; };

export const MEdicao: React.FC = () => {
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.1;
  const bgFor = (id: string) => <Backdrop t={t} base={NAVY} c1="rgba(47,107,255,.28)" c2="rgba(127,166,255,.14)" />;
  return <AbsoluteFill style={{background: NAVY, fontFamily: SANS}}>
    <Sc t={t} a={0} b={L(1) - 0.1} id="1" first>{bgFor('1')}<Hook t={t} /></Sc>
    <Sc t={t} a={L(1) - 0.1} b={L(3) - 0.1} id="2">{bgFor('2')}<Audio t={t} /></Sc>
    <Sc t={t} a={L(3) - 0.1} b={L(5) - 0.1} id="3">{bgFor('3')}<Legenda t={t} /></Sc>
    <Sc t={t} a={L(5) - 0.1} b={L(7) - 0.1} id="4">{bgFor('4')}<Inicio t={t} /></Sc>
    <Sc t={t} a={L(7) - 0.1} b={ctaA} id="5" last>{bgFor('5')}<Depois t={t} /></Sc>
    <Cta t={t} a={ctaA} pressAt={W(8, 'studios') + 0.3} callAt={W(8, 'comenta')} handle="@gl12studios.tec" accent={B} bg="#07090D"
      logo={<div style={{width: 300, height: 300, borderRadius: 70, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 90px ${B}88`}}><GMark size={190} /></div>}
      title="GL12 STUDIOS" sub="Sites · Edição · Redes sociais" callA="Comenta" callB="EDIÇÃO" />
    <Caption t={t} tl={tl} accent={B2} keys={['erros', 'amador', 'áudio', 'abafado', 'legenda', 'sem', 'som', 'começo', 'lento', 'segundos', 'decidem', 'fica', 'três', 'outro']} hide={[8]} until={ctaA} top={1450} />
    <Grain />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
