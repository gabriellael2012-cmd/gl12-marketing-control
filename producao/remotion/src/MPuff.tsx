import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import tlj from './mpuff.json';
import {Abs, Bokeh, Caption, clamp, Cta, E, Img, lerp, P, Scene, staticFile, Tags, TL} from './Story';
import {rnd} from './lib';

const tl = tlj as TL;
export const MPUFF_LEN = Math.round(tl.total * 60);
const G = '#C99834', G2 = '#E7B95A', INK = '#2A2523', CREAM = '#F5F0E7', MUT = '#6A615C';
const FR = '"Fr900", Georgia, serif', FRI = '"Fr600i", Georgia, serif', SANS = '"Poppins","Inter",sans-serif';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };
const PW = 506, PH = 582; // puff_one.png

const useFr = () => { const [h] = useState(() => delayRender('fr')); useEffect(() => { Promise.all([new FontFace('Fr900', `url(${staticFile('story/fr900.woff2')})`, {weight: '900'}).load(), new FontFace('Fr600i', `url(${staticFile('story/fr600i.woff2')})`, {style: 'italic', weight: '600'}).load(), new FontFace('Caveat', `url(${staticFile('story/caveat.woff2')})`).load()]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h)); }, [h]); };

const Paper: React.FC<{t: number}> = ({t}) => <>
  <AbsoluteFill style={{background: `radial-gradient(70% 50% at 50% 42%, #FFFDF8 0%, ${CREAM} 55%, #E7DECF 100%)`}} />
  <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}>{Array.from({length: 13}).map((_, i) => <line key={i} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke={G} strokeOpacity={0.09} />)}{Array.from({length: 22}).map((_, i) => <line key={i} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke={G} strokeOpacity={0.09} />)}</svg>
  <Abs style={{inset: 34, border: `1.5px solid ${G}66`, borderRadius: 6, zIndex: 40}} />
</>;
const Puff: React.FC<{x: number; y: number; w: number; sx?: number; sy?: number; rot?: number; z?: number; shadow?: number}> = ({x, y, w, sx = 1, sy = 1, rot = 0, z = 10, shadow = 1}) => { const h = w * PH / PW;
  return <>
    <Abs style={{left: x - w * 0.05, top: y + h * 0.9, width: w * 1.1, height: w * 0.2, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(60,40,20,.45), rgba(60,40,20,0))', zIndex: z - 1, opacity: shadow, transform: `scaleX(${sx})`}} />
    <Img src={staticFile('story/puff_one.png')} style={{position: 'absolute', left: x, top: y, width: w, zIndex: z, transformOrigin: '50% 100%', transform: `rotate(${rot}deg) scale(${sx},${sy})`, filter: 'drop-shadow(0 30px 30px rgba(60,40,20,.25))'}} />
  </>; };
const Big: React.FC<{t: number; at: number; top: number; size: number; color?: string; children: React.ReactNode; it?: boolean}> = ({t, at, top, size, color = INK, children, it}) => { const k = P(t, at, at + 0.4, E.back); return <Abs style={{left: 0, right: 0, top, textAlign: 'center', zIndex: 30, fontFamily: it ? FRI : FR, fontStyle: it ? 'italic' : 'normal', fontWeight: it ? 600 : 900, fontSize: size, color, letterSpacing: '-0.03em', lineHeight: 1, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - Math.min(1, k)) * 40}px) scale(${lerp(0.9, 1, Math.min(1, k))})`}}>{children}</Abs>; };
const Pill: React.FC<{t: number; at: number; x: number; y: number; a: string; b?: string}> = ({t, at, x, y, a, b}) => { const k = P(t, at, at + 0.35, E.back); return <Abs style={{left: x, top: y, zIndex: 35, transform: `scale(${k})`, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 40, padding: '16px 26px', boxShadow: '0 18px 36px -14px rgba(60,40,20,.45)', fontFamily: SANS, whiteSpace: 'nowrap'}}><i style={{width: 16, height: 16, borderRadius: '50%', background: G, boxShadow: `0 0 0 6px ${G}40`}} /><div><b style={{display: 'block', fontSize: 30, color: INK}}>{a}</b>{b && <span style={{fontSize: 20, color: MUT, fontWeight: 600}}>{b}</span>}</div></Abs>; };
const Flakes: React.FC<{t: number; a: number; b: number; cx: number; top: number; bottom: number; w: number}> = ({t, a, b, cx, top, bottom, w}) => <>{Array.from({length: 90}).map((_, i) => {
  const t0 = a + rnd(i) * (b - a - 0.6); const k = clamp((t - t0) / 0.9); if (k <= 0) return null;
  const isFoam = i % 5 === 0; const land = bottom - (rnd(i + 7) * (bottom - top) * clamp((t0 - a) / (b - a)) * 0.9);
  const x = cx + (rnd(i + 3) - 0.5) * w * (0.4 + 0.6 * k); const y = lerp(top - 200, land, E.inq(k) * 0.4 + k * 0.6);
  const r = isFoam ? 14 + rnd(i) * 8 : 9 + rnd(i + 1) * 6;
  return <Abs key={i} style={{left: x - r, top: y - r, width: r * 2, height: isFoam ? r * 1.5 : r * 2, borderRadius: isFoam ? '40%' : '50%', background: isFoam ? '#F2D7C4' : '#FFFFFF', boxShadow: 'inset -3px -4px 0 rgba(0,0,0,.08), 0 3px 6px rgba(0,0,0,.12)', zIndex: 12, transform: `rotate(${i * 37}deg)`}} />;
})}</>;
const Zipper: React.FC<{t: number; a: number; x: number; y: number; w: number}> = ({t, a, x, y, w}) => { const k = P(t, a, a + 1.1, E.io); return <Abs style={{left: x, top: y, width: w, height: 60, zIndex: 25}}>
  <svg width={w} height={60}>{Array.from({length: Math.floor(w / 16)}).map((_, i) => { const xx = i * 16 + 8; const closed = xx < k * w; return <rect key={i} x={xx - 5} y={closed ? 24 : (i % 2 ? 10 : 38)} width={10} height={12} rx={2} fill={closed ? '#3a3a3a' : '#6a6a6a'} />; })}</svg>
  <div style={{position: 'absolute', left: k * w - 30, top: 8, width: 60, height: 44, borderRadius: 10, background: 'linear-gradient(180deg,#d9d9d9,#8f8f8f)', boxShadow: '0 6px 12px rgba(0,0,0,.35)'}} />
</Abs>; };

export const MPuff: React.FC = () => {
  useFr();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(7) + 0.35;
  // queda inicial
  const drop = P(t, 0.25, 0.75, E.inq); const land = t > 0.75 ? Math.exp(-(t - 0.75) * 7) * Math.sin((t - 0.75) * 30) : 0;
  const shake = t > 0.75 && t < 1.1 ? Math.sin(t * 90) * 10 * (1.1 - t) / 0.35 : 0;
  return <AbsoluteFill style={{background: CREAM, fontFamily: SANS}}>
    {/* 0 gancho */}
    <Scene t={t} a={0} b={L(1) - 0.1} base={1} zoom={[1.0, 1.06]}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
        <Paper t={t} />
        <Puff x={540 - 260} y={lerp(-700, 560, drop)} w={520} sx={1 + land * 0.12} sy={1 - land * 0.12} />
        <Big t={t} at={0.75} top={230} size={210} color={INK}>160 kg?</Big>
        <Big t={t} at={1.0} top={450} size={54} color={G} it>por que esse puff aguenta?</Big>
      </div>
    </Scene>
    {/* 1 vista explodida */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} base={1} zoom={[1.0, 1.08]}>
      <Paper t={t} />
      {(() => { const k = P(t, L(1) + 0.3, L(1) + 1.1, E.io); const w = 560, h = w * PH / PW, x = 260, y = 520;
        return <>
          <Abs style={{left: x + w * 0.12, top: y + h * 0.1, width: w * 0.76, height: h * 0.82, borderRadius: '45% 45% 48% 48% / 30% 30% 70% 70%', background: 'radial-gradient(circle at 50% 60%, #fff 0 30%, #F6EFE4 70%)', zIndex: 9, opacity: k, boxShadow: `inset 0 0 0 4px ${G}88`}}>
            {Array.from({length: 70}).map((_, i) => <div key={i} style={{position: 'absolute', left: `${8 + rnd(i) * 84}%`, top: `${12 + rnd(i + 9) * 80}%`, width: i % 5 ? 16 : 22, height: i % 5 ? 16 : 16, borderRadius: i % 5 ? '50%' : '40%', background: i % 5 ? '#fff' : '#F2D7C4', boxShadow: '0 2px 4px rgba(0,0,0,.15)'}} />)}
          </Abs>
          <div style={{position: 'absolute', left: x - k * 170, top: y, width: w / 2, height: h + 40, overflow: 'hidden', zIndex: 11, transform: `rotate(${-k * 8}deg)`}}><Img src={staticFile('story/puff_one.png')} style={{width: w}} /></div>
          <div style={{position: 'absolute', left: x + w / 2 + k * 170, top: y, width: w / 2, height: h + 40, overflow: 'hidden', zIndex: 11, transform: `rotate(${k * 8}deg)`}}><Img src={staticFile('story/puff_one.png')} style={{width: w, marginLeft: -w / 2}} /></div>
        </>; })()}
      <Big t={t} at={W(1, '400')} top={200} size={200} color={INK}>400 L</Big>
      <Big t={t} at={W(1, '400') + 0.25} top={410} size={52} color={G} it>de enchimento</Big>
    </Scene>
    {/* 2 flocos 80/20 */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} base={1} zoom={[1.0, 1.05]}>
      <Paper t={t} />
      <svg style={{position: 'absolute', left: 290, top: 470, zIndex: 8}} width={500} height={620}><path d="M250 20 C330 20 360 140 420 300 C470 430 470 600 250 600 C30 600 30 430 80 300 C140 140 170 20 250 20 Z" fill="rgba(47,90,200,.08)" stroke={G} strokeWidth={5} strokeDasharray="14 10" /></svg>
      <Flakes t={t} a={L(2) - 0.1} b={L(3)} cx={540} top={560} bottom={1060} w={300} />
      <Abs style={{left: 130, right: 130, top: 1150, zIndex: 30}}>
        <div style={{display: 'flex', height: 74, borderRadius: 18, overflow: 'hidden', boxShadow: '0 18px 36px -16px rgba(60,40,20,.5)', background: '#fff'}}>
          <div style={{width: `${80 * P(t, W(2, 'isopor') - 0.6, W(2, 'isopor') + 0.4)}%`, background: G, color: '#fff', display: 'flex', alignItems: 'center', paddingLeft: 22, fontWeight: 800, fontSize: 32, whiteSpace: 'nowrap', overflow: 'hidden'}}>80% isopor</div>
          <div style={{width: `${20 * P(t, W(2, 'espuma') - 0.4, W(2, 'espuma') + 0.3)}%`, background: INK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 24, overflow: 'hidden'}}>20%</div>
        </div>
      </Abs>
      <Big t={t} at={L(2)} top={210} size={96} color={INK}>flocos de</Big>
      <Big t={t} at={L(2) + 0.2} top={320} size={64} color={G} it>isopor + espuma</Big>
    </Scene>
    {/* 3 revestimento + zíper */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} base={1} zoom={[1.0, 1.06]}>
      <AbsoluteFill style={{background: '#13235C'}} />
      {(() => { const k = clamp((t - L(3)) / (L(4) - L(3))); return <Img src={staticFile('story/puff_one.png')} style={{position: 'absolute', width: PW * 4.2, left: lerp(-900, -1150, k), top: lerp(-500, -620, k), filter: 'contrast(1.08)'}} />; })()}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,16,40,.0) 40%, rgba(10,16,40,.55) 100%)'}} />
      <Pill t={t} at={W(3, 'corano')} x={150} y={330} a="Corano Cipatex Premium" b="revestimento do Puff Comfy" />
      <Zipper t={t} a={W(3, 'zíper') - 0.2} x={120} y={820} w={840} />
      <Pill t={t} at={W(3, 'zíper') + 0.4} x={300} y={920} a="Zíper discreto" />
    </Scene>
    {/* 4 teste 160 kg */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} base={1} zoom={[1.0, 1.04]}>
      <Paper t={t} />
      {(() => { const hit = W(4, 'aguenta') + 0.35; const k = P(t, hit - 0.45, hit, E.inq); const sq = t > hit ? 0.14 * (1 - Math.exp(-(t - hit) * 10)) : 0; const wob = t > hit ? Math.exp(-(t - hit) * 6) * Math.sin((t - hit) * 26) * 0.03 : 0;
        const py = 640, w = 520, h = w * PH / PW; const topPuff = py + h * (sq + wob);
        return <>
          <Puff x={280} y={py} w={w} sx={1 + sq * 0.6 + wob} sy={1 - sq - wob} />
          <Abs style={{left: 470, top: lerp(-400, topPuff - 150, k), width: 340, height: 210, zIndex: 20, borderRadius: 18, background: 'linear-gradient(180deg,#3B3532,#1E1A18)', boxShadow: '0 20px 40px rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: FR, fontSize: 92, letterSpacing: '-0.03em'}}>160 kg</Abs>
          {t > hit && t < hit + 0.6 && Array.from({length: 14}).map((_, i) => { const d = (t - hit) / 0.6; const ang = (i / 14) * Math.PI * 2; return <Abs key={i} style={{left: 540 + Math.cos(ang) * 340 * d, top: topPuff + 40 + Math.sin(ang) * 120 * d, width: 14, height: 14, borderRadius: '50%', background: G2, opacity: 1 - d, zIndex: 21}} />; })}
        </>; })()}
      <Big t={t} at={W(4, '160')} top={210} size={150} color={INK}>ATÉ 160 KG</Big>
    </Scene>
    {/* 5 medidas */}
    <Scene t={t} a={L(5) - 0.1} b={L(6) - 0.1} base={1} zoom={[1.0, 1.05]}>
      <Paper t={t} />
      <Puff x={330} y={540} w={480} />
      {(() => { const kv = P(t, W(5, 'metro') - 0.1, W(5, 'metro') + 0.6, E.io), kh = P(t, W(5, 'noventa') - 0.1, W(5, 'noventa') + 0.6, E.io); const h = 480 * PH / PW;
        return <svg style={{position: 'absolute', inset: 0, zIndex: 20}} width={1080} height={1920}>
          <path d={`M260 540 V${540 + h}`} stroke={INK} strokeWidth={4} strokeDasharray={h} strokeDashoffset={h * (1 - kv)} /><path d={`M242 540 H278 M242 ${540 + h} H278`} stroke={INK} strokeWidth={4} opacity={kv} />
          <path d={`M330 ${540 + h + 60} H810`} stroke={INK} strokeWidth={4} strokeDasharray={480} strokeDashoffset={480 * (1 - kh)} /><path d={`M330 ${540 + h + 42} V${540 + h + 78} M810 ${540 + h + 42} V${540 + h + 78}`} stroke={INK} strokeWidth={4} opacity={kh} />
        </svg>; })()}
      <Pill t={t} at={W(5, 'metro')} x={60} y={760} a="1,10 m" b="comprimento" />
      <Pill t={t} at={W(5, 'noventa')} x={420} y={1150} a="0,90 m" b="largura" />
      <Big t={t} at={W(5, 'pesa')} top={230} size={170} color={INK}>5 kg</Big>
      <Big t={t} at={W(5, 'pesa') + 0.2} top={410} size={52} color={G} it>é o peso do puff</Big>
    </Scene>
    {/* 6 fabricação própria */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} base={1} zoom={[1.0, 1.06]}>
      <Paper t={t} />
      <Puff x={330} y={640} w={440} />
      {(() => { const k = P(t, W(6, 'fabricado'), W(6, 'fabricado') + 0.45, E.back); return <Abs style={{left: 290, top: 230, width: 500, height: 500, zIndex: 25, transform: `rotate(${-10 + (1 - Math.min(1, k)) * 40}deg) scale(${lerp(1.8, 1, Math.min(1, k))})`, opacity: Math.min(1, k * 1.5)}}>
        <svg width={500} height={500} viewBox="0 0 500 500"><defs><path id="c" d="M250 250 m-190 0 a190 190 0 1 1 380 0 a190 190 0 1 1 -380 0" /></defs>
          <circle cx={250} cy={250} r={235} fill="none" stroke={G} strokeWidth={8} /><circle cx={250} cy={250} r={150} fill={INK} />
          <text fontFamily="Poppins, sans-serif" fontWeight={800} fontSize={30} fill={G}><textPath href="#c" textLength={1170} lengthAdjust="spacing">FABRICAÇÃO PRÓPRIA · SURGILAR · FABRICAÇÃO PRÓPRIA · SURGILAR ·</textPath></text>
          <text x={250} y={240} textAnchor="middle" fontFamily="Fr900, Georgia, serif" fontSize={64} fill="#fff">Puff</text><text x={250} y={300} textAnchor="middle" fontFamily="Fr900, Georgia, serif" fontSize={56} fill={G2}>Comfy</text></svg></Abs>; })()}
      <Big t={t} at={W(6, 'revenda')} top={1130} size={58} color={INK}>não é revenda</Big>
    </Scene>
    {/* 7 cores */}
    <Scene t={t} a={L(7) - 0.1} b={ctaA} base={1} zoom={[1.0, 1.04]}>
      <Paper t={t} />
      <Big t={t} at={L(7)} top={230} size={110} color={INK}>Várias cores.</Big>
      <Big t={t} at={W(7, 'mesmo')} top={360} size={84} color={G} it>Mesmo preço.</Big>
      {['puff1', 'puff2', 'puff5', 'puff6', 'puff9', 'puff12'].map((c, i) => { const k = P(t, L(7) + 0.1 + i * 0.12, L(7) + 0.5 + i * 0.12, E.back); const col = i % 3, row = Math.floor(i / 3);
        return <Abs key={c} style={{left: 140 + col * 275, top: 560 + row * 285, width: 250, height: 250, borderRadius: 26, overflow: 'hidden', background: '#fff', zIndex: 20, transform: `scale(${k}) rotate(${(i % 2 ? 2 : -2) * (1 - Math.min(1, k))}deg)`, boxShadow: '0 18px 36px -14px rgba(60,40,20,.45)'}}><Img src={staticFile(`story/cores/${c}.jpg`)} style={{width: '125%', marginLeft: '-12.5%', marginTop: '-10%'}} /></Abs>; })}
      <Bokeh t={t} n={10} color="231,185,90" />
    </Scene>
    <Cta t={t} a={ctaA} pressAt={W(8, 'surgilar') + 0.4} callAt={W(8, 'chama')} handle="@surgilar" accent={G} bg="#14110E"
      logo={<div style={{width: 300, height: 300, borderRadius: 60, background: CREAM, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 80px ${G}55`}}><Img src={staticFile('story/surgilar_logo.png')} style={{width: 250}} /></div>}
      title="SURGILAR" sub="Puff Comfy · fabricação própria" callA="Chama no" callB="DIRECT" />
    <Caption t={t} tl={tl} accent={G} keys={['160', 'quilos', '400', 'litros', 'isopor', 'espuma', 'corano', 'zíper', 'kg', 'cinco', '5', 'própria', 'revenda', 'cores', 'preço']} hide={[8]} until={ctaA} top={1420} ink={(tt) => !(tt > L(3) - 0.1 && tt < L(4) - 0.1)} />
    <Tags t={t} total={tl.total} label="Conteúdo gerado por IA" color={t < LE(7) + 0.4 ? '#6A615C99' : '#ffffff66'} />
  </AbsoluteFill>;
};
