import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog} from './lib';

export const ML_LEN = 750;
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
  if (f < a || f >= b) return null; const d = f - a, fl = d < 10 ? [1, .1, 1, .3, 1, 1, .5, 1, 1, 1][d] : 0.93 + 0.07 * Math.sin(f * 0.7), o = outK(f, b);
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

export const VAdSurgilarML: React.FC = () => {
  useFonts(); const f = useCurrentFrame();
  const S = [0, 96, 196, 286, 386, 486, 586, 666];
  const sc = (i: number) => f >= S[i] && f < (S[i + 1] ?? ML_LEN);
  let zoom = 1; for (const c of S) if (f >= c && f < c + 8) zoom = lerp(1.06, 1, E.out((f - c) / 8));
  return (
    <AbsoluteFill style={{background: Y, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        {/* 1 — Do clique ao conforto (amarelo, normal) */}
        {sc(0) && <AbsoluteFill style={{background: `radial-gradient(circle at 50% 55%, #FFE966 0%, ${Y} 50%, ${Y2} 100%)`}}>
          <Letters f={f} a={4} b={94} text="Do clique" top={260} size={170} />
          <Mask f={f} a={22} b={94} text="ao conforto." top={450} size={120} color={ESP} font={FRI} />
          <Prod f={f} a={30} src="puff/puff_green.png" w={600} x={540} floorY={1480} from="top" out={96} />
          <Burst f={f} a={42} x={540} y={1250} c={INK} />
        </AbsoluteFill>}
        {/* 2 — celular + toque (amarelo, normal) */}
        {sc(1) && (() => { const k = sp(f, 100, 15, 130), tap = 150, pr = f >= tap && f < tap + 6;
          return <AbsoluteFill style={{background: Y}}>
            <Highlight f={f} a={104} b={194} text="Escolha o seu." top={240} size={120} />
            <Abs style={{left: 250, top: lerp(1900, 470, Math.min(1, k)), width: 580, height: 1120, borderRadius: 72, background: INK, padding: 18, zIndex: 25, boxShadow: '0 50px 90px rgba(31,26,22,.35)', transform: `rotate(${lerp(8, -2, Math.min(1, k))}deg)`}}>
              <div style={{width: '100%', height: '100%', borderRadius: 56, background: WHITE, overflow: 'hidden', position: 'relative'}}>
                <div style={{height: 110, background: Y, display: 'flex', alignItems: 'flex-end', padding: '0 30px 18px', fontFamily: PPB, fontSize: 30, color: INK}}>surgilar</div>
                <div style={{margin: 24, height: 470, borderRadius: 28, background: '#f3efe8', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}><Img src={staticFile('puff/ph_blue_group.png')} style={{width: 500, height: 'auto', marginBottom: 30}} /></div>
                <div style={{margin: '0 30px', fontFamily: PP9, fontStyle: 'italic', fontSize: 52, color: INK}}>Puff Comfy</div>
                <div style={{margin: '6px 30px', fontFamily: PPN, fontSize: 26, color: '#7a6f62'}}>fabricação própria</div>
                <div style={{position: 'absolute', left: 30, right: 30, bottom: 50, height: 100, borderRadius: 50, background: INK, color: Y, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: PP8, fontStyle: 'italic', fontSize: 38, transform: `scale(${pr ? 0.93 : 1})`}}>Chame no direct</div>
              </div>
            </Abs>
            {f >= 128 && <Abs style={{left: lerp(980, 690, prog(f, 128, tap, E.io)), top: lerp(1800, 1460, prog(f, 128, tap, E.io)), width: 80, height: 80, borderRadius: 40, zIndex: 40, background: 'rgba(255,255,255,.35)', border: `4px solid ${INK}`, transform: `scale(${pr ? 0.8 : 1})`, opacity: 1 - prog(f, 176, 186)}} />}
            <Burst f={f} a={tap} x={730} y={1500} c={INK} />
          </AbsoluteFill>; })()}
        {/* 3 — NEON: fabricacao propria (escuro) */}
        {sc(2) && <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 45% at 50% 55%, #2a2016 0%, ${BK} 75%)`}}>
          <Track f={f} a={200} b={284} text="NÃO É REVENDA" top={520} size={44} color="#bfae95" font={PPN} />
          <Neon f={f} a={212} b={284} text="Fabricação" top={640} size={150} />
          <Neon f={f} a={226} b={284} text="própria." top={820} size={150} />
          <Prod f={f} a={232} src="puff/ph_green_trio.png" w={900} x={540} floorY={1440} out={286} shadow={false} />
        </AbsoluteFill>}
        {/* 4 — foto real + GLASS */}
        {sc(3) && (() => { const k = prog(f, 286, 386); return <AbsoluteFill style={{background: BK}}>
          <Img src={staticFile('puff/ph_green_scene.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${lerp(1.18, 1.04, E.out(k))})`, filter: `blur(${lerp(12, 0, prog(f, 286, 300))}px) saturate(1.1)`}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 70%, rgba(0,0,0,.35) 100%)'}} />
          <Glass f={f} a={296} b={384} text="Conforto" top={250} size={160} />
          <Glass f={f} a={306} b={384} text="de verdade." top={430} size={150} />
          <Chip f={f} a={330} b={384} x={90} y={1320} text="fabricação própria" dot="#C49A3C" glass />
        </AbsoluteFill>; })()}
        {/* 5 — 160 kg (amarelo, normal) */}
        {sc(4) && (() => { const C0 = 410, C1 = 450, val = Math.round(160 * prog(f, C0, C1, E.out)); return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, #FFE966 0%, ${Y} 50%, ${Y2} 100%)`}}>
          <Mask f={f} a={390} b={484} text="Aguenta até" top={250} size={96} color={ESP} font={FRI} italic />
          {f >= 404 && <Abs style={{left: 0, top: 360, width: 1080, textAlign: 'center', zIndex: 30, fontFamily: PP9, fontStyle: 'italic', fontSize: 330, lineHeight: 1, letterSpacing: '-0.05em', color: INK, opacity: 1 - outK(f, 484), transform: `scale(${f >= C1 && f < C1 + 10 ? 1 + 0.07 * Math.sin(((f - C1) / 10) * Math.PI) : Math.min(1, sp(f, 404, 12, 200))})`}}>{val}<span style={{fontSize: 140}}> kg</span></Abs>}
          {(() => { let sx = 1, sy = 1; if (f >= C0 && f < C1 + 6) { const p = prog(f, C0, C1, E.out); sy = 1 - 0.2 * p; sx = 1 + 0.11 * p; } if (f >= C1 + 6) { const k = f - C1 - 6, s = Math.exp(-k / 5) * Math.cos(k * 0.6); sy = 1 - 0.2 * s; sx = 1 + 0.11 * s; }
            const ap = Math.min(1.04, sp(f, 392, 11, 170)), o = outK(f, 486);
            return <><Abs style={{left: 200, top: 1470, width: 680, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(31,26,22,.35), rgba(31,26,22,0) 70%)'}} />
              <Abs style={{left: 0, top: 760, width: 1080, height: 760, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 20, transform: `scale(${sx * ap},${sy * ap})`, transformOrigin: '50% 100%', opacity: 1 - o}}><Img src={staticFile('puff/puff_green.png')} style={{height: 720, width: 'auto'}} /></Abs></>; })()}
        </AbsoluteFill>; })()}
        {/* 6 — foto real azul + GLASS chips (cores) */}
        {sc(5) && (() => { const k = prog(f, 486, 586); return <AbsoluteFill style={{background: BK}}>
          <Img src={staticFile('puff/ph_blue_scene.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: '50% 30%', transform: `scale(${lerp(1.04, 1.16, k)}) translateX(${lerp(20, -20, k)}px)`, filter: 'saturate(1.12)'}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,.15) 35%, rgba(0,0,0,0) 60%, rgba(0,0,0,.4) 100%)'}} />
          <Glass f={f} a={494} b={584} text="Escolha" top={230} size={170} />
          <Mask f={f} a={504} b={584} text="a sua cor." top={430} size={100} color={Y} font={FRI} />
          <Chip f={f} a={520} b={584} x={80} y={1330} text="Azul" dot="#2f6bff" glass />
          <Chip f={f} a={528} b={584} x={370} y={1330} text="Marinho" dot="#2b3a5c" glass />
          <Chip f={f} a={536} b={584} x={720} y={1330} text="Verde" dot="#55724a" glass />
        </AbsoluteFill>; })()}
        {/* 7 — NEON: seu canto favorito */}
        {sc(6) && <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 45% at 50% 60%, #1e2a3a 0%, ${BK} 75%)`}}>
          <Neon f={f} a={590} b={664} text="Seu canto" top={300} size={150} />
          <Neon f={f} a={604} b={664} text="favorito." top={470} size={150} />
          <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, zIndex: 15}}><defs><filter id="g2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
            <ellipse cx="540" cy="1480" rx="480" ry="70" fill="none" stroke={NEON} strokeWidth="6" filter="url(#g2)" strokeDasharray="3100" strokeDashoffset={3100 * (1 - prog(f, 592, 616, E.out))} /></svg>
          <Prod f={f} a={600} src="puff/ph_blue_group.png" w={980} x={540} floorY={1500} out={666} shadow={false} />
        </AbsoluteFill>}
        {/* 8 — final (amarelo) */}
        {sc(7) && <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #FFE966 0%, ${Y} 55%, ${Y2} 100%)`}}>
          {(() => { const k = Math.min(1, sp(f, 670, 14, 160)); return <Abs style={{left: 110, top: 380, width: 860, height: 280, borderRadius: 40, background: WHITE, boxShadow: '0 30px 70px rgba(31,26,22,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 30, opacity: k, transform: `translateY(${lerp(80, 0, k)}px) scale(${lerp(0.9, 1, k)})`}}><Img src={staticFile('puff/surgilar_t.png')} style={{width: 720, height: 'auto'}} /></Abs>; })()}
          <Letters f={f} a={680} b={9999} text="Puff Comfy" top={720} size={130} />
          <Track f={f} a={694} b={9999} text="FABRICAÇÃO PRÓPRIA" top={890} size={40} color={ESP} font={PPB} />
          {f >= 704 && <Abs style={{left: 0, top: 990, width: 1080, display: 'flex', justifyContent: 'center', zIndex: 30, transform: `scale(${Math.min(1.05, sp(f, 704, 10, 230))})`}}><div style={{background: INK, color: Y, fontFamily: PP8, fontStyle: 'italic', fontSize: 50, padding: '22px 60px', borderRadius: 60, boxShadow: '0 16px 40px rgba(31,26,22,.3)'}}>Chame no direct</div></Abs>}
          <Prod f={f} a={690} src="puff/puff_green.png" w={250} x={290} floorY={1460} />
          <Prod f={f} a={698} src="puff/ph_blue_group.png" w={420} x={640} floorY={1460} />
          <Burst f={f} a={708} x={540} y={1045} c={INK} />
        </AbsoluteFill>}
      </AbsoluteFill>
      <Wipe f={f} a={S[1] - 8} color={Y} x={540} y={1200} />
      <Wipe f={f} a={S[2] - 8} color={BK} x={730} y={1500} />
      <Wipe f={f} a={S[4] - 8} color={Y} />
      <Wipe f={f} a={S[7] - 8} color={Y} />
      <AbsoluteFill style={{background: '#000', zIndex: 99, opacity: Math.max(1 - prog(f, 0, 5), prog(f, ML_LEN - 8, ML_LEN))}} />
    </AbsoluteFill>
  );
};
