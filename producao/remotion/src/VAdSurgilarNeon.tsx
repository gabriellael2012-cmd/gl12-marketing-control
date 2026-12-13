import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog, rnd} from './lib';

export const NEON_LEN = 570;
const BK = '#0a0908', GOLD = '#F2B829', NEON = '#FFD36B', GREEN = '#7FB069', BROWN = '#5A3A22', CREAM = '#F6F1E9';
const PP = 'PP900i, "Inter", sans-serif', PP8 = 'PP800i, "Inter", sans-serif', PPN = 'PP600, "Inter", sans-serif', FRI = 'Fr600i, Georgia, serif';
const sp = (f: number, a: number, d = 13, st = 190) => spring({frame: f - a, fps: 30, config: {damping: d, stiffness: st}});
const useFonts = () => {
  const [h] = useState(() => delayRender('fontes'));
  useEffect(() => { Promise.all([
    new FontFace('PP900i', `url(${staticFile('puff/pp900i.woff2')})`, {style: 'italic', weight: '900'}).load(),
    new FontFace('PP800i', `url(${staticFile('puff/pp800i.woff2')})`, {style: 'italic', weight: '800'}).load(),
    new FontFace('PP600', `url(${staticFile('puff/pp600.woff2')})`, {weight: '600'}).load(),
    new FontFace('Fr600i', `url(${staticFile('puff/fr600i.woff2')})`, {style: 'italic', weight: '600'}).load(),
  ]).then((fs) => { fs.forEach((x) => (document as any).fonts.add(x)); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
};
const neonShadow = (c = NEON, k = 1) => `0 0 ${6 * k}px ${c}, 0 0 ${18 * k}px ${c}, 0 0 ${42 * k}px ${GOLD}, 0 0 ${90 * k}px rgba(242,184,41,.55)`;
// palavra em NEON (pisca ao acender)
const Neon: React.FC<{f: number; a: number; b: number; text: string; top: number; size: number; color?: string; font?: string}> = ({f, a, b, text, top, size, color = NEON, font = PP}) => {
  if (f < a || f >= b) return null;
  const d = f - a, flick = d < 10 ? [1, 0.15, 1, 0.3, 1, 1, 0.5, 1, 1, 1][d] : 0.92 + 0.08 * Math.sin(f * 0.7), o = 1 - prog(f, b - 6, b);
  return <Abs style={{left: 0, top, width: 1080, textAlign: 'center', zIndex: 30, fontFamily: font, fontStyle: 'italic', fontSize: size, lineHeight: 1, letterSpacing: '-0.03em', color: '#fff8e1', opacity: flick * o, textShadow: neonShadow(color, 1), transform: `scale(${lerp(1.08, 1, prog(f, a, a + 10, E.out))})`}}>{text}</Abs>;
};
// palavra em VIDRO
const Glass: React.FC<{f: number; a: number; b: number; text: string; top: number; size: number}> = ({f, a, b, text, top, size}) => {
  if (f < a || f >= b) return null; const k = Math.min(1, sp(f, a, 14, 180)), o = 1 - prog(f, b - 6, b), sheen = ((f - a) * 14) % 1600 - 300;
  return <Abs style={{left: 0, top, width: 1080, textAlign: 'center', zIndex: 30, opacity: k * o, transform: `translateY(${lerp(60, 0, k)}px)`}}>
    <span style={{fontFamily: PP, fontStyle: 'italic', fontSize: size, lineHeight: 1.05, letterSpacing: '-0.035em', color: 'transparent', backgroundImage: `linear-gradient(115deg, rgba(255,255,255,.55) 0%, rgba(255,255,255,.12) 38%, rgba(255,255,255,.95) ${lerp(40, 60, (sheen + 300) / 1600)}%, rgba(255,255,255,.18) 70%, rgba(255,255,255,.6) 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextStroke: '2px rgba(255,255,255,.55)', filter: 'drop-shadow(0 10px 30px rgba(0,0,0,.6)) drop-shadow(0 0 1px rgba(255,255,255,.8))', paddingRight: 20}}>{text}</span>
  </Abs>;
};
const Small: React.FC<{f: number; a: number; b: number; text: string; top: number; size?: number; color?: string; serif?: boolean}> = ({f, a, b, text, top, size = 48, color = '#e9e2d6', serif}) => {
  if (f < a || f >= b) return null; const k = Math.min(1, sp(f, a, 14, 200)), o = 1 - prog(f, b - 6, b);
  return <Abs style={{left: 0, top, width: 1080, textAlign: 'center', zIndex: 30, opacity: k * o, transform: `translateY(${lerp(24, 0, k)}px)`, fontFamily: serif ? FRI : PPN, fontStyle: serif ? 'italic' : 'normal', fontSize: size, color, letterSpacing: serif ? '0' : '0.01em'}}>{text}</Abs>;
};
// selo de vidro
const Chip: React.FC<{f: number; a: number; b: number; x: number; y: number; text: string; dot?: string; rot?: number}> = ({f, a, b, x, y, text, dot = GOLD, rot = 0}) => {
  if (f < a || f >= b) return null; const k = sp(f, a, 11, 230), o = 1 - prog(f, b - 6, b);
  return <Abs style={{left: x, top: y + Math.sin((f + x) * 0.06) * 6, zIndex: 35, opacity: Math.min(1, k) * o, transform: `scale(${Math.min(1.06, k)}) rotate(${rot}deg)`, display: 'flex', alignItems: 'center', gap: 14, padding: '16px 28px', borderRadius: 44, background: 'linear-gradient(135deg, rgba(255,255,255,.18), rgba(255,255,255,.05))', border: '1.5px solid rgba(255,255,255,.28)', backdropFilter: 'blur(18px)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 14px 40px rgba(0,0,0,.45)', fontFamily: PPN, fontSize: 36, color: '#fff'}}>
    <span style={{width: 16, height: 16, borderRadius: 8, background: dot, boxShadow: `0 0 12px ${dot}`}} />{text}
  </Abs>;
};
const Spark: React.FC<{f: number; a: number; b: number; x: number; y: number; s?: number; c?: string}> = ({f, a, b, x, y, s = 60, c = NEON}) => {
  if (f < a || f >= b) return null; const k = sp(f, a, 8, 260);
  return <Abs style={{left: x, top: y, zIndex: 34, fontFamily: PPN, fontSize: s, color: c, textShadow: `0 0 14px ${c}`, opacity: (0.7 + 0.3 * Math.sin(f * 0.4 + x)) * (1 - prog(f, b - 6, b)), transform: `scale(${Math.min(1.2, k)}) rotate(${(f - a) * 3}deg)`}}>+</Abs>;
};
const Floor: React.FC<{glow?: string}> = ({glow = GOLD}) => <>
  <Abs style={{left: 140, top: 1440, width: 800, height: 120, borderRadius: '50%', background: `radial-gradient(ellipse, ${glow}55, rgba(0,0,0,0) 70%)`, filter: 'blur(6px)'}} />
  <Abs style={{left: 0, top: 0, width: 1080, height: 1920, background: 'radial-gradient(ellipse 60% 40% at 50% 8%, rgba(255,240,200,.16), rgba(0,0,0,0) 70%)'}} />
</>;

export const VAdSurgilarNeon: React.FC = () => {
  useFonts(); const f = useCurrentFrame();
  // camera: punch em cada corte
  const CUTS = [0, 78, 186, 300, 402, 486];
  let zoom = 1; for (const c of CUTS) if (f >= c && f < c + 8) zoom = lerp(1.08, 1, E.out((f - c) / 8));
  const flash = 0;
  // puff (cena 2)
  const P0 = 84, land = P0 + 12;
  let py = 0, sx = 1, sy = 1;
  if (f < land) py = lerp(-1500, 0, Math.pow(prog(f, P0, land, (t) => t), 2)); else { const k = f - land, s = Math.exp(-k / 6) * Math.cos(k * 0.55); sy = 1 - 0.2 * s; sx = 1 + 0.12 * s; }
  const breathe = 1 + 0.008 * Math.sin(f * 0.12);
  // voo (cena 4)
  const FL0 = 306, FL1 = 350, tf = prog(f, FL0, FL1, E.io);
  const fx = lerp(-260, 540, tf), fy = lerp(560, 1060, tf) - Math.sin(tf * Math.PI) * 420, frot = lerp(-40, 0, tf);
  const fland = f - FL1; let fsx = 1, fsy = 1; if (fland >= 0) { const s = Math.exp(-fland / 6) * Math.cos(fland * 0.55); fsy = 1 - 0.18 * s; fsx = 1 + 0.1 * s; }
  return (
    <AbsoluteFill style={{background: BK, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        {/* grade sutil */}
        {Array.from({length: 13}).map((_, i) => <Abs key={i} style={{left: i * 90, top: 0, width: 1, height: 1920, background: 'rgba(255,255,255,.035)'}} />)}

        {/* ===== CENA 1: gancho ===== */}
        {f < 80 && <>
          <Small f={f} a={4} b={78} text="Conforto não é" top={640} size={58} />
          <Neon f={f} a={16} b={78} text="LUXO." top={730} size={260} />
          <Small f={f} a={34} b={78} text="é escolha." top={1030} size={84} color={GOLD} serif />
          <Spark f={f} a={22} b={78} x={150} y={700} /><Spark f={f} a={28} b={78} x={860} y={980} s={44} c={GREEN} />
        </>}

        {/* ===== CENA 2: produto ===== */}
        {f >= 78 && f < 188 && <>
          <Floor glow={GREEN} />
          <Glass f={f} a={90} b={186} text="Puff Comfy" top={300} size={170} />
          <Abs style={{left: 0, top: 640, width: 1080, height: 860, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 20, transform: `translateY(${py}px) scale(${sx * breathe},${sy * breathe})`, transformOrigin: '50% 100%'}}>
            <Img src={staticFile('puff/puff_green.png')} style={{height: 820, width: 'auto', filter: 'brightness(1.32) saturate(1.2) contrast(1.06) drop-shadow(0 0 50px rgba(127,176,105,.45))'}} />
          </Abs>
          <Chip f={f} a={110} b={186} x={70} y={720} text="fabricação própria" rot={-4} />
          <Chip f={f} a={122} b={186} x={600} y={900} text="aguenta 160 kg" dot={GREEN} rot={3} />
          <Chip f={f} a={134} b={186} x={110} y={1180} text="verde & azul" dot="#3b7bff" rot={-2} />
          <Spark f={f} a={114} b={186} x={900} y={560} />
        </>}

        {/* ===== CENA 3: celular + clique ===== */}
        {f >= 186 && f < 302 && (() => { const k = sp(f, 188, 15, 130), tap = 238, pr = f >= tap && f < tap + 6;
          return <>
            <Small f={f} a={190} b={300} text="Gostou?" top={250} size={64} />
            <Neon f={f} a={200} b={300} text="Do direct…" top={330} size={150} font={PP8} />
            <Abs style={{left: 270, top: lerp(1900, 560, Math.min(1, k)), width: 540, height: 1080, borderRadius: 70, zIndex: 20, background: 'linear-gradient(160deg, rgba(255,255,255,.14), rgba(255,255,255,.04))', border: '2px solid rgba(255,255,255,.3)', backdropFilter: 'blur(20px)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.4), 0 40px 100px rgba(0,0,0,.6)', padding: 22}}>
              <div style={{width: '100%', height: '100%', borderRadius: 52, background: '#14110e', overflow: 'hidden', position: 'relative'}}>
                <div style={{position: 'absolute', left: 190, top: 14, width: 120, height: 30, borderRadius: 16, background: '#000'}} />
                <div style={{position: 'absolute', left: 30, top: 70, fontFamily: PPN, fontSize: 26, color: '#bdb3a4'}}>surgilar</div>
                <div style={{position: 'absolute', left: 30, top: 120, width: 436, height: 520, borderRadius: 28, background: `radial-gradient(circle at 50% 40%, #3a2e22, #1a1510)`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}><Img src={staticFile('puff/puff_green.png')} style={{height: 470, width: 'auto', filter: 'brightness(1.3) saturate(1.15)'}} /></div>
                <div style={{position: 'absolute', left: 30, top: 670, fontFamily: PP, fontStyle: 'italic', fontSize: 44, color: '#fff'}}>Puff Comfy</div>
                <div style={{position: 'absolute', left: 30, top: 730, fontFamily: PPN, fontSize: 24, color: GOLD}}>fabricação própria</div>
                <div style={{position: 'absolute', left: 30, top: 820, width: 436, height: 96, borderRadius: 48, background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: PP8, fontStyle: 'italic', fontSize: 36, color: BK, transform: `scale(${pr ? 0.93 : 1})`, boxShadow: f >= tap ? `0 0 40px ${GOLD}` : 'none'}}>Chame no direct</div>
              </div>
            </Abs>
            {/* dedo */}
            {f >= 214 && <Abs style={{left: lerp(960, 700, prog(f, 214, tap, E.io)), top: lerp(1720, 1470, prog(f, 214, tap, E.io)), width: 76, height: 76, borderRadius: 38, zIndex: 40, background: 'rgba(255,255,255,.28)', border: '3px solid rgba(255,255,255,.9)', boxShadow: '0 0 20px rgba(255,255,255,.5)', transform: `scale(${pr ? 0.8 : 1})`, opacity: 1 - prog(f, 262, 272)}} />}
            {f >= tap && f < tap + 16 && <Abs style={{left: 738 - (f - tap) * 14, top: 1508 - (f - tap) * 14, width: (f - tap) * 28, height: (f - tap) * 28, borderRadius: '50%', border: `4px solid ${NEON}`, opacity: 1 - (f - tap) / 16, zIndex: 39}} />}
            <Spark f={f} a={242} b={300} x={180} y={1300} /><Spark f={f} a={248} b={300} x={860} y={700} s={44} c={GREEN} />
          </>; })()}

        {/* ===== CENA 4: voa pro seu canto (sala em neon) ===== */}
        {f >= 300 && f < 404 && <>
          <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, zIndex: 10}}>
            {(() => { const d = prog(f, 302, 330, E.out); const st = {fill: 'none', strokeWidth: 6, strokeLinecap: 'round' as const, strokeDasharray: 2000, strokeDashoffset: 2000 * (1 - d), filter: 'url(#gl)'};
              return <>
                <defs><filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
                <rect x="620" y="560" width="300" height="380" rx="10" stroke={NEON} {...st} /><line x1="770" y1="560" x2="770" y2="940" stroke={NEON} {...st} /><line x1="620" y1="750" x2="920" y2="750" stroke={NEON} {...st} />
                <path d="M120 1060 L120 860 Q120 800 180 800 L230 800 Q290 800 290 860 L290 1060" stroke={GREEN} {...st} /><path d="M205 800 Q160 690 205 620 Q250 690 205 800" stroke={GREEN} {...st} /><path d="M205 800 Q300 720 330 650" stroke={GREEN} {...st} />
                <ellipse cx="540" cy="1520" rx="420" ry="70" stroke={GOLD} {...st} />
                <line x1="40" y1="1520" x2="1040" y2="1520" stroke="rgba(255,255,255,.25)" {...st} strokeWidth={3} />
              </>; })()}
          </svg>
          {f < FL1 && [1, 2, 3, 4].map((i) => { const t2 = prog(f - i * 2, FL0, FL1, E.io); return <Abs key={i} style={{left: lerp(-260, 540, t2) - 180, top: lerp(560, 1060, t2) - Math.sin(t2 * Math.PI) * 420, width: 360, height: 460, zIndex: 14, opacity: 0.18 - i * 0.035}}><Img src={staticFile('puff/puff_green.png')} style={{width: 360, height: 'auto', filter: 'blur(4px) brightness(1.3)'}} /></Abs>; })}
          <Abs style={{left: fx - 210, top: fy, width: 420, height: 470, zIndex: 20, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', transform: `rotate(${frot}deg) scale(${fsx},${fsy})`, transformOrigin: '50% 100%', opacity: prog(f, FL0, FL0 + 4)}}>
            <Img src={staticFile('puff/puff_green.png')} style={{width: 400, height: 'auto', filter: 'brightness(1.3) saturate(1.2) drop-shadow(0 0 30px rgba(127,176,105,.5))'}} />
          </Abs>
          <Neon f={f} a={336} b={402} text="…pro seu canto." top={280} size={118} font={PP8} />
        </>}

        {/* ===== CENA 5: cores reais em vidro ===== */}
        {f >= 402 && f < 488 && <>
          <Glass f={f} a={404} b={486} text="Escolha" top={250} size={170} />
          <Small f={f} a={414} b={486} text="a sua cor." top={460} size={92} color={GOLD} serif />
          {[0, 1].map((i) => { const k = Math.min(1, sp(f, 410 + i * 8, 14, 150)), o = prog(f, 478, 486);
            return <Abs key={i} style={{left: 80 + i * 480, top: 640, width: 440, height: 700, zIndex: 20, borderRadius: 40, padding: 12, background: 'linear-gradient(160deg, rgba(255,255,255,.2), rgba(255,255,255,.04))', border: '1.5px solid rgba(255,255,255,.3)', backdropFilter: 'blur(16px)', boxShadow: `0 0 60px ${i ? 'rgba(59,123,255,.25)' : 'rgba(127,176,105,.25)'}, 0 30px 70px rgba(0,0,0,.6)`, transform: `translateY(${lerp(900, 0, k) + o * 900}px) rotate(${i ? 3 : -3}deg)`}}>
              <div style={{width: '100%', height: '100%', borderRadius: 30, overflow: 'hidden', position: 'relative'}}>
                <Sequence from={410}>{i === 0 ? <OffthreadVideo src={staticFile('clipA.mp4')} muted startFrom={120} style={{width: 416, height: 676, objectFit: 'cover', objectPosition: '30% 70%'}} /> : <OffthreadVideo src={staticFile('clipB.mp4')} muted startFrom={290} style={{width: 416, height: 676, objectFit: 'cover', objectPosition: '50% 92%', transform: 'scale(1.5)', transformOrigin: '50% 92%'}} />}</Sequence>
              </div>
              <Abs style={{left: 30, bottom: 30, padding: '10px 22px', borderRadius: 30, background: 'rgba(10,9,8,.55)', border: '1px solid rgba(255,255,255,.3)', backdropFilter: 'blur(10px)', fontFamily: PPN, fontSize: 30, color: '#fff', letterSpacing: '0.08em'}}>{i ? 'AZUL' : 'VERDE'}</Abs>
            </Abs>; })}
        </>}

        {/* ===== CENA 6: final ===== */}
        {f >= 486 && <>
          <Abs style={{left: 0, top: 0, width: 1080, height: 1920, background: `radial-gradient(ellipse 70% 40% at 50% 45%, ${BROWN}66, rgba(0,0,0,0) 70%)`}} />
          {(() => { const k = Math.min(1, sp(f, 490, 14, 160)); return <Abs style={{left: 120, top: 620, width: 840, height: 300, zIndex: 20, borderRadius: 40, background: 'linear-gradient(135deg, rgba(246,241,233,.95), rgba(246,241,233,.8))', border: '1.5px solid rgba(255,255,255,.6)', boxShadow: `0 0 80px rgba(242,184,41,.25), inset 0 1px 0 #fff`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: k, transform: `translateY(${lerp(60, 0, k)}px) scale(${lerp(0.92, 1, k)})`}}><Img src={staticFile('puff/surgilar_t.png')} style={{width: 700, height: 'auto'}} /></Abs>; })()}
          <Small f={f} a={502} b={9999} text="Puff Comfy · fabricação própria" top={980} size={54} color="#efe6d6" serif />
          {f >= 512 && <Abs style={{left: 0, top: 1100, width: 1080, display: 'flex', justifyContent: 'center', zIndex: 30, transform: `scale(${Math.min(1.05, sp(f, 512, 11, 230))})`}}><div style={{padding: '20px 56px', borderRadius: 60, border: `3px solid ${NEON}`, fontFamily: PP8, fontStyle: 'italic', fontSize: 48, color: '#fff8e1', textShadow: neonShadow(NEON, 0.7), boxShadow: `0 0 24px ${GOLD}, inset 0 0 24px rgba(242,184,41,.35)`}}>Chame no direct</div></Abs>}
          <Spark f={f} a={516} b={9999} x={160} y={1080} /><Spark f={f} a={520} b={9999} x={880} y={640} s={44} c={GREEN} />
        </>}
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash, zIndex: 95}} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.6) 100%)', zIndex: 96, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000', zIndex: 99, opacity: Math.max(1 - prog(f, 0, 5), prog(f, NEON_LEN - 8, NEON_LEN))}} />
    </AbsoluteFill>
  );
};
