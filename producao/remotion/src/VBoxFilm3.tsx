import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog} from './lib';
import D from './film3.json';

type Seg = {i: number; clip: number | string; start: number; frames: number; got?: number; file?: string};
const SEGS = D.segs as Seg[];
export const VBF3_TOTAL = D.total as number;
const TRAIN = new Set([4, 5, 6, 7, 8, 11]);
const DROP = 528;
const segAt = (f: number) => { let s = SEGS[0]; for (const x of SEGS) if (f >= x.start) s = x; return s; };
const SHAKES: [number, number, number][] = [[6, 6, 16], [16, 6, 18], [33, 8, 14], [54, 10, 20], [63, 6, 10], [144, 6, 10], [DROP, 12, 28], [552, 4, 8], [576, 4, 8], [600, 4, 8], [624, 8, 12], [660, 9, 22], [684, 4, 8], [708, 8, 12], [732, 4, 8], [744, 4, 8], [756, 4, 8], [768, 4, 8], [780, 4, 8]];
const WHIPS = [63, 804];

export const VBoxFilm3: React.FC = () => {
  const f = useCurrentFrame();
  const seg = segAt(f);
  const bw = typeof seg.clip === 'number' && TRAIN.has(seg.clip);
  const color = typeof seg.clip === 'number' && !bw;
  let sx = 0, sy = 0;
  for (const [a, d, k] of SHAKES) if (f >= a && f < a + d) { const e = k * (1 - (f - a) / d); sx += Math.sin(f * 7.3 + a) * e; sy += Math.cos(f * 6.1 + a) * e; }
  let blur = 0;
  for (const w of WHIPS) { if (f >= w - 3 && f < w) { const k = (f - w + 3) / 3; sx += lerp(0, 460, E.inq(k)); blur = 16 * k; } if (f >= w && f < w + 3) { const k = (f - w) / 3; sx += lerp(-460, 0, E.out(k)); blur = 16 * (1 - k); } }
  let zoom = 1.04;
  if (f >= 27 && f < 63) zoom = lerp(1.06, 1.26, E.io((f - 27) / 36));
  if (f >= DROP && f < DROP + 10) zoom = lerp(1.16, 1.04, E.out((f - DROP) / 10));
  if (f >= 660 && f < 684) { const t = f - 660; zoom = t < 4 ? lerp(1.04, 1.2, E.out(t / 4)) : lerp(1.2, 1.06, E.io(Math.min(1, (t - 4) / 20))); }
  const filter = (bw ? 'grayscale(1) contrast(1.4) brightness(0.86)' : 'contrast(1.22) saturate(1.18) brightness(0.9)') + (blur > 0 ? ` blur(${blur.toFixed(1)}px)` : '');
  const bar = f < DROP ? 170 : lerp(170, 0, E.out(prog(f, DROP, DROP + 10)));
  const fw = (a: number, d: number, o: number) => (f >= a && f < a + d ? o * (1 - (f - a) / d) : 0);
  const flash = Math.max(fw(27, 4, 0.5), fw(63, 4, 0.7), fw(DROP, 6, 0.9), fw(660, 4, 0.45));
  const black = f >= 336 && f < 338 ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px) scale(${zoom})`, filter}}>
        {SEGS.filter((s) => s.file).map((s) => (
          <Sequence key={s.i} from={s.start} durationInFrames={s.frames}>
            <OffthreadVideo src={staticFile(s.file!)} muted playbackRate={s.got && s.got < s.frames ? s.got / s.frames : 1} style={{width: 1080, height: 1920}} />
          </Sequence>
        ))}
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
