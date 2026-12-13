import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog} from './lib';

export const ML2_LEN = 1500; // 60 fps
const Y = '#FFDE2E', Y2 = '#F7C600', INK = '#1F1A16', ESP = '#2B2420', GOLD = '#C49A3C', NEON = '#FFD36B', BK = '#0a0908', WHITE = '#ffffff';
const PP9 = 'PP900i, sans-serif', PP8 = 'PP800i, sans-serif', PPB = 'PP800, sans-serif', PPN = 'PP600, sans-serif', FRI = 'Fr600i, Georgia, serif';
const sp = (f: number, a: number, d = 13, st = 200) => spring({frame: f - a, fps: 30, config: {damping: d, stiffness: st}});
const useFonts = () => {
  const [h] = useState(() => delayRender('fontes'));
  useEffect(() => { Promise.all([
    new FontFace('PP900i', `url(${staticFile('puff/pp900i.woff2')})`, {style: 'italic', weight: '900'}).load(),
    new FontFace('PP800i', `url(${staticFile('puff/pp800i.woff2')})`, {style: 'italic', weight: '800'}).load(),
    new FontFace('PP800', `url(${staticFile('puff/pp800.woff2')})`, {weight: '800'}).load(),
    new FontFace('PP600', `url(${staticFile('puff/pp600.woff2')})`, {weight: '600'}).load(),
    new FontFace('Fr600i', `url(${staticFile('puff/fr600i.woff2')})`, {style: 'italic', weight: '600'}).load(),
  ]).then((fs) => { fs.forEach((x) => (document as any).fonts.add(x)); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
};
type TP = {f: number; a: number; b: number; text: string; top: number; size: number; color?: string; font?: string; italic?: boolean; align?: 'center' | 'left'; left?: number};
const outK = (f: number, b: number) => prog(f, b - 7, b, E.inq);
// 1) letra por letra (estilo "Do clique")
const Letters: React.FC<TP> = ({f, a, b, text, top, size, color = INK, font = PP9}) => {
  if (f < a || f >= b) return null; const o = outK(f, b);
  return <Abs style={{left: 0, top, width: 1080, textAlign: 'center', zIndex: 30, fontFamily: font, fontStyle: 'italic', fontSize: size, lineHeight: 1.05, letterSpacing: '-0.035em', color, whiteSpace: 'pre'}}>
    {text.split('').map((ch, i) => { const k = sp(f, a + i * 1.6, 11, 260); return <span key={i} style={{display: 'inline-block', opacity: Math.min(1, k) * (1 - o), transform: `translateY(${lerp(size * 0.9, 0, Math.min(1, k)) - o * size * 0.5}px) rotate(${lerp(18, 0, Math.min(1, k))}deg) scale(${lerp(0.4, 1, Math.min(1, k))})`}}>{ch}</span>; })}
  </Abs>;
};
// 2) mascara subindo
const Mask: React.FC<TP> = ({f, a, b, text, top, size, color = INK, font = PP9, italic = true}) => {
  if (f < a || f >= b) return null; const k = prog(f, a, a + 12, E.out), o = outK(f, b);
  return <Abs style={{left: 0, top, width: 1080, height: size * 1.3, overflow: 'hidden', zIndex: 30}}><div style={{textAlign: 'center', fontFamily: font, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.2, letterSpacing: font === FRI ? '0' : '-0.035em', color, transform: `translateY(${lerp(size * 1.3, 0, k) - o * size * 1.3}px)`}}>{text}</div></Abs>;
};
// 3) faixa que varre e revela (marca-texto)
const Highlight: React.FC<TP & {bar?: string}> = ({f, a, b, text, top, size, color = INK, bar = WHITE, font = PP9}) => {
  if (f < a || f >= b) return null; const k1 = prog(f, a, a + 9, E.io), k2 = prog(f, a + 7, a + 16, E.io), o = outK(f, b);
  return <Abs style={{left: 0, top, width: 1080, display: 'flex', justifyContent: 'center', zIndex: 30, opacity: 1 - o}}>
    <div style={{position: 'relative', padding: '6px 30px'}}>
      <div style={{position: 'absolute', inset: 0, background: bar, transformOrigin: k2 > 0 ? 'right' : 'left', transform: `scaleX(${k1 - (k2 > 0 ? 0 : 0)})`, borderRadius: 14}} />
      <div style={{position: 'relative', fontFamily: font, fontStyle: 'italic', fontSize: size, lineHeight: 1.1, letterSpacing: '-0.035em', color, clipPath: `inset(0 ${100 - k2 * 100}% 0 0)`}}>{text}</div>
    </div>
  </Abs>;
};
// 4) pop com tracking
const Track: React.FC<TP> = ({f, a, b, text, top, size, color = INK, font = PPB}) => {
  if (f < a || f >= b) return null; const k = prog(f, a, a + 16, E.out), o = outK(f, b);
  return <Abs style={{left: 0, top, width: 1080, textAlign: 'center', zIndex: 30, fontFamily: font, fontSize: size, color, letterSpacing: `${lerp(0.6, 0.12, k)}em`, opacity: k * (1 - o), filter: `blur(${(1 - k) * 8}px)`}}>{text}</Abs>;
};
// NEON
const neonSh = (k = 1) => `0 0 ${6 * k}px ${NEON}, 0 0 ${18 * k}px ${NEON}, 0 0 ${44 * k}px #F2B829, 0 0 ${95 * k}px rgba(242,184,41,.55)`;
const Neon: React.FC<TP> = ({f, a, b, text, top, size, font = PP9}) => {
  if (f < a || f >= b) return null; const d = Math.floor(f - a), fl = d < 10 ? [1, .1, 1, .3, 1, 1, .5, 1, 1, 1][d] : 0.93 + 0.07 * Math.sin(f * 0.7), o = outK(f, b);
  return <Abs style={{left: 0, top, width: 1080, textAlign: 'center', zIndex: 30, fontFamily: font, fontStyle: 'italic', fontSize: size, lineHeight: 1.05, letterSpacing: '-0.03em', color: '#fff8e1', textShadow: neonSh(), opacity: fl * (1 - o)}}>{text}</Abs>;
};
// GLASS
const Glass: React.FC<TP> = ({f, a, b, text, top, size}) => {
  if (f < a || f >= b) return null; const k = Math.min(1, sp(f, a, 14, 170)), o = outK(f, b), sh = lerp(-20, 120, prog(f, a + 6, a + 40));
  return <Abs style={{left: 0, top, width: 1080, textAlign: 'center', zIndex: 30, opacity: k * (1 - o), transform: `translateY(${lerp(70, 0, k)}px) scale(${lerp(0.94, 1, k)})`}}>
    <span style={{fontFamily: PP9, fontStyle: 'italic', fontSize: size, lineHeight: 1.08, letterSpacing: '-0.035em', color: 'transparent', backgroundImage: `linear-gradient(115deg, rgba(255,255,255,.6) 0%, rgba(255,255,255,.16) ${sh - 20}%, rgba(255,255,255,1) ${sh}%, rgba(255,255,255,.2) ${sh + 18}%, rgba(255,255,255,.65) 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextStroke: '2.5px rgba(255,255,255,.7)', filter: 'drop-shadow(0 12px 30px rgba(0,0,0,.55))', padding: '0 20px'}}>{text}</span>
  </Abs>;
};
const Chip: React.FC<{f: number; a: number; b: number; x: number; y: number; text: string; dot: string; glass?: boolean}> = ({f, a, b, x, y, text, dot, glass}) => {
  if (f < a || f >= b) return null; const k = sp(f, a, 11, 240), o = outK(f, b);
  return <Abs style={{left: x, top: y + Math.sin((f + x) * 0.07) * 5, zIndex: 35, opacity: Math.min(1, k) * (1 - o), transform: `scale(${Math.min(1.05, k)})`, display: 'flex', alignItems: 'center', gap: 14, padding: '16px 30px', borderRadius: 46,
    ...(glass ? {background: 'linear-gradient(135deg, rgba(255,255,255,.28), rgba(255,255,255,.08))', border: '1.5px solid rgba(255,255,255,.5)', backdropFilter: 'blur(16px)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.6), 0 14px 40px rgba(0,0,0,.35)', color: '#fff'} : {background: WHITE, color: INK, boxShadow: '0 12px 30px rgba(0,0,0,.15)'}), fontFamily: PPB, fontSize: 36}}>
    <span style={{width: 22, height: 22, borderRadius: 11, background: dot, border: '2px solid rgba(255,255,255,.8)'}} />{text}</Abs>;
};
// produto com quique
const Prod: React.FC<{f: number; a: number; src: string; w: number; x: number; floorY: number; from?: 'top' | 'scale'; out?: number; rot?: number; shadow?: boolean}> = ({f, a, src, w, x, floorY, from = 'scale', out = 99999, rot = 0, shadow = true}) => {
  if (f < a || f >= out) return null; const o = prog(f, out - 8, out, E.inq);
  let ty = 0, sx = 1, sy = 1, sc = 1;
  if (from === 'top') { const land = a + 12; if (f < land) ty = lerp(-1600, 0, Math.pow(prog(f, a, land, (t) => t), 2)); else { const k = f - land, s = Math.exp(-k / 6) * Math.cos(k * 0.55); sy = 1 - 0.18 * s; sx = 1 + 0.1 * s; } }
  else { const k = sp(f, a, 10, 170); sc = Math.min(1.06, k); }
  const br = 1 + 0.008 * Math.sin(f * 0.12);
  return <>
    {shadow && <Abs style={{left: x - w * 0.42, top: floorY - 30, width: w * 0.84, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(31,26,22,.35), rgba(31,26,22,0) 70%)', zIndex: 18, opacity: (1 - o) * Math.min(1, sc)}} />}
    <Abs style={{left: x - w / 2, top: floorY - 2000, width: w, height: 2000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 20, transform: `translateY(${ty + o * 140}px) scale(${sx * br * sc},${sy * br * sc}) rotate(${rot}deg)`, transformOrigin: '50% 100%', opacity: 1 - o}}>
      <Img src={staticFile(src)} style={{width: w, height: 'auto', filter: 'saturate(1.1) contrast(1.05)'}} />
    </Abs>
  </>;
};
const Burst: React.FC<{f: number; a: number; x: number; y: number; c?: string}> = ({f, a, x, y, c = WHITE}) => {
  const d = f - a; if (d < 0 || d > 14) return null;
  return <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, zIndex: 40}}>{Array.from({length: 8}).map((_, i) => { const an = i * Math.PI / 4, r1 = 60 + d * 12, r2 = r1 + 40 * (1 - d / 14); return <line key={i} x1={x + Math.cos(an) * r1} y1={y + Math.sin(an) * r1} x2={x + Math.cos(an) * r2} y2={y + Math.sin(an) * r2} stroke={c} strokeWidth={10} strokeLinecap="round" opacity={1 - d / 14} />; })}</svg>;
};
// transicao: circulo da proxima cor
const Wipe: React.FC<{f: number; a: number; color: string; x?: number; y?: number}> = ({f, a, color, x = 540, y = 960}) => {
  const d = f - a; if (d < 0 || d > 16) return null; const r = lerp(0, 2300, E.inq(Math.min(1, d / 10))), o = d > 10 ? 1 - (d - 10) / 6 : 1;
  return <Abs style={{left: 0, top: 0, width: 1080, height: 1920, zIndex: 80, background: color, clipPath: `circle(${r}px at ${x}px ${y}px)`, opacity: o}} />;
};


const YB = '#FFE14A';
// fundo branco com formas amarelas que se movem devagar
const WhiteY: React.FC<{f: number; v?: number}> = ({f, v = 0}) => (
  <AbsoluteFill style={{background: '#ffffff'}}>
    <Abs style={{left: -260 + Math.sin(f * 0.02 + v) * 40, top: 980 + Math.cos(f * 0.017 + v) * 30, width: 1600, height: 1600, borderRadius: '50%', background: `radial-gradient(circle at 50% 40%, ${YB} 0%, ${Y} 45%, ${Y2} 100%)`}} />
    <Abs style={{left: 760 + Math.cos(f * 0.025 + v) * 30, top: 120 + Math.sin(f * 0.02 + v) * 30, width: 380, height: 380, borderRadius: '50%', background: Y, opacity: 0.9}} />
    <Abs style={{left: 70, top: 180 + Math.sin(f * 0.03 + v) * 12, width: 70, height: 70, borderRadius: '50%', border: `10px solid ${Y}`}} />
  </AbsoluteFill>
);
// cena com entrada/saida deslizando + blur (fluida)
const Scene: React.FC<{f: number; a: number; b: number; children: React.ReactNode; dir?: number}> = ({f, a, b, children, dir = 1}) => {
  if (f < a - 1 || f >= b + 14) return null;
  const ki = prog(f, a, a + 14, E.io), ko = prog(f, b, b + 14, E.io);
  const x = lerp(1080 * dir, 0, ki) - ko * 1080 * dir * 0.35, sc = lerp(1, 0.92, ko), bl = (1 - ki) * 10 + ko * 6;
  const drift = 1 + 0.03 * prog(f, a, b + 14);
  return <AbsoluteFill style={{transform: `translateX(${x}px) scale(${sc * drift})`, filter: bl > 0.3 ? `blur(${bl}px)` : 'none', opacity: 1 - ko * 0.6, zIndex: 100 + Math.round(a)}}>{children}</AbsoluteFill>;
};
const Finger: React.FC<{x: number; y: number; press: boolean; o?: number}> = ({x, y, press, o = 1}) => <Abs style={{left: x - 42, top: y - 42, width: 84, height: 84, borderRadius: 42, zIndex: 60, background: 'rgba(31,26,22,.18)', border: '4px solid rgba(31,26,22,.85)', boxShadow: '0 8px 20px rgba(0,0,0,.2)', transform: `scale(${press ? 0.78 : 1})`, opacity: o}} />;
const Ripple: React.FC<{f: number; a: number; x: number; y: number}> = ({f, a, x, y}) => { const d = f - a; if (d < 0 || d > 16) return null; return <Abs style={{left: x - d * 7, top: y - d * 7, width: d * 14, height: d * 14, borderRadius: '50%', border: `5px solid ${Y2}`, opacity: 1 - d / 16, zIndex: 59}} />; };

// ---------- SITE (dentro do celular) ----------
const SITE_W = 540, SITE_H = 1100;
const Site: React.FC<{f: number}> = ({f}) => {
  const url = 'surgilar.com.br', typed = url.slice(0, Math.max(0, Math.floor((f - 136) / 1.1)));
  const loaded = prog(f, 156, 168, E.out);
  const scroll = lerp(0, 330, prog(f, 170, 196, E.io));
  const page2 = prog(f, 206, 220, E.io);
  const col = f < 246 ? 0 : f < 266 ? 1 : 0.0001 + 1; // 0 verde, 1 azul
  const blueK = prog(f, 238, 248, E.io);
  const card = (img: string, name: string, x: number, y: number, bg: string, fit: 'cover' | 'contain', pos = '50% 50%') => (
    <div style={{position: 'absolute', left: x, top: y, width: 230, height: 300, borderRadius: 20, background: '#fff', boxShadow: '0 6px 18px rgba(0,0,0,.08)', overflow: 'hidden'}}>
      <div style={{height: 200, background: bg, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}><Img src={staticFile(img)} style={fit === 'cover' ? {width: 230, height: 200, objectFit: 'cover', objectPosition: pos} : {height: 180, width: 'auto'}} /></div>
      <div style={{padding: '12px 14px', fontFamily: PPB, fontSize: 20, color: INK}}>{name}</div>
      <div style={{margin: '0 14px', width: 90, height: 10, borderRadius: 5, background: '#eee'}} />
    </div>
  );
  return (
    <div style={{width: SITE_W, height: SITE_H, background: '#f7f5f0', position: 'relative', overflow: 'hidden', fontFamily: PPN}}>
      {/* barra do navegador */}
      <div style={{position: 'absolute', left: 0, top: 0, width: SITE_W, height: 120, background: '#fff', zIndex: 5, display: 'flex', alignItems: 'flex-end', padding: '0 20px 16px', boxSizing: 'border-box'}}>
        <div style={{flex: 1, height: 52, borderRadius: 26, background: '#f0eee9', display: 'flex', alignItems: 'center', padding: '0 20px', fontSize: 22, color: INK}}>🔒&nbsp;{typed}<span style={{opacity: f < 156 && Math.floor(f / 8) % 2 ? 1 : 0}}>|</span></div>
      </div>
      {/* barra de carregamento */}
      <div style={{position: 'absolute', left: 0, top: 120, height: 5, width: SITE_W * prog(f, 152, 166, E.out), background: Y2, zIndex: 6, opacity: 1 - prog(f, 166, 172)}} />
      {/* pagina inicial */}
      <div style={{position: 'absolute', left: 0, top: 125, width: SITE_W, opacity: loaded, transform: `translateY(${-scroll + lerp(30, 0, loaded)}px) translateX(${-page2 * SITE_W * 0.3}px)`}}>
        <div style={{height: 90, background: Y, display: 'flex', alignItems: 'center', padding: '0 24px', justifyContent: 'space-between'}}><Img src={staticFile('puff/surgilar_t.png')} style={{height: 42, width: 'auto'}} /><div style={{width: 34, height: 4, background: INK, boxShadow: `0 10px 0 ${INK}, 0 -10px 0 ${INK}`}} /></div>
        <div style={{margin: 20, height: 260, borderRadius: 24, background: `linear-gradient(135deg, #fff, ${YB})`, position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 24, top: 30, fontFamily: PP9, fontStyle: 'italic', fontSize: 40, color: INK, lineHeight: 1.05}}>Puff<br />Comfy</div>
          <div style={{position: 'absolute', left: 24, top: 140, fontSize: 18, color: '#6b5f50'}}>fabricação própria</div>
          <Img src={staticFile('puff/puff_green.png')} style={{position: 'absolute', right: 10, bottom: -10, height: 250, width: 'auto'}} />
        </div>
        <div style={{margin: '10px 24px', fontFamily: PPB, fontSize: 24, color: INK}}>Mais vistos</div>
        <div style={{position: 'relative', height: 640}}>
          {card('puff/ph_green_scene.jpg', 'Puff Comfy', 20, 0, '#eee', 'cover', '50% 58%')}
          {card('puff/ph_blue_scene.jpg', 'Puff Comfy', 290, 0, '#eee', 'cover', '45% 35%')}
          {card('puff/puff_green.png', 'Puff Comfy', 20, 320, '#f3efe8', 'contain')}
          {card('puff/ph_blue_group.png', 'Puff Comfy', 290, 320, '#f3efe8', 'contain')}
        </div>
      </div>
      {/* pagina do produto */}
      {page2 > 0 && <div style={{position: 'absolute', left: 0, top: 120, width: SITE_W, height: SITE_H - 120, background: '#fff', transform: `translateX(${lerp(SITE_W, 0, page2)}px)`, boxShadow: '-20px 0 40px rgba(0,0,0,.08)'}}>
        <div style={{position: 'relative', height: 520, overflow: 'hidden', background: '#eee'}}>
          <Img src={staticFile('puff/ph_green_scene.jpg')} style={{position: 'absolute', width: SITE_W, height: 520, objectFit: 'cover', objectPosition: '50% 60%', transform: `scale(${1.15 + 0.03 * prog(f, 206, 300)})`}} />
          <Img src={staticFile('puff/ph_blue_scene.jpg')} style={{position: 'absolute', width: SITE_W, height: 520, objectFit: 'cover', objectPosition: '45% 35%', opacity: blueK, transform: `scale(${1.1 + 0.03 * prog(f, 238, 300)})`}} />
        </div>
        <div style={{padding: '22px 26px'}}>
          <div style={{fontFamily: PP9, fontStyle: 'italic', fontSize: 44, color: INK}}>Puff Comfy</div>
          <div style={{fontSize: 20, color: '#7a6f62', marginTop: 4}}>fabricação própria</div>
          <div style={{marginTop: 24, fontFamily: PPB, fontSize: 20, color: INK}}>Cor: {blueK > 0.5 ? 'Azul' : 'Verde'}</div>
          <div style={{display: 'flex', gap: 16, marginTop: 12}}>
            {[['#55724a', 0], ['#2f6bff', 1], ['#2b3a5c', 2]].map(([c, i]) => { const sel = (i === 0 && blueK < 0.5) || (i === 1 && blueK >= 0.5); return <div key={String(c)} style={{width: 56, height: 56, borderRadius: 28, background: String(c), border: `4px solid ${sel ? Y2 : '#fff'}`, boxShadow: sel ? `0 0 0 3px ${INK}` : '0 2px 6px rgba(0,0,0,.2)', transform: `scale(${sel ? 1.08 : 1})`}} />; })}
          </div>
          <div style={{marginTop: 40, height: 92, borderRadius: 46, background: Y, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: PP8, fontStyle: 'italic', fontSize: 34, color: INK, transform: `scale(${f >= 272 && f < 276 ? 0.94 : 1})`, boxShadow: f >= 272 ? `0 0 0 6px rgba(247,198,0,.35)` : 'none'}}>Chame no direct</div>
        </div>
      </div>}
    </div>
  );
};

export const VAdSurgilarML2: React.FC = () => {
  useFonts(); const f = useCurrentFrame() / 2;
  // ---- fase do celular: 76 -> 306 ----
  const phIn = prog(f, 76, 110, E.out), dive = prog(f, 116, 140, E.io), out = prog(f, 288, 304, E.io);
  const phScale = lerp(1, 1.72, dive) * lerp(1, 0.9, out), phY = lerp(1500, 0, phIn) + out * 0, phRot = lerp(10, 0, phIn) * (1 - dive);
  // dedo (coordenadas no site -> tela): tela do celular comeca em (270+18, 400+18)
  const toScr = (sx: number, sy: number) => { const cx = 540, cy = 400 + 1160 / 2, x0 = 270 + 20 + sx * (SITE_W / SITE_W), y0 = 400 + 30 + sy; return [cx + (x0 - cx) * phScale, cy + (y0 - cy) * phScale + phY]; };
  const taps: [number, number, number][] = [[202, 135, 560 - 330 + 125 + 115], [238, 133, 120 + 520 + 22 + 140], [272, 270, 120 + 520 + 22 + 140 + 100]];
  let fp: [number, number] | null = null, press = false;
  for (const [t, sx, sy] of taps) { if (f >= t - 16 && f < t + 8) { const [tx, ty] = toScr(sx, sy); const k = prog(f, t - 16, t, E.io); fp = [lerp(tx + 260, tx, k), lerp(ty + 260, ty, k)]; press = f >= t && f < t + 4; } }
  return (
    <AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
      {/* 1 — Do clique ao conforto */}
      <Scene f={f} a={-14} b={76}>
        <WhiteY f={f} />
        <Letters f={f} a={4} b={90} text="Do clique" top={260} size={170} />
        <Mask f={f} a={20} b={90} text="ao conforto." top={450} size={120} color={ESP} font={FRI} />
        <Prod f={f} a={28} src="puff/puff_green.png" w={600} x={540} floorY={1500} from="top" />
      </Scene>
      {/* 2 — entrando no site */}
      <Scene f={f} a={76} b={306}>
        <WhiteY f={f} v={2} />
        <Mask f={f} a={84} b={124} text="Entra no site…" top={230} size={110} />
        <Abs style={{left: 270, top: 400, width: 540, height: 1160, zIndex: 25, transform: `translateY(${phY}px) scale(${phScale}) rotate(${phRot}deg)`, transformOrigin: '540px 980px'.replace('540px', '270px').replace('980px', '580px')}}>
          <div style={{width: 540, height: 1160, borderRadius: 70, background: INK, padding: 0, boxShadow: '0 50px 100px rgba(31,26,22,.3)', position: 'relative'}}>
            <div style={{position: 'absolute', left: 18, top: 18, width: 504, height: 1124, borderRadius: 54, overflow: 'hidden', background: '#fff'}}>
              <div style={{transform: `scale(${504 / SITE_W})`, transformOrigin: '0 0'}}><Site f={f} /></div>
              <div style={{position: 'absolute', left: 192, top: 14, width: 120, height: 32, borderRadius: 16, background: '#000', zIndex: 9}} />
            </div>
          </div>
        </Abs>
        {fp && <Finger x={fp[0]} y={fp[1]} press={press} />}
        {taps.map(([t, sx, sy]) => { const [x, y] = toScr(sx, sy); return <Ripple key={t} f={f} a={t} x={x} y={y} />; })}
      </Scene>
      {/* 3 — NEON fabricacao propria */}
      <Scene f={f} a={306} b={376}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 45% at 50% 55%, #2a2016 0%, ${BK} 75%)`}} />
        <Track f={f} a={312} b={390} text="NÃO É REVENDA" top={520} size={44} color="#bfae95" font={PPN} />
        <Neon f={f} a={318} b={390} text="Fabricação" top={640} size={150} />
        <Neon f={f} a={330} b={390} text="própria." top={820} size={150} />
        <Prod f={f} a={334} src="puff/ph_green_trio.png" w={900} x={540} floorY={1440} shadow={false} />
      </Scene>
      {/* 4 — GLASS foto sala */}
      <Scene f={f} a={376} b={446}>
        <Img src={staticFile('puff/ph_green_scene.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${lerp(1.16, 1.04, E.out(prog(f, 376, 446)))})`}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 70%, rgba(0,0,0,.35) 100%)'}} />
        <Glass f={f} a={384} b={460} text="Conforto" top={250} size={160} />
        <Glass f={f} a={392} b={460} text="de verdade." top={430} size={150} />
      </Scene>
      {/* 5 — TUDO AMARELO: 160 kg */}
      <Scene f={f} a={446} b={524}>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, ${YB} 0%, ${Y} 50%, ${Y2} 100%)`}} />
        <Mask f={f} a={452} b={538} text="Aguenta até" top={250} size={96} color={ESP} font={FRI} />
        {(() => { const C0 = 466, C1 = 500, val = Math.round(160 * prog(f, C0, C1, E.out)); let sx = 1, sy = 1; if (f >= C0 && f < C1 + 6) { const p = prog(f, C0, C1, E.out); sy = 1 - 0.2 * p; sx = 1 + 0.11 * p; } if (f >= C1 + 6) { const k = f - C1 - 6, s = Math.exp(-k / 5) * Math.cos(k * 0.6); sy = 1 - 0.2 * s; sx = 1 + 0.11 * s; }
          const ap = Math.min(1, prog(f, 450, 466, E.out));
          return <>{f >= 460 && <Abs style={{left: 0, top: 360, width: 1080, textAlign: 'center', zIndex: 30, fontFamily: PP9, fontStyle: 'italic', fontSize: 330, lineHeight: 1, letterSpacing: '-0.05em', color: INK, opacity: prog(f, 460, 468), transform: `scale(${f >= C1 && f < C1 + 10 ? 1 + 0.06 * Math.sin(((f - C1) / 10) * Math.PI) : 1})`}}>{val}<span style={{fontSize: 140}}> kg</span></Abs>}
            <Abs style={{left: 200, top: 1470, width: 680, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(31,26,22,.35), rgba(31,26,22,0) 70%)'}} />
            <Abs style={{left: 0, top: 760, width: 1080, height: 760, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 20, transform: `translateY(${lerp(300, 0, ap)}px) scale(${sx},${sy})`, transformOrigin: '50% 100%', opacity: ap}}><Img src={staticFile('puff/puff_green.png')} style={{height: 720, width: 'auto'}} /></Abs></>; })()}
      </Scene>
      {/* 6 — GLASS foto azul */}
      <Scene f={f} a={524} b={596}>
        <Img src={staticFile('puff/ph_blue_scene.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '50% 30%', transform: `scale(${lerp(1.04, 1.14, prog(f, 524, 610))})`}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,.15) 35%, rgba(0,0,0,0) 60%, rgba(0,0,0,.4) 100%)'}} />
        <Glass f={f} a={532} b={610} text="Escolha" top={230} size={170} />
        <Mask f={f} a={540} b={610} text="a sua cor." top={430} size={100} color={Y} font={FRI} />
        <Chip f={f} a={552} b={610} x={80} y={1330} text="Azul" dot="#2f6bff" glass />
        <Chip f={f} a={558} b={610} x={370} y={1330} text="Marinho" dot="#2b3a5c" glass />
        <Chip f={f} a={564} b={610} x={720} y={1330} text="Verde" dot="#55724a" glass />
      </Scene>
      {/* 7 — NEON seu canto favorito */}
      <Scene f={f} a={596} b={664}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 45% at 50% 60%, #1e2a3a 0%, ${BK} 75%)`}} />
        <Neon f={f} a={604} b={678} text="Seu canto" top={300} size={150} />
        <Neon f={f} a={614} b={678} text="favorito." top={470} size={150} />
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, zIndex: 15}}><defs><filter id="g3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          <ellipse cx="540" cy="1480" rx="480" ry="70" fill="none" stroke={NEON} strokeWidth="6" filter="url(#g3)" strokeDasharray="3100" strokeDashoffset={3100 * (1 - prog(f, 604, 630, E.out))} /></svg>
        <Prod f={f} a={610} src="puff/ph_blue_group.png" w={980} x={540} floorY={1500} shadow={false} />
      </Scene>
      {/* 8 — final branco + amarelo */}
      <Scene f={f} a={664} b={800}>
        <WhiteY f={f} v={4} />
        {(() => { const k = prog(f, 670, 690, E.out); return <Abs style={{left: 110, top: 380, width: 860, height: 280, borderRadius: 40, background: '#fff', boxShadow: '0 30px 70px rgba(31,26,22,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 30, opacity: k, transform: `translateY(${lerp(80, 0, k)}px)`}}><Img src={staticFile('puff/surgilar_t.png')} style={{width: 720, height: 'auto'}} /></Abs>; })()}
        <Letters f={f} a={682} b={9999} text="Puff Comfy" top={720} size={130} />
        <Track f={f} a={694} b={9999} text="FABRICAÇÃO PRÓPRIA" top={890} size={40} color={ESP} font={PPB} />
        {f >= 702 && <Abs style={{left: 0, top: 990, width: 1080, display: 'flex', justifyContent: 'center', zIndex: 30, opacity: prog(f, 702, 712), transform: `translateY(${lerp(30, 0, prog(f, 702, 716, E.out))}px)`}}><div style={{background: INK, color: Y, fontFamily: PP8, fontStyle: 'italic', fontSize: 50, padding: '22px 60px', borderRadius: 60, boxShadow: '0 16px 40px rgba(31,26,22,.3)'}}>Chame no direct</div></Abs>}
        <Prod f={f} a={690} src="puff/puff_green.png" w={250} x={290} floorY={1470} />
        <Prod f={f} a={698} src="puff/ph_blue_group.png" w={420} x={640} floorY={1470} />
      </Scene>
      <AbsoluteFill style={{background: '#000', zIndex: 999, opacity: Math.max(1 - prog(f, 0, 5), prog(f, 742, 750))}} />
    </AbsoluteFill>
  );
};
