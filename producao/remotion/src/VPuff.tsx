import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, lerp, prog} from './lib';

const CREAM = '#F6F1E9', ESP = '#2B2420', GOLD = '#C49A3C';
const FR = 'Fr900, Georgia, serif', FRI = 'Fr600i, Georgia, serif', SANS = '"Inter",Helvetica,Arial,sans-serif';
const sp = (f: number, a: number, d = 13, st = 170) => spring({frame: f - a, fps: 30, config: {damping: d, stiffness: st}});
const useFonts = () => {
  const [h] = useState(() => delayRender('fontes'));
  useEffect(() => { Promise.all([new FontFace('Fr900', `url(${staticFile('puff/fr900.woff2')})`, {weight: '900'}).load(), new FontFace('Fr600i', `url(${staticFile('puff/fr600i.woff2')})`, {style: 'italic', weight: '600'}).load()]).then((fs) => { fs.forEach((x) => (document as any).fonts.add(x)); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
};
const T: React.FC<{f: number; at: number; until?: number; top: number; size: number; text: string; italic?: boolean; color?: string}> = ({f, at, until = 99999, top, size, text, italic, color = CREAM}) => {
  if (f < at || f > until) return null; const k = sp(f, at), o = Math.min(1, k) * (1 - prog(f, until - 6, until));
  return <Abs style={{left: 60, top, width: 960, textAlign: 'center', zIndex: 20, opacity: o, transform: `translateY(${lerp(30, 0, Math.min(1, k))}px)`, fontFamily: italic ? FRI : FR, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.02, letterSpacing: italic ? '0' : '-0.02em', color, textShadow: '0 3px 10px rgba(0,0,0,.7), 0 6px 30px rgba(0,0,0,.6)'}}>{text}</Abs>;
};
const Pill: React.FC<{f: number; at: number; until?: number; top: number; text: string; dark?: boolean}> = ({f, at, until = 99999, top, text, dark}) => {
  if (f < at || f > until) return null; const k = sp(f, at, 12, 220), o = 1 - prog(f, until - 6, until);
  return <Abs style={{left: 0, top, width: 1080, display: 'flex', justifyContent: 'center', zIndex: 21, opacity: o}}><div style={{transform: `scale(${Math.min(1.05, k)})`, background: dark ? ESP : GOLD, color: dark ? CREAM : ESP, fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: '0.12em', padding: '16px 40px', borderRadius: 50, boxShadow: '0 10px 30px rgba(0,0,0,.35)'}}>{text}</div></Abs>;
};
const Clip: React.FC<{src: string; from: number; at: number; n: number; zoom?: [number, number]; style?: React.CSSProperties}> = ({src, from, at, n, zoom = [1.02, 1.1], style}) => {
  const f = useCurrentFrame(); const z = lerp(zoom[0], zoom[1], Math.max(0, Math.min(1, (f - at) / n)));
  return <Sequence from={at} durationInFrames={n}><AbsoluteFill style={{overflow: 'hidden', ...style}}><OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(from * 30)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: 'contrast(1.06) saturate(1.08) brightness(1.02)'}} /></AbsoluteFill></Sequence>;
};
const Logo: React.FC<{f: number}> = ({f}) => <Abs style={{left: 50, top: 200, zIndex: 30, opacity: prog(f, 4, 14), background: CREAM, borderRadius: 18, padding: '10px 18px', boxShadow: '0 6px 18px rgba(0,0,0,.25)'}}><Img src={staticFile('surgilar.png')} style={{width: 210, height: 'auto', display: 'block'}} /></Abs>;
const Shade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,14,10,.82) 0%, rgba(20,14,10,.55) 30%, rgba(20,14,10,0) 50%, rgba(20,14,10,0) 70%, rgba(20,14,10,.35) 100%)', zIndex: 10}} />;
const Fade: React.FC<{f: number; total: number}> = ({f, total}) => <AbsoluteFill style={{background: '#000', zIndex: 99, opacity: Math.max(1 - prog(f, 0, 6), prog(f, total - 8, total))}} />;
const Cross: React.FC<{f: number; at: number}> = ({f, at}) => (f >= at - 4 && f < at + 4 ? <AbsoluteFill style={{background: CREAM, zIndex: 50, opacity: 0.55 * (1 - Math.abs(f - at) / 4)}} /> : null);

export const PUFF_REEL = 660;
export const VPuffReel: React.FC = () => {
  useFonts(); const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: ESP}}>
      <Clip src="clipB.mp4" from={5.0} at={0} n={75} zoom={[1.12, 1.2]} />
      <Clip src="clipA.mp4" from={0.0} at={75} n={135} />
      <Clip src="clipB.mp4" from={0.0} at={210} n={135} zoom={[1.0, 1.08]} />
      <Clip src="clipA.mp4" from={5.0} at={345} n={135} />
      <Clip src="clipB.mp4" from={7.5} at={480} n={90} zoom={[1.05, 1.14]} />
      {f < 570 && <Shade />}
      <T f={f} at={4} until={74} top={330} size={92} text="Esse puff não é revenda." />
      <T f={f} at={36} until={74} top={560} size={110} text="A gente fabrica." italic color="#F3D58A" />
      <Pill f={f} at={82} until={208} top={330} text="FABRICAÇÃO PRÓPRIA" />
      <T f={f} at={96} until={208} top={430} size={150} text="Puff Comfy" />
      <T f={f} at={216} until={343} top={350} size={96} text="Na área externa…" />
      <T f={f} at={350} until={478} top={350} size={96} text="…ou dentro de casa." italic />
      <Pill f={f} at={392} until={478} top={520} text="AGUENTA ATÉ 160 KG" dark />
      <T f={f} at={486} until={568} top={360} size={104} text="Qual cor é a sua?" />
      {[75, 210, 345, 480].map((c) => <Cross key={c} f={f} at={c} />)}
      {f >= 570 && (
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, #fffaf0 0%, ${CREAM} 55%, #e9dcc4 100%)`, zIndex: 40}}>
          <Abs style={{left: 0, top: 360, width: 1080, display: 'flex', justifyContent: 'center', transform: `scale(${Math.min(1.05, sp(f, 572))})`}}><Img src={staticFile('surgilar.png')} style={{width: 620, height: 'auto'}} /></Abs>
          <Abs style={{left: 0, top: 620, width: 1080, textAlign: 'center', fontFamily: FR, fontSize: 130, color: ESP, letterSpacing: '-0.02em', opacity: prog(f, 580, 592)}}>Puff Comfy</Abs>
          <Abs style={{left: 0, top: 790, width: 1080, textAlign: 'center', fontFamily: FRI, fontStyle: 'italic', fontSize: 64, color: GOLD, opacity: prog(f, 590, 602)}}>fabricação própria</Abs>
          <Pill f={f} at={604} top={960} text="CHAME NO DIRECT" dark />
        </AbsoluteFill>
      )}
      {f < 570 && <Logo f={f} />}
      <Fade f={f} total={PUFF_REEL} />
    </AbsoluteFill>
  );
};

export const PUFF_STORY = 360;
export const VPuffStory1: React.FC = () => {
  useFonts(); const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: ESP}}>
      <Clip src="clipB.mp4" from={0.5} at={0} n={180} zoom={[1.0, 1.1]} />
      <Clip src="clipA.mp4" from={1.0} at={180} n={180} />
      <Cross f={f} at={180} />
      <Shade />
      <T f={f} at={6} top={330} size={84} text="Sabia que a gente" />
      <T f={f} at={22} top={430} size={124} text="FABRICA" color="#F3D58A" />
      <T f={f} at={38} top={570} size={96} text="o Puff Comfy?" italic />
      <Logo f={f} />
      <Fade f={f} total={PUFF_STORY} />
    </AbsoluteFill>
  );
};
export const VPuffStory2: React.FC = () => {
  useFonts(); const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <Sequence from={0}><AbsoluteFill style={{top: 0, height: 960, overflow: 'hidden', clipPath: `inset(0 ${lerp(100, 0, Math.min(1, sp(f, 0, 16, 120)))}% 0 0)`}}><OffthreadVideo src={staticFile('clipB.mp4')} muted startFrom={180} style={{width: 1080, height: 960, objectFit: 'cover'}} /></AbsoluteFill></Sequence>
      <Sequence from={0}><AbsoluteFill style={{top: 960, height: 960, overflow: 'hidden', clipPath: `inset(0 0 0 ${lerp(100, 0, Math.min(1, sp(f, 8, 16, 120)))}%)`}}><OffthreadVideo src={staticFile('clipA.mp4')} muted startFrom={90} style={{width: 1080, height: 960, objectFit: 'cover'}} /></AbsoluteFill></Sequence>
      <Abs style={{left: 0, top: 880, width: 1080, height: 160, background: CREAM, zIndex: 15, transform: `scaleX(${Math.min(1, sp(f, 14, 16, 140))})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(0,0,0,.25)'}}>
        <span style={{fontFamily: FR, fontSize: 96, color: ESP, opacity: prog(f, 24, 34), letterSpacing: '-0.02em'}}>Escolha a sua cor</span>
      </Abs>
      <Pill f={f} at={60} top={1500} text="CHAME NO DIRECT" dark />
      <Logo f={f} />
      <Fade f={f} total={PUFF_STORY} />
    </AbsoluteFill>
  );
};
