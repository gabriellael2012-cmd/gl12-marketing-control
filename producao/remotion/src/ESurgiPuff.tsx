import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog} from './lib';

// Edição do vídeo do puff SurgiLar no estilo de referência (@amanda.producer):
// legenda fina no centro, etiqueta de seção no topo, @ fixo, cards em degradê, tiles 1-2-3, tela preta com texto em degradê.
// Tempos = tempos da fala (transcrição ElevenLabs Scribe). Sem preço, sem música.
export const ESURGI_LEN = Math.round(31.8 * 60);
const P = (t: number, a: number, b: number, e = E.out) => prog(t, a, b, e);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const THIN = '"Inter Display","Inter",Helvetica,Arial,sans-serif';
const BLUE = '#2456E8', GOLD = '#E9C27A', CREAM = '#FFF6E6';
const CTA_A = 28.55;

/* ---------- vídeo com punch-ins nos cortes ---------- */
const ZOOMS: [number, number][] = [[0, 1.0], [1.7, 1.1], [3.33, 1.0], [5.14, 1.12], [7.63, 1.0], [10.22, 1.1], [14.27, 1.0], [15.77, 1.0], [18.37, 1.0], [19.92, 1.12], [24.13, 1.0], [26.1, 1.1], [27.36, 1.0]];
const Footage: React.FC<{t: number}> = ({t}) => {
  let z = 1, a = 0; for (const [s, v] of ZOOMS) if (t >= s) { z = v; a = s; }
  const push = 1 + (t - a) * 0.012; // empurrão lento dentro de cada plano
  const blurIn = t - a < 0.12 && a > 0 ? (0.12 - (t - a)) * 40 : 0;
  return <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${z * push})`, transformOrigin: '50% 38%', filter: blurIn > 0.3 ? `blur(${blurIn}px)` : undefined}}>
      <OffthreadVideo src={staticFile('edit/raw_grade.mp4')} muted style={{width: 1080, height: 1920}} />
    </AbsoluteFill>
  </AbsoluteFill>;
};

/* ---------- legenda fina, frase a frase ---------- */
const CAPS: [number, number, string][] = [
  [0.18, 0.68, 'sabe qual é'], [0.68, 1.7, 'o verdadeiro'], [1.7, 2.45, 'diferencial'],
  [3.54, 4.34, 'trabalhamos com'], [4.34, 5.78, 'o melhor tecido'], [5.78, 6.72, 'da atualidade'], [6.72, 7.6, 'para puffs.'],
  [9.46, 10.22, 'trazendo uma'], [10.22, 11.3, 'comodidade'], [11.3, 12.7, 'incrível.'],
  [12.82, 14.2, 'costura reforçada'], [14.26, 15.28, 'e no quesito'], [15.28, 15.82, 'preço,'], [15.82, 16.4, 'temos o melhor'],
  [18.54, 19.06, 'e o melhor'], [19.06, 19.92, 'de tudo isso:'], [19.92, 20.54, 'prático,'], [20.54, 21.02, 'você pode levar'],
  [24.08, 24.7, 'quando é pra escolher'],
];
const Cap: React.FC<{t: number}> = ({t}) => {
  const c = CAPS.find(([a, b]) => t >= a - 0.04 && t < b + 0.04); if (!c) return null;
  const [a] = c; const words = c[2].split(' ');
  return <Abs style={{left: 60, right: 60, top: 1010, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 22px', zIndex: 50}}>
    {words.map((w, i) => { const k = P(t, a + i * 0.06, a + i * 0.06 + 0.28, E.out);
      return <span key={i} style={{fontFamily: THIN, fontWeight: 300, fontSize: 92, letterSpacing: '-0.06em', color: CREAM, opacity: k, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined, transform: `translateY(${(1 - k) * 18}px)`, textShadow: '0 4px 30px rgba(0,0,0,.45)', display: 'inline-block'}}>{w}</span>; })}
  </Abs>;
};

/* ---------- etiqueta de seção + @ fixo ---------- */
const SECS: [number, number, string][] = [[0.1, 3.4, '01 / DIFERENCIAL'], [3.5, 12.7, '02 / MATERIAL'], [12.75, 14.2, '03 / ACABAMENTO'], [14.26, 18.45, '04 / CUSTO-BENEFÍCIO'], [18.5, 22.75, '05 / PRATICIDADE'], [24.05, 27.3, 'RESUMO']];
const Sec: React.FC<{t: number}> = ({t}) => { const s = SECS.find(([a, b]) => t >= a && t < b); if (!s) return null; const k = P(t, s[0], s[0] + 0.35) * (1 - P(t, s[1] - 0.2, s[1]));
  return <Abs style={{left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: THIN, fontWeight: 300, fontSize: 30, letterSpacing: '.08em', color: 'rgba(255,246,230,.82)', opacity: k, zIndex: 50, textShadow: '0 2px 14px rgba(0,0,0,.4)'}}>{s[2]}</Abs>; };
const IgIcon: React.FC<{s: number; c?: string}> = ({s, c = '#fff'}) => <svg width={s} height={s} viewBox="0 0 24 24"><rect x={2.5} y={2.5} width={19} height={19} rx={5.5} stroke={c} strokeWidth={1.8} fill="none" /><circle cx={12} cy={12} r={4.4} stroke={c} strokeWidth={1.8} fill="none" /><circle cx={17.4} cy={6.6} r={1.2} fill={c} /></svg>;
const Handle: React.FC<{t: number; dim: number}> = ({t, dim}) => <Abs style={{right: 60, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, zIndex: 50, opacity: (1 - dim) * P(t, 0.2, 0.6)}}>
  <IgIcon s={58} /><span style={{fontFamily: '"Inter",sans-serif', fontWeight: 600, fontSize: 28, color: '#fff', letterSpacing: '.02em', transform: 'scaleX(.86)', transformOrigin: '100% 50%', textShadow: '0 2px 10px rgba(0,0,0,.4)'}}>@SURGILAR</span></Abs>;

/* ---------- P U F F → logo ---------- */
const PuffTiles: React.FC<{t: number}> = ({t}) => { const a = 2.42, sw = 2.78; if (t < a || t > 3.55) return null;
  const out = P(t, sw, sw + 0.3, E.io); const lo = P(t, sw + 0.15, sw + 0.55, E.back); const fin = 1 - P(t, 3.3, 3.55);
  return <>
    <Abs style={{left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', gap: 18, zIndex: 40, opacity: fin}}>
      {'PUFF'.split('').map((c, i) => { const k = P(t, a + i * 0.06, a + i * 0.06 + 0.32, E.back);
        return <div key={i} style={{width: 170, height: 230, borderRadius: 34, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: THIN, fontWeight: 300, fontSize: 130, color: BLUE, boxShadow: '0 30px 60px rgba(0,0,0,.25)', transform: `translateY(${(1 - Math.min(1, k)) * 60 - out * 40}px) scale(${Math.max(0, Math.min(1.05, k)) * (1 - out * 0.3)}) rotateY(${out * 90}deg)`, opacity: 1 - out}}>{c}</div>; })}
    </Abs>
    {t > sw && <Abs style={{left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center', zIndex: 41, opacity: fin}}>
      <div style={{padding: '36px 56px', borderRadius: 50, background: 'rgba(255,246,230,.92)', boxShadow: '0 30px 70px rgba(0,0,0,.3)', transform: `scale(${Math.max(0, lo)})`}}><Img src={staticFile('edit/surgilar_logo.png')} style={{width: 560, display: 'block'}} /></div></Abs>}
  </>; };

/* ---------- foto em card de vidro ---------- */
const PhotoCard: React.FC<{t: number; a: number; b: number; src: string; chip: string; full?: boolean}> = ({t, a, b, src, chip, full}) => { if (t < a || t > b) return null;
  const k = P(t, a, a + 0.35, E.out), o = P(t, b - 0.25, b, E.inq); const z = lerp(1.04, 1.16, (t - a) / (b - a));
  const w = full ? 1080 : 780, h = full ? 1920 : 1080, x = (1080 - w) / 2, y = full ? 0 : 330;
  return <>
    <Abs style={{left: x, top: y, width: w, height: h, borderRadius: full ? 0 : 44, overflow: 'hidden', zIndex: 30, opacity: k * (1 - o), transform: `translateY(${(1 - k) * 60 - o * 40}px) scale(${lerp(0.94, 1, k)})`, filter: k < 1 || o > 0 ? `blur(${(1 - k) * 14 + o * 14}px)` : undefined, boxShadow: full ? undefined : '0 40px 90px rgba(0,0,0,.45)', border: full ? undefined : '2px solid rgba(255,255,255,.35)'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
      {full && <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.25), transparent 30%, transparent 60%, rgba(0,0,0,.45))'}} />}
    </Abs>
    <Abs style={{left: 0, right: 0, top: full ? 1010 : y + h - 60, display: 'flex', justifyContent: 'center', zIndex: 52, opacity: P(t, a + 0.2, a + 0.5) * (1 - o)}}>
      {full ? <span style={{fontFamily: THIN, fontWeight: 300, fontSize: 92, letterSpacing: '-0.06em', color: CREAM, textShadow: '0 4px 30px rgba(0,0,0,.5)'}}>{chip}</span>
        : <div style={{padding: '22px 40px', borderRadius: 60, background: `linear-gradient(120deg, ${GOLD}, ${CREAM})`, fontFamily: THIN, fontWeight: 400, fontSize: 44, letterSpacing: '-0.03em', color: '#3A2A1C', boxShadow: '0 20px 40px rgba(0,0,0,.3)'}}>{chip}</div>}
    </Abs>
  </>; };

/* ---------- 400 L ---------- */
const Litros: React.FC<{t: number}> = ({t}) => { const a = 7.9, b = 9.5; if (t < a || t > b + 0.3) return null;
  const k = P(t, a, a + 0.45, E.back), o = P(t, b, b + 0.3, E.inq); const n = Math.round(400 * E.out(cl((t - 8.04) / 0.9)));
  return <Abs style={{left: 150, top: 640, width: 780, height: 560, borderRadius: 64, zIndex: 40, background: `linear-gradient(135deg, ${GOLD} 0%, #F7E3B5 45%, #9CC3FF 100%)`, boxShadow: '0 40px 90px rgba(0,0,0,.35), inset 0 2px 0 rgba(255,255,255,.6)', transform: `scale(${Math.max(0, Math.min(1.03, k)) * (1 - o * 0.1)})`, opacity: 1 - o, filter: o > 0 ? `blur(${o * 12}px)` : undefined, padding: 46, boxSizing: 'border-box', fontFamily: THIN, color: '#2A2018'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 500, letterSpacing: '.12em', opacity: 0.75}}><span>VOLUME</span><span>01 /</span></div>
    <div style={{fontSize: 280, fontWeight: 300, letterSpacing: '-0.07em', lineHeight: 1, marginTop: 40, fontVariantNumeric: 'tabular-nums', filter: t < 8.9 ? `blur(${(1 - cl((t - 8.04) / 0.9)) * 3}px)` : undefined}}>{n}<span style={{fontSize: 140, marginLeft: 10}}>L</span></div>
    <div style={{fontSize: 40, fontWeight: 300, letterSpacing: '-0.03em', marginTop: 6}}>quatrocentos litros</div>
  </Abs>; };

/* ---------- gráfico custo-benefício ---------- */
const Chart: React.FC<{t: number}> = ({t}) => { const a = 16.3, b = 18.4; if (t < a || t > b + 0.3) return null;
  const k = P(t, a, a + 0.45, E.back), o = P(t, b, b + 0.3, E.inq); const d = cl((t - a - 0.25) / 1.1);
  const pts = Array.from({length: 40}).map((_, i) => { const x = i / 39; const y = 0.75 - 0.2 * Math.sin(x * 3.2) * (1 - x) - 0.55 * Math.pow(x, 2.2); return [40 + x * 620, 40 + y * 300]; });
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return <Abs style={{left: 150, top: 600, width: 780, height: 520, zIndex: 40, transform: `scale(${Math.max(0, Math.min(1.03, k))})`, opacity: 1 - o, filter: o > 0 ? `blur(${o * 12}px)` : undefined}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 60, background: `linear-gradient(140deg, ${BLUE} 0%, #4FA3FF 45%, ${GOLD} 100%)`, boxShadow: '0 40px 90px rgba(0,0,0,.35)'}}>
      <svg width={780} height={440} style={{position: 'absolute', left: 40, top: 60}}>
        {[0, 1, 2, 3].map((i) => <line key={i} x1={40} x2={660} y1={70 + i * 80} y2={70 + i * 80} stroke="rgba(255,255,255,.35)" strokeDasharray="6 8" strokeWidth={2} />)}
        <path d={path} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
      </svg>
    </div>
    <div style={{position: 'absolute', right: -20, top: -40, padding: '20px 34px', borderRadius: 40, background: CREAM, color: '#2A2018', fontFamily: THIN, fontSize: 42, fontWeight: 400, letterSpacing: '-0.03em', boxShadow: '0 20px 40px rgba(0,0,0,.3)', transform: `scale(${Math.max(0, P(t, a + 0.9, a + 1.3, E.back))})`, transformOrigin: '100% 100%'}}>custo-benefício</div>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: -110, textAlign: 'center', fontFamily: THIN, fontWeight: 300, fontSize: 84, letterSpacing: '-0.06em', color: CREAM, textShadow: '0 4px 30px rgba(0,0,0,.5)', opacity: P(t, 17.82, 18.0)}}>pra você.</div>
  </Abs>; };

/* ---------- montagem de ambientes ---------- */
const AMB: [string, string][] = [['edit/f3.jpg', 'na cafeteria'], ['edit/f2.jpg', 'no jardim'], ['edit/f4.jpg', 'na área externa'], ['edit/f6.jpg', 'onde você quiser']];
const Ambientes: React.FC<{t: number}> = ({t}) => { const a = 21.0, step = 0.45; if (t < a || t > a + step * 4) return null;
  const i = Math.min(3, Math.floor((t - a) / step)); const lt = t - a - i * step; const k = P(lt, 0, 0.16, E.out);
  const [src, chip] = AMB[i];
  return <AbsoluteFill style={{zIndex: 30}}>
    <AbsoluteFill style={{overflow: 'hidden', transform: `translateX(${(1 - k) * 260}px)`, filter: k < 1 ? `blur(${(1 - k) * 18}px)` : undefined}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + lt * 0.15})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.2), transparent 30%, transparent 62%, rgba(0,0,0,.45))'}} />
    </AbsoluteFill>
    <Abs style={{left: 0, right: 0, top: 1010, textAlign: 'center', fontFamily: THIN, fontWeight: 300, fontSize: 92, letterSpacing: '-0.06em', color: CREAM, textShadow: '0 4px 30px rgba(0,0,0,.5)'}}>{chip}</Abs>
  </AbsoluteFill>; };

/* ---------- tela preta: puff não é tudo igual ---------- */
const Black: React.FC<{t: number}> = ({t}) => { const a = 22.8, b = 24.05; if (t < a || t > b) return null;
  const k = P(t, a, a + 0.12);
  const line = (txt: string, at: number) => <div style={{display: 'flex', justifyContent: 'center'}}>{txt.split('').map((c, i) => { const q = P(t, at + i * 0.018, at + i * 0.018 + 0.3); return <span key={i} style={{display: 'inline-block', opacity: q, filter: q < 1 ? `blur(${(1 - q) * 8}px)` : undefined, whiteSpace: 'pre'}}>{c}</span>; })}</div>;
  return <AbsoluteFill style={{background: '#000', opacity: k, zIndex: 60}}>
    <Abs style={{left: 0, right: 0, top: 790, fontFamily: THIN, fontWeight: 300, fontSize: 132, letterSpacing: '-0.06em', lineHeight: 0.95, background: `linear-gradient(90deg, ${GOLD}, #F7E3B5 40%, #7FB0FF)`, WebkitBackgroundClip: 'text', color: 'transparent', backgroundClip: 'text'}}>
      {line('puff não é', a + 0.05)}{line('tudo igual', 23.5)}
    </Abs>
    <Abs style={{left: 170, top: 1150, display: 'flex', flexDirection: 'column', gap: 10, opacity: 0.8}}><IgIcon s={48} /><span style={{fontFamily: '"Inter",sans-serif', fontWeight: 600, fontSize: 26, color: '#fff', transform: 'scaleX(.86)', transformOrigin: '0 50%'}}>@SURGILAR</span></Abs>
  </AbsoluteFill>; };

/* ---------- 1 2 3 ---------- */
const TRI: [number, string][] = [[24.74, 'conforto'], [25.32, 'praticidade'], [26.1, 'custo-benefício']];
const Tiles: React.FC<{t: number}> = ({t}) => { if (t < 24.6 || t > 27.75) return null; const out = P(t, 27.3, 27.6, E.io);
  const cur = [...TRI].reverse().find(([s]) => t >= s);
  return <>
    <Abs style={{left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', gap: 20, zIndex: 40}}>
      {TRI.map(([s], i) => { const k = P(t, s - 0.05, s + 0.3, E.back); const on = cur && cur[0] === s;
        return <div key={i} style={{position: 'relative', width: 200, height: 250, borderRadius: 44, background: on ? `linear-gradient(150deg, #FFE7A8, ${GOLD})` : 'linear-gradient(150deg, rgba(255,231,168,.55), rgba(233,194,122,.45))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: THIN, fontWeight: 300, fontSize: 150, color: on ? '#3A2A1C' : 'rgba(58,42,28,.55)', transform: `scale(${Math.max(0, Math.min(1.05, k)) * (1 - out)}) translateY(${out * -60}px)`, boxShadow: '0 30px 60px rgba(0,0,0,.25)', overflow: 'hidden'}}>
          {i + 1}<div style={{position: 'absolute', left: -20, right: -20, top: '50%', height: 2, background: 'rgba(58,42,28,.25)', transform: 'rotate(-52deg)'}} /></div>; })}
    </Abs>
    {cur && t < 27.3 && (() => { const q = P(t, cur[0], cur[0] + 0.25); return <Abs style={{left: 0, right: 0, top: 1010, textAlign: 'center', fontFamily: THIN, fontWeight: 300, fontSize: 104, letterSpacing: '-0.06em', color: CREAM, opacity: q, filter: q < 1 ? `blur(${(1 - q) * 10}px)` : undefined, textShadow: '0 4px 30px rgba(0,0,0,.5)', zIndex: 50}}>{cur[1]}</Abs>; })()}
    {t > 27.3 && <Abs style={{left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', zIndex: 41}}>
      <div style={{padding: '40px 64px', borderRadius: 56, background: 'rgba(255,246,230,.93)', boxShadow: '0 30px 70px rgba(0,0,0,.3)', transform: `scale(${Math.max(0, P(t, 27.36, 27.8, E.back))})`}}><Img src={staticFile('edit/surgilar_logo.png')} style={{width: 600, display: 'block'}} /></div></Abs>}
  </>; };

/* ---------- CTA: busca @surgilar → Seguindo + chame no direct ---------- */
const Cta: React.FC<{t: number}> = ({t}) => { if (t < CTA_A) return null;
  const k = P(t, CTA_A, CTA_A + 0.4, E.io); const h = '@surgilar'; const n = Math.floor(h.length * cl((t - CTA_A - 0.35) / 0.8)); const press = 29.75; const done = t > press + 0.12;
  return <AbsoluteFill style={{zIndex: 70}}>
    <AbsoluteFill style={{background: 'rgba(10,8,6,.55)', backdropFilter: `blur(${k * 18}px)`, opacity: k}} />
    <Abs style={{left: 0, right: 0, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
      <div style={{padding: '34px 54px', borderRadius: 50, background: 'rgba(255,246,230,.95)'}}><Img src={staticFile('edit/surgilar_logo.png')} style={{width: 520, display: 'block'}} /></div>
      <div style={{marginTop: 60, width: 820, height: 120, borderRadius: 60, background: 'rgba(255,255,255,.14)', border: '1.5px solid rgba(255,255,255,.35)', display: 'flex', alignItems: 'center', padding: '0 16px 0 40px', boxSizing: 'border-box', gap: 20}}>
        <IgIcon s={46} /><span style={{flex: 1, fontFamily: THIN, fontWeight: 400, fontSize: 46, color: '#fff', letterSpacing: '-0.02em'}}>{h.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2}}>|</span></span>
        <div style={{height: 88, padding: '0 40px', borderRadius: 44, background: done ? 'rgba(255,255,255,.18)' : `linear-gradient(120deg, ${GOLD}, #F7E3B5)`, color: done ? '#fff' : '#3A2A1C', display: 'flex', alignItems: 'center', fontFamily: THIN, fontSize: 38, fontWeight: 500, transform: `scale(${t > press && t < press + 0.12 ? 0.92 : 1})`}}>{done ? 'Seguindo' : 'Seguir'}</div>
      </div>
      <div style={{marginTop: 70, fontFamily: THIN, fontWeight: 300, fontSize: 110, letterSpacing: '-0.06em', color: CREAM, opacity: P(t, 30.0, 30.35), filter: `blur(${(1 - P(t, 30.0, 30.35)) * 10}px)`}}>chame no direct</div>
    </Abs>
  </AbsoluteFill>; };

export const ESurgiPuff: React.FC = () => {
  const t = useCurrentFrame() / 60;
  const dimHandle = (t > 22.75 && t < 24.05 ? 1 : 0) || (t > CTA_A ? 1 : 0);
  return <AbsoluteFill style={{background: '#000'}}>
    <Footage t={t} />
    <PhotoCard t={t} a={5.1} b={6.75} src="edit/f0.jpg" chip="o melhor tecido" />
    <PhotoCard t={t} a={12.75} b={14.25} src="edit/f1.jpg" chip="costura reforçada" full />
    <PuffTiles t={t} />
    <Litros t={t} />
    <Chart t={t} />
    <Ambientes t={t} />
    <Tiles t={t} />
    {!(t > 5.1 && t < 6.75) && !(t > 12.75 && t < 14.25) && <Cap t={t} />}
    <Sec t={t} />
    <Handle t={t} dim={dimHandle} />
    <Black t={t} />
    <Cta t={t} />
    <AbsoluteFill style={{background: '#000', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.12), P(t, 31.5, 31.8))}} />
  </AbsoluteFill>;
};
