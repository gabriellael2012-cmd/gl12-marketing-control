import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, FONT, lerp, prog} from './lib';

const CREAM = '#F6F1E9', ESP = '#2B2420', GOLD = '#C49A3C';
const A = 540, CD = 90, AD = 150, FOOT = 1050;
export const VBOX_TOTAL = FOOT + CD + AD;
const TXT = 'Disciplina é fazer mesmo sem vontade.';

const FixedText: React.FC = () => (
  <Abs style={{left: 60, top: 150, width: 960, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.08, letterSpacing: '-0.03em', color: '#fff', WebkitTextStroke: '12px #0b0b12', paintOrder: 'stroke fill', zIndex: 50}}>{TXT}</Abs>
);

const Countdown: React.FC = () => {
  const f = useCurrentFrame();
  const n = 3 - Math.floor(f / 30), lf = f % 30;
  const sp = spring({frame: lf, fps: 30, config: {damping: 8, stiffness: 220}});
  const ring = lerp(1, 0, lf / 30);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%,#3a302a 0%,${ESP} 55%,#120e0c 100%)`}}>
      {Array.from({length: 24}).map((_, i) => <Abs key={i} style={{left: 540 - 3, top: 960 - 520, width: 6, height: 40, background: GOLD, opacity: i / 24 <= (f / 90) ? 0.9 : 0.15, transformOrigin: '3px 520px', transform: `rotate(${i * 15}deg)`}} />)}
      <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx="540" cy="960" r="380" fill="none" stroke={CREAM} strokeWidth="6" opacity=".25" />
        <circle cx="540" cy="960" r="380" fill="none" stroke={GOLD} strokeWidth="16" strokeDasharray={`${2388 * ring} 2388`} transform="rotate(-90 540 960)" strokeLinecap="round" />
      </svg>
      <Abs style={{left: 0, top: 700, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 520, lineHeight: 1, color: CREAM, transform: `scale(${0.6 + 0.4 * sp})`, opacity: 1 - Math.max(0, lf - 24) / 8}}>{n}</Abs>
      <AbsoluteFill style={{boxShadow: 'inset 0 0 360px 120px rgba(0,0,0,.65)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#fff', opacity: lf < 3 ? 0.18 * (1 - lf / 3) : 0}} />
    </AbsoluteFill>
  );
};

const Ad: React.FC = () => {
  const f = useCurrentFrame();
  const sp = (a: number, d = 11, st = 150) => spring({frame: f - a, fps: 30, config: {damping: d, stiffness: st}});
  const CUT = 98;
  const url = 'surgilar.com.br', typed = url.slice(0, Math.max(0, Math.floor((f - 26) / 2)));
  const phoneY = lerp(1500, 0, sp(0, 13, 120));
  if (f >= CUT) {
    const k = f - CUT;
    return (
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%,#fff9ee 0%,${CREAM} 60%,#e9d9bd 100%)`}}>
        <Abs style={{left: 0, top: 800, width: 1080, textAlign: 'center', transform: `scale(${0.7 + 0.3 * sp(CUT, 12, 160)})`, opacity: prog(f, CUT, CUT + 6)}}><div style={{display: 'inline-block', background: '#fff', borderRadius: 40, padding: '40px 70px', boxShadow: '0 30px 80px rgba(43,36,32,.25)'}}><Img src={staticFile('surgilar.png')} style={{width: 720, height: 'auto'}} /></div></Abs>
        <Abs style={{left: 340, top: 1080, width: 400 * prog(f, CUT + 8, CUT + 24), height: 8, background: GOLD, borderRadius: 4}} />
        <Abs style={{left: 0, top: 1130, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 52, color: ESP, opacity: prog(f, CUT + 14, CUT + 26)}}>surgilar.com.br</Abs>
        <AbsoluteFill style={{background: '#fff', opacity: k < 4 ? 0.9 * (1 - k / 4) : 0}} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%,#fff9ee 0%,${CREAM} 60%,#e9d9bd 100%)`}}>
      <Abs style={{left: 0, top: 110, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 46, letterSpacing: '0.14em', color: GOLD, opacity: prog(f, 6, 16)}}>PATROCINADO POR</Abs>
      <Abs style={{left: 0, top: 190, width: 1080, textAlign: 'center', opacity: prog(f, 8, 18)}}><div style={{display: 'inline-block', background: '#fff', borderRadius: 28, padding: '14px 36px'}}><Img src={staticFile('surgilar.png')} style={{width: 460, height: 'auto'}} /></div></Abs>
      <Abs style={{left: 290, top: 360 + phoneY, width: 500, height: 1000, borderRadius: 74, background: '#15110f', boxShadow: '0 50px 100px rgba(43,36,32,.45)', padding: 16}}>
        <div style={{width: 468, height: 968, borderRadius: 60, background: '#fff', overflow: 'hidden', position: 'relative'}}>
          <div style={{height: 92, background: '#efe9de', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 12}}>
            <div style={{width: 400, height: 56, borderRadius: 28, background: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 30, color: ESP, display: 'flex', alignItems: 'center', padding: '0 22px'}}>🔒 {typed}{f > 26 && typed.length < url.length && <span>▌</span>}</div>
          </div>
          <div style={{opacity: prog(f, 56, 70), transform: `translateY(${(1 - prog(f, 56, 70)) * 40}px)`}}>
            <div style={{height: 380, background: `linear-gradient(135deg,${CREAM},#e9d9bd)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile('surgilar.png')} style={{width: 380, height: 'auto'}} /></div>
            <div style={{margin: '26px 30px 0', height: 22, borderRadius: 11, background: '#e7e0d3', width: 330}} /><div style={{margin: '16px 30px 0', height: 22, borderRadius: 11, background: '#e7e0d3', width: 260}} />
            <div style={{margin: '34px 30px 0', height: 90, borderRadius: 45, background: GOLD, color: ESP, fontFamily: FONT, fontWeight: 900, fontSize: 36, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Ver produtos</div>
          </div>
        </div>
      </Abs>
      <Abs style={{left: 0, top: 1480, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 84, letterSpacing: '-0.03em', color: ESP, transform: `scale(${sp(34)})`, opacity: prog(f, 34, 40)}}>Acesse <span style={{color: GOLD}}>surgilar.com.br</span></Abs>
    </AbsoluteFill>
  );
};

export const VBox: React.FC = () => {
  const f = useCurrentFrame();
  const inAd = f >= A && f < A + CD + AD;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Sequence from={0} durationInFrames={A}><OffthreadVideo src={staticFile('box35.mp4')} muted /></Sequence>
      <Sequence from={A + CD + AD}><OffthreadVideo src={staticFile('box35.mp4')} muted startFrom={A} /></Sequence>
      <Sequence from={A} durationInFrames={CD}><Countdown /></Sequence>
      <Sequence from={A + CD} durationInFrames={AD}><Ad /></Sequence>
      {!inAd && <FixedText />}
    </AbsoluteFill>
  );
};
