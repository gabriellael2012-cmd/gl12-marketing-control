import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog} from './lib';
import D from './film.json';

type Seg = {i: number; clip: number | string; start: number; frames: number; got?: number; file?: string};
const OVR: Record<number, number> = {12: 24, 31: 66};
const SEGS: (Seg & {at: number; use: number})[] = [];
{let t = 0; for (const s of D.segs as Seg[]) { const use = OVR[s.i] ?? s.frames; SEGS.push({...s, at: t, use}); t += use; }}
export const VBF_TOTAL = SEGS.reduce((a, s) => a + s.use, 0);
const DROP = 330;
const at = (i: number) => SEGS.find((s) => s.i === i)!.at;
const SERIF = '"Liberation Serif","DejaVu Serif",Georgia,serif';

const Grain: React.FC<{f: number; op: number}> = ({f, op}) => (
  <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, opacity: op, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <filter id={`g${f}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 97} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="1080" height="1920" filter={`url(#g${f})`} />
  </svg>
);

export const VBoxFilm: React.FC = () => {
  const f = useCurrentFrame();
  const act2 = f >= DROP;
  const zoomAt = at(19);
  // tremidas: [inicio, duracao, forca]
  const shakes: [number, number, number][] = [[DROP, 10, 26], [zoomAt, 9, 20], [at(17) + 12, 8, 10], [at(23) + 12, 8, 10], [at(29) + 12, 8, 8], [at(9), 36, 4]];
  let sx = 0, sy = 0;
  for (const [a, d, k] of shakes) if (f >= a && f < a + d) { const e = k * (1 - (f - a) / d); sx += Math.sin(f * 7.3) * e; sy += Math.cos(f * 6.1) * e; }
  let zoom = 1.04;
  if (f >= zoomAt && f < zoomAt + 24) { const t = f - zoomAt; zoom = t < 4 ? lerp(1.04, 1.18, E.out(t / 4)) : lerp(1.18, 1.06, E.io(Math.min(1, (t - 4) / 20))); }
  if (f >= DROP && f < DROP + 10) zoom = lerp(1.14, 1.04, E.out((f - DROP) / 10));
  const filter = act2 ? 'contrast(1.22) saturate(1.18) brightness(0.9)' : 'grayscale(1) contrast(1.38) brightness(0.88)';
  const bar = act2 ? lerp(250, 0, E.out(prog(f, DROP, DROP + 10))) : 250;
  const flash = Math.max(f >= DROP && f < DROP + 6 ? 0.9 * (1 - (f - DROP) / 6) : 0, f >= zoomAt && f < zoomAt + 4 ? 0.45 * (1 - (f - zoomAt) / 4) : 0);
  const end = SEGS[SEGS.length - 1].at;
  const t1 = Math.min(prog(f, 30, 40), 1 - prog(f, 70, 78));
  const t2 = prog(f, end + 8, end + 22);
  const logoOp = 0.85 * prog(f, 18, 30);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px) scale(${zoom})`, filter}}>
        {SEGS.filter((s) => s.file).map((s) => (
          <Sequence key={s.i} from={s.at} durationInFrames={s.use}>
            <OffthreadVideo src={staticFile(s.file!)} muted playbackRate={s.got && s.got < s.use ? s.got / s.use : 1} style={{width: 1080, height: 1920}} />
          </Sequence>
        ))}
      </AbsoluteFill>
      {act2 && <AbsoluteFill style={{background: '#06303c', mixBlendMode: 'soft-light', opacity: 0.45}} />}
      {act2 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(255,40,30,0.10), rgba(0,0,0,0) 60%)', mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.7) 100%)'}} />
      <Grain f={f} op={act2 ? 0.16 : 0.24} />
      <Abs style={{left: 0, top: 0, width: 1080, height: bar, background: '#000'}} />
      <Abs style={{left: 0, top: 1920 - bar, width: 1080, height: bar, background: '#000'}} />
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
      {t1 > 0 && <Abs style={{left: 60, top: 1330, width: 960, textAlign: 'center', fontFamily: SERIF, fontSize: 58, letterSpacing: '0.06em', color: '#fff', opacity: t1, textShadow: '0 2px 18px rgba(0,0,0,.9)'}}>Ninguém vê os dias em casa.</Abs>}
      {f >= end && <Abs style={{left: 60, top: 900, width: 960, textAlign: 'center', fontFamily: SERIF, fontSize: 66, letterSpacing: '0.06em', color: '#fff', opacity: t2, transform: `scale(${lerp(1.06, 1, t2)})`}}>Mas todo mundo vê o ringue.</Abs>}
      <Abs style={{left: 50, top: 196, opacity: logoOp, filter: 'drop-shadow(0 2px 8px rgba(0,0,0,.8))'}}><Img src={staticFile('film/logo_surgilar_w.png')} style={{width: 230, height: 'auto'}} /></Abs>
      <Abs style={{right: 50, top: 176, opacity: logoOp, filter: 'drop-shadow(0 2px 8px rgba(0,0,0,.8))'}}><Img src={staticFile('film/logo_gl12_w.png')} style={{width: 'auto', height: 110}} /></Abs>
    </AbsoluteFill>
  );
};
