import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog, rnd} from './lib';

export const VGC_TOTAL = 840;
const BLUE = '#2F6BFF', LIME = '#C8F53A', INK = '#05070d';
const SANS = '"Inter","Inter Display",Helvetica,Arial,sans-serif';
const SERIF = 'PFIt, "Liberation Serif", Georgia, serif';
// cenas
const S2 = 75, S3 = 111, S4 = 216, S5 = 336, S6 = 576, S7 = 708, END = 828;
type Clip = {file: string; at: number; n: number; from?: number};
const TRAIN: Clip[] = [];
const FIGHT: Clip[] = [];
{let t = S4; for (const [file, n] of [['film4/n02.mp4', 24], ['film3/p13.mp4', 12], ['film3/p14.mp4', 30], ['film3/p15.mp4', 6], ['film5/a4.mp4', 24], ['film4/n03.mp4', 24]] as [string, number][]) { TRAIN.push({file, at: t, n}); t += n; }}
{let t = S5; for (const [file, n] of [['film3/p22.mp4', 24], ['film3/p05.mp4', 24], ['film3/p25.mp4', 12], ['film3/p26.mp4', 36], ['film3/p27.mp4', 12], ['PHOTO3', 12], ['film3/p28.mp4', 24], ['film3/p29.mp4', 12], ['film3/p30.mp4', 36], ['film3/p31.mp4', 12], ['film3/p36.mp4', 36]] as [string, number][]) { FIGHT.push({file, at: t, n}); t += n; }}
const PHOTO3_AT = FIGHT.find((c) => c.file === 'PHOTO3')!.at;
const ZOOM_AT = FIGHT.find((c) => c.file === 'film3/p28.mp4')!.at;

const sp = (f: number, a: number, d = 11, st = 190) => spring({frame: f - a, fps: 30, config: {damping: d, stiffness: st}});

const Pixels: React.FC<{f: number; at: number; colors?: string[]}> = ({f, at, colors = [BLUE, INK, '#ffffff']}) => {
  const d = f - at; if (d < -5 || d > 5) return null;
  const cs = 90, cols = 12, rows = 22; const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = rnd(r * 31 + c * 7 + at), on = d < 0 ? d >= -5 + k * 5 : d <= k * 5;
    if (on) cells.push(<rect key={r * 100 + c} x={c * cs} y={r * cs} width={cs} height={cs} fill={colors[Math.floor(rnd(r * 13 + c * 3 + at * 7) * colors.length)]} />);
  }
  return <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, zIndex: 80}}>{cells}</svg>;
};
const Chip: React.FC<{f: number; at: number; dur?: number; text: string}> = ({f, at, dur = 40, text}) => {
  if (f < at || f > at + dur) return null;
  const k = sp(f, at, 12, 220), out = prog(f, at + dur - 6, at + dur);
  return <Abs style={{left: 48, top: 1330, zIndex: 70, transform: `translateX(${lerp(-60, 0, k) - out * 40}px) scale(${lerp(0.8, 1, k)})`, opacity: Math.min(k, 1 - out), display: 'flex', alignItems: 'center', gap: 14, padding: '14px 26px', borderRadius: 40, background: 'rgba(8,12,24,.72)', border: `2px solid ${BLUE}`, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: '#fff', backdropFilter: 'blur(8px)'}}><span style={{width: 16, height: 16, borderRadius: 8, background: LIME, boxShadow: `0 0 12px ${LIME}`}} />{text}</Abs>;
};
const Lead: React.FC<{f: number; at: number; text: string; top: number; serif?: boolean; color?: string; size?: number}> = ({f, at, text, top, serif, color = '#fff', size}) => {
  if (f < at) return null; const k = sp(f, at, 14, 200);
  return <Abs style={{left: 40, top, width: 1000, textAlign: 'center', zIndex: 40, opacity: Math.min(1, k), transform: `translateY(${lerp(24, 0, k)}px)`, fontFamily: serif ? SERIF : SANS, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 700 : 600, fontSize: size ?? (serif ? 66 : 46), color, letterSpacing: serif ? '0' : '-0.01em', textShadow: '0 2px 14px rgba(0,0,0,.55)'}}>{text}</Abs>;
};
const Big: React.FC<{f: number; at: number; text: string; top: number; size: number; color?: string; z?: number; stroke?: boolean}> = ({f, at, text, top, size, color = '#fff', z = 40, stroke}) => {
  if (f < at) return null; const k = sp(f, at, 9, 230);
  return <Abs style={{left: 0, top, width: 1080, textAlign: 'center', zIndex: z, transform: `scale(${lerp(0.55, 1, Math.min(k, 1.2))}) rotate(${lerp(-4, 0, Math.min(1, k))}deg)`, filter: `blur(${Math.max(0, (1 - k) * 8)}px)`, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.055em', color, WebkitTextStroke: stroke ? '3px #fff' : undefined, textShadow: '0 8px 30px rgba(0,0,0,.45)'}}>{text}</Abs>;
};
const Spark: React.FC<{f: number; x: number; y: number; at: number; ch?: string; s?: number}> = ({f, x, y, at, ch = '+', s = 64}) => {
  if (f < at) return null; const k = sp(f, at, 8, 260), bl = 0.75 + 0.25 * Math.sin((f - at) * 0.5 + x);
  return <Abs style={{left: x, top: y, zIndex: 45, fontFamily: SANS, fontWeight: 800, fontSize: s, color: LIME, transform: `scale(${Math.min(1.2, k)}) rotate(${(f - at) * 2}deg)`, opacity: bl, textShadow: `0 0 18px ${LIME}`}}>{ch}</Abs>;
};
const Vid: React.FC<{c: Clip; style?: React.CSSProperties}> = ({c, style}) => (
  <Sequence from={c.at} durationInFrames={c.n}><OffthreadVideo src={staticFile(c.file)} muted style={{width: 1080, height: 1920, ...style}} /></Sequence>
);

export const VGl12Cine: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender('fonte'));
  useEffect(() => { const ff = new FontFace('PFIt', `url(${staticFile('gl12/pf_it.woff2')})`, {style: 'italic', weight: '700'}); ff.load().then((x) => { (document as any).fonts.add(x); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
  // tremidas
  const SH: [number, number, number][] = [[S2, 6, 12], [S2 + 32, 8, 18], [S5, 12, 26], [S5 + 24, 4, 8], [S5 + 48, 4, 8], [S5 + 72, 8, 12], [PHOTO3_AT, 5, 10], [ZOOM_AT, 9, 22], [ZOOM_AT + 24, 4, 8], [ZOOM_AT + 36, 4, 8], [ZOOM_AT + 72, 4, 8]];
  let sx = 0, sy = 0;
  for (const [a, d, k] of SH) if (f >= a && f < a + d) { const e = k * (1 - (f - a) / d); sx += Math.sin(f * 7.3 + a) * e; sy += Math.cos(f * 6.1 + a) * e; }
  let zoom = 1.03;
  if (f >= S2 && f < S3) zoom = lerp(1.04, 1.14, E.io((f - S2) / 36));
  if (f >= S5 && f < S5 + 10) zoom = lerp(1.15, 1.03, E.out((f - S5) / 10));
  if (f >= ZOOM_AT && f < ZOOM_AT + 24) { const t = f - ZOOM_AT; zoom = t < 4 ? lerp(1.03, 1.2, E.out(t / 4)) : lerp(1.2, 1.06, E.io(Math.min(1, (t - 4) / 20))); }
  const inTrain = f >= S4 && f < S5, inFight = f >= S5 && f < S6, inS2 = f >= S2 && f < S3;
  const filt = inTrain ? 'grayscale(1) contrast(1.4) brightness(0.86)' : 'contrast(1.22) saturate(1.18) brightness(0.9)';
  const flash = Math.max(f >= S5 && f < S5 + 6 ? 0.9 * (1 - (f - S5) / 6) : 0, f >= ZOOM_AT && f < ZOOM_AT + 4 ? 0.45 * (1 - (f - ZOOM_AT) / 4) : 0, f >= PHOTO3_AT && f < PHOTO3_AT + 3 ? 0.8 * (1 - (f - PHOTO3_AT) / 3) : 0, f >= S2 + 32 && f < S2 + 36 ? 0.4 : 0);
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      {/* ---------- S1: video cru no celular ---------- */}
      {f < S2 + 5 && (
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #16203d 0%, #05070d 70%)'}}>
          {Array.from({length: 13}).map((_, i) => <Abs key={i} style={{left: i * 90, top: 0, width: 1, height: 1920, background: 'rgba(255,255,255,.05)'}} />)}
          <Abs style={{left: 240, top: 450, width: 600, height: 1066, borderRadius: 64, background: '#000', border: '14px solid #1b1f2a', boxShadow: '0 40px 120px rgba(47,107,255,.35), inset 0 0 0 2px #333', overflow: 'hidden', transform: `scale(${lerp(0.92, 1, sp(f, 0, 14, 120))}) rotate(${lerp(-3, 0, sp(f, 0, 14, 120))}deg)`}}>
            <OffthreadVideo src={staticFile('gl12/raw.mp4')} muted style={{width: 572, height: 1038, objectFit: 'cover'}} />
            <Abs style={{left: 211, top: 14, width: 150, height: 34, borderRadius: 18, background: '#000'}} />
            <Abs style={{left: 24, top: 60, fontFamily: SANS, fontWeight: 700, fontSize: 26, color: '#fff', background: 'rgba(255,40,40,.9)', borderRadius: 8, padding: '2px 10px'}}>● REC</Abs>
          </Abs>
          <Lead f={f} at={6} text="Você grava isso…" top={210} />
          <Big f={f} at={20} text="NO CELULAR." top={275} size={128} />
          <Spark f={f} at={26} x={860} y={250} ch="×" />
          <Spark f={f} at={30} x={150} y={400} s={48} />
        </AbsoluteFill>
      )}
      {/* ---------- videos com cor/tremida ---------- */}
      <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px) scale(${zoom})`, filter: filt}}>
        <Sequence from={S2} durationInFrames={S3 - S2}><OffthreadVideo src={staticFile('film5/a1.mp4')} muted style={{width: 1080, height: 1920}} /></Sequence>
        {inS2 && <Big f={f} at={S2 + 6} text="ISSO." top={265} size={240} color={BLUE} z={1} stroke />}
        {inS2 && <Img src={staticFile(`film5/cut/c_${112 + (f - S2)}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, zIndex: 2}} />}
        {TRAIN.map((c, i) => <Vid key={'t' + i} c={c} />)}
        {FIGHT.filter((c) => c.file !== 'PHOTO3').map((c, i) => <Vid key={'f' + i} c={c} />)}
        {f >= PHOTO3_AT && f < PHOTO3_AT + 12 && <Img src={staticFile('gl12/p3.jpg')} style={{position: 'absolute', left: -1500 + 540, top: 0, height: 1920, width: 'auto', transform: `scale(${lerp(1.0, 1.05, (f - PHOTO3_AT) / 12)})`}} />}
      </AbsoluteFill>
      {(inS2 || inTrain || inFight) && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.7) 100%)', zIndex: 5}} />}
      {inFight && <AbsoluteFill style={{background: '#0a2a6a', mixBlendMode: 'soft-light', opacity: 0.4, zIndex: 5}} />}
      {inS2 && <Lead f={f} at={S2 + 2} text="A GL12 entrega" top={168} />}
      {inS2 && <Chip f={f} at={S2 + 10} dur={26} text="texto atrás do objeto" />}
      {/* ---------- S3: foto 1 no estudio preto ---------- */}
      {f >= S3 && f < S4 && (
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 45% at 50% 18%, #3a3f4c 0%, #0c0e14 60%, #030407 100%)'}}>
          <Abs style={{left: 140, top: 1580, width: 800, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,.18), rgba(255,255,255,0) 70%)'}} />
          <Lead f={f} at={S3 + 4} text="Não precisa de" top={215} serif />
          <Big f={f} at={S3 + 14} text="CÂMERA CARA." top={300} size={124} />
          {f >= S3 + 52 && <svg width="1080" height="600" style={{position: 'absolute', left: 0, top: 230, zIndex: 46}}><line x1="120" y1="80" x2={lerp(120, 960, prog(f, S3 + 52, S3 + 60))} y2={lerp(80, 230, prog(f, S3 + 52, S3 + 60))} stroke={LIME} strokeWidth="16" strokeLinecap="round" /><line x1="960" y1="80" x2={lerp(960, 120, prog(f, S3 + 58, S3 + 66))} y2={lerp(80, 230, prog(f, S3 + 58, S3 + 66))} stroke={LIME} strokeWidth="16" strokeLinecap="round" /></svg>}
          <Img src={staticFile('gl12/p1_cut.png')} style={{position: 'absolute', left: 540 - 520, top: 520, width: 1040, height: 'auto', zIndex: 30, transform: `scale(${lerp(1.0, 1.06, (f - S3) / (S4 - S3))}) translateY(${lerp(40, 0, sp(f, S3, 16, 120))}px)`, transformOrigin: '50% 100%', filter: 'contrast(1.08) saturate(1.05)'}} />
          <Spark f={f} at={S3 + 20} x={120} y={560} />
          <Spark f={f} at={S3 + 26} x={880} y={700} ch="+" s={52} />
        </AbsoluteFill>
      )}
      {inTrain && <Lead f={f} at={S4 + 4} text="Precisa de" top={230} />}
      {inTrain && <Big f={f} at={S4 + 12} text="EDIÇÃO." top={300} size={180} color={BLUE} stroke />}
      {inTrain && <Chip f={f} at={S4 + 26} dur={30} text="cortes na batida" />}
      {inTrain && <Chip f={f} at={S4 + 60} dur={34} text="speed ramp" />}
      {inFight && <Chip f={f} at={S5 + 8} dur={34} text="color grading" />}
      {inFight && <Chip f={f} at={S5 + 56} dur={30} text="câmera lenta" />}
      {inFight && <Chip f={f} at={PHOTO3_AT} dur={12} text="freeze frame" />}
      {inFight && <Chip f={f} at={ZOOM_AT + 2} dur={24} text="zoom no impacto" />}
      {inFight && <Chip f={f} at={ZOOM_AT + 34} dur={50} text="sound design" />}
      {/* ---------- S6: foto 2 no fundo azul ---------- */}
      {f >= S6 && f < S7 && (
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 55%, #2b5cff 0%, #10287a 45%, #050a1e 100%)`}}>
          <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
            <circle cx="560" cy="980" r={lerp(200, 430, sp(f, S6, 14, 90))} fill="none" stroke={LIME} strokeWidth="6" opacity=".55" />
            <circle cx="560" cy="980" r={lerp(150, 330, sp(f, S6 + 4, 14, 90))} fill="rgba(200,245,58,.10)" />
            <path d={`M ${560 + 470 * Math.cos((f - S6) * 0.05)} ${980 + 470 * Math.sin((f - S6) * 0.05)} A 470 470 0 0 1 ${560 + 470 * Math.cos((f - S6) * 0.05 + 1.2)} ${980 + 470 * Math.sin((f - S6) * 0.05 + 1.2)}`} stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" opacity=".8" />
          </svg>
          <Lead f={f} at={S6 + 6} text="Seu conteúdo" top={230} serif />
          <Big f={f} at={S6 + 16} text="MERECE ISSO." top={320} size={136} z={20} />
          <Img src={staticFile('gl12/p2_cut.png')} style={{position: 'absolute', left: 0, top: 560, width: 1080, height: 'auto', zIndex: 30, transform: `scale(${lerp(1.0, 1.05, (f - S6) / (S7 - S6))}) translateX(${lerp(-80, 0, sp(f, S6, 16, 120))}px)`, transformOrigin: '50% 100%'}} />
          <Spark f={f} at={S6 + 22} x={100} y={520} />
          <Spark f={f} at={S6 + 28} x={900} y={1180} ch="×" s={52} />
        </AbsoluteFill>
      )}
      {/* ---------- S7: final GL12 ---------- */}
      {f >= S7 && (
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #1a3cff55 0%, #05070d 60%)'}}>
          <Abs style={{left: 0, top: 330, width: 1080, textAlign: 'center', transform: `scale(${lerp(0.6, 1, Math.min(1.1, sp(f, S7 + 2, 10, 160)))})`}}><Img src={staticFile('film2/logo_g.png')} style={{height: 250, width: 'auto', filter: `drop-shadow(0 0 30px ${BLUE})`}} /></Abs>
          <Big f={f} at={S7 + 10} text="GL12 STUDIOS" top={630} size={92} />
          {f >= S7 + 20 && <Abs style={{left: 340, top: 760, width: 400, textAlign: 'center', padding: '12px 0', borderRadius: 40, background: BLUE, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: '#fff', transform: `scale(${sp(f, S7 + 20, 12, 220)})`}}>Edição de vídeo</Abs>}
          {f >= S7 + 32 && (() => { const txt = '@gl12studios', n = Math.min(txt.length, Math.floor((f - S7 - 34) / 2)); const pressed = f >= S7 + 66 && f < S7 + 72;
            return <Abs style={{left: 120, top: 900, width: 840, height: 96, borderRadius: 48, background: 'rgba(255,255,255,.1)', border: '2px solid rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', padding: '0 14px 0 34px', boxSizing: 'border-box', transform: `scale(${sp(f, S7 + 32, 12, 200)})`}}>
              <span style={{fontFamily: SANS, fontSize: 40, color: '#cfd6e6', flex: 1}}>🔍 {txt.slice(0, Math.max(0, n))}<span style={{opacity: f % 16 < 8 ? 1 : 0}}>|</span></span>
              <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, color: '#fff', background: f >= S7 + 72 ? '#2a2f3a' : BLUE, borderRadius: 34, padding: '14px 30px', transform: `scale(${pressed ? 0.9 : 1})`}}>{f >= S7 + 72 ? 'Seguindo' : 'Seguir'}</span>
            </Abs>; })()}
          <Lead f={f} at={S7 + 50} text="Comenta" top={1060} size={50} />
          <Big f={f} at={S7 + 56} text="EDIÇÃO" top={1120} size={120} color={LIME} />
          <Spark f={f} at={S7 + 60} x={170} y={1130} s={52} />
          <Spark f={f} at={S7 + 64} x={850} y={1180} ch="×" s={48} />
        </AbsoluteFill>
      )}
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash, zIndex: 90}} />}
      <Pixels f={f} at={S2} />
      <Pixels f={f} at={S3} colors={[INK, '#ffffff', BLUE]} />
      <Pixels f={f} at={S6} />
      <Pixels f={f} at={S7} colors={[INK, BLUE]} />
      {f < S7 && <Abs style={{right: 46, top: 196, opacity: 0.85, zIndex: 95, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.85))'}}><Img src={staticFile('film2/logo_g.png')} style={{height: 60, width: 'auto'}} /></Abs>}
      <AbsoluteFill style={{background: '#000', opacity: prog(f, END, VGC_TOTAL - 1), zIndex: 99}} />
    </AbsoluteFill>
  );
};
