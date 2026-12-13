import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog} from './lib';
import D from './film5.json';

type Seg = {i: number; clip: number | string; start: number; frames: number; got?: number; file?: string};
const SEGS = D.segs as Seg[];
export const VBF6_TOTAL = D.total as number;
const TRAIN = new Set([4, 5, 6, 7, 8, 11]);
const DROP = 676;
const segAt = (f: number) => { let s = SEGS[0]; for (const x of SEGS) if (f >= x.start) s = x; return s; };
const SHAKES: [number, number, number][] = [[110, 8, 20], [143, 10, 22], [148, 6, 10], [220, 6, 10], [DROP, 12, 28], [DROP + 24, 4, 8], [DROP + 48, 4, 8], [DROP + 72, 4, 8], [DROP + 96, 8, 12], [DROP + 132, 9, 22], [DROP + 156, 4, 8], [DROP + 180, 8, 12], [DROP + 204, 4, 8], [DROP + 216, 4, 8], [DROP + 228, 4, 8], [DROP + 240, 4, 8], [DROP + 252, 4, 8]];
const WHIPS = [148, DROP + 276];

export const VBoxFilm6: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender('fonte'));
  useEffect(() => { const ff = new FontFace('AntonT', `url(${staticFile('film5/anton.woff2')})`); ff.load().then((x) => { (document as any).fonts.add(x); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
  const seg = segAt(f);
  const T0 = 110, T1 = 148;
  const tIn = Math.min(1, (f - T0) / 6), tOut = f >= T1 - 4 ? (f - (T1 - 4)) / 4 : 0;
  const tVis = f >= T0 && f < T1;
  const tScale = lerp(1.12, 1.0, E.out(Math.max(0, Math.min(1, tIn)))) * lerp(1, 1.06, Math.max(0, Math.min(1, (f - T0) / (T1 - T0))));
  const tOp = Math.max(0, Math.min(1, (f - T0) / 2)) * (1 - tOut);
  const bw = typeof seg.clip === 'number' && TRAIN.has(seg.clip);
  const color = typeof seg.clip === 'number' && !bw;
  let sx = 0, sy = 0;
  for (const [a, d, k] of SHAKES) if (f >= a && f < a + d) { const e = k * (1 - (f - a) / d); sx += Math.sin(f * 7.3 + a) * e; sy += Math.cos(f * 6.1 + a) * e; }
  let blur = 0;
  for (const w of WHIPS) { if (f >= w - 3 && f < w) { const k = (f - w + 3) / 3; sx += lerp(0, 460, E.inq(k)); blur = 16 * k; } if (f >= w && f < w + 3) { const k = (f - w) / 3; sx += lerp(-460, 0, E.out(k)); blur = 16 * (1 - k); } }
  let zoom = 1.04;
  if (f >= 112 && f < 148) zoom = lerp(1.04, 1.14, E.io((f - 112) / 36));
  if (f >= DROP && f < DROP + 10) zoom = lerp(1.16, 1.04, E.out((f - DROP) / 10));
  if (f >= DROP + 132 && f < DROP + 156) { const t = f - DROP - 132; zoom = t < 4 ? lerp(1.04, 1.2, E.out(t / 4)) : lerp(1.2, 1.06, E.io(Math.min(1, (t - 4) / 20))); }
  const filter = (bw ? 'grayscale(1) contrast(1.4) brightness(0.86)' : 'contrast(1.22) saturate(1.18) brightness(0.9)') + (blur > 0 ? ` blur(${blur.toFixed(1)}px)` : '');
  const bar = f < DROP ? 170 : lerp(170, 0, E.out(prog(f, DROP, DROP + 10)));
  const fw = (a: number, d: number, o: number) => (f >= a && f < a + d ? o * (1 - (f - a) / d) : 0);
  const flash = Math.max(fw(112, 4, 0.5), fw(148, 4, 0.7), fw(DROP, 6, 0.9), fw(DROP + 132, 4, 0.45));
  const black = f >= 412 && f < 414 ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px) scale(${zoom})`, filter}}>
        {SEGS.filter((s) => s.file).map((s) => (
          <Sequence key={s.i} from={s.start} durationInFrames={s.frames}>
            <OffthreadVideo src={staticFile(s.file!)} muted playbackRate={s.got && s.got < s.frames ? s.got / s.frames : 1} style={{width: 1080, height: 1920}} />
          </Sequence>
        ))}
        {tVis && (
          <Abs style={{left: 0, top: 390, width: 1080, textAlign: 'center', opacity: tOp, transform: `scale(${tScale})`, transformOrigin: '540px 150px', fontFamily: 'AntonT, Impact, sans-serif', color: '#fff', textShadow: '0 0 28px rgba(255,40,40,.9), 0 0 90px rgba(255,0,0,.55), 0 6px 18px rgba(0,0,0,.6)', letterSpacing: `${0.02 + tOut * 0.12}em`, lineHeight: 0.92}}>
            <div style={{display: 'inline-block', textAlign: 'left'}}>
              <div style={{fontSize: 96, marginLeft: 6}}>EL</div>
              <div style={{fontSize: 196}}>BOXEADOR</div>
            </div>
          </Abs>
        )}
        {tVis && <Img src={staticFile(`film5/cut/c_${f}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />}
      </AbsoluteFill>
      {color && <AbsoluteFill style={{background: '#06303c', mixBlendMode: 'soft-light', opacity: 0.45}} />}
      {color && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(255,40,30,0.10), rgba(0,0,0,0) 60%)', mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.72) 100%)'}} />
      <Abs style={{left: 0, top: 0, width: 1080, height: bar, background: '#000'}} />
      <Abs style={{left: 0, top: 1920 - bar, width: 1080, height: bar, background: '#000'}} />
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
      {black > 0 && <AbsoluteFill style={{background: '#000'}} />}
      <Abs style={{left: 46, top: 205, opacity: 0.8, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.85))'}}><Img src={staticFile('film2/logo_s.png')} style={{height: 60, width: 'auto'}} /></Abs>
      <Abs style={{right: 46, top: 205, opacity: 0.8, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.85))'}}><Img src={staticFile('film2/logo_g.png')} style={{height: 60, width: 'auto'}} /></Abs>
    </AbsoluteFill>
  );
};
