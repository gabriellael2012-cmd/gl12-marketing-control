import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog} from './lib';

const CREAM = '#F6F1E9', ESP = '#2B2420', GOLD = '#C49A3C', GOLD2 = '#E2BE6E';
const FR = 'Fr900, Georgia, serif', FRI = 'Fr600i, Georgia, serif', SANS = '"Inter",Helvetica,Arial,sans-serif';
export const AD2_LEN = 540;
const sp = (f: number, a: number, d = 14, st = 170) => spring({frame: f - a, fps: 30, config: {damping: d, stiffness: st}});
// texto: entra de baixo com mascara, sai subindo — sem blur, sem sobreposicao
const Line: React.FC<{f: number; a: number; b: number; text: string; top: number; size: number; color: string; italic?: boolean}> = ({f, a, b, text, top, size, color, italic}) => {
  if (f < a || f >= b) return null;
  const k = prog(f, a, a + 12, E.out), o = prog(f, b - 8, b, E.inq);
  return (
    <Abs style={{left: 0, top, width: 1080, height: size * 1.25, overflow: 'hidden', zIndex: 20}}>
      <div style={{width: 1080, textAlign: 'center', fontFamily: italic ? FRI : FR, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.18, letterSpacing: italic ? '0' : '-0.025em', color, transform: `translateY(${lerp(size * 1.2, 0, k) - o * size * 1.2}px)`}}>{text}</div>
    </Abs>
  );
};
const useFonts = () => {
  const [h] = useState(() => delayRender('fontes'));
  useEffect(() => { Promise.all([new FontFace('Fr900', `url(${staticFile('puff/fr900.woff2')})`, {weight: '900'}).load(), new FontFace('Fr600i', `url(${staticFile('puff/fr600i.woff2')})`, {style: 'italic', weight: '600'}).load()]).then((fs) => { fs.forEach((x) => (document as any).fonts.add(x)); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
};
const Bg: React.FC<{c1: string; c2: string}> = ({c1, c2}) => <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 55% at 50% 52%, ${c1} 0%, ${c2} 100%)`}} />;
const Grain: React.FC<{f: number}> = ({f}) => (
  <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, opacity: 0.06, mixBlendMode: 'multiply', pointerEvents: 'none', zIndex: 90}}>
    <filter id={`n${f % 4}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 4} /></filter><rect width="1080" height="1920" filter={`url(#n${f % 4})`} />
  </svg>
);

export const VAdSurgilar2: React.FC = () => {
  useFonts(); const f = useCurrentFrame();
  // ---------- cena 1 (0-66): Feito por nós ----------
  // ---------- cena 2 (66-176): puff cai e quica ----------
  const P0 = 64, land = P0 + 14;
  let py = 0, sx = 1, sy = 1;
  if (f < land) py = lerp(-1500, 0, Math.pow(prog(f, P0, land, (t) => t), 2));
  else { const k = f - land; const s = Math.exp(-k / 6) * Math.cos(k * 0.55); sy = 1 - 0.2 * s; sx = 1 + 0.12 * s; }
  // cena 4: 160 kg aperta o puff
  const C0 = 300, C1 = 344, REL = 352;
  const val = Math.round(160 * prog(f, C0, C1, E.out));
  if (f >= C0 - 4 && f < REL) { const p = prog(f, C0, C1, E.out); sy = 1 - 0.24 * p; sx = 1 + 0.13 * p; }
  if (f >= REL && f < 400) { const k = f - REL; const s = Math.exp(-k / 5) * Math.cos(k * 0.6); sy = 1 - 0.24 * s; sx = 1 + 0.13 * s; }
  const breathe = 1 + 0.008 * Math.sin(f * 0.12);
  const puffVisible = (f >= P0 && f < 168) || (f >= 276 && f < 400);
  const puffIn = f >= 276 ? sp(f, 276, 14, 140) : 1;
  const puffTop = f >= 276 ? 760 : 660;
  // ---------- transicoes ----------
  const wipeUp = (a: number) => (f >= a && f < a + 14 ? prog(f, a, a + 14, E.io) : f >= a + 14 ? 1 : 0);
  return (
    <AbsoluteFill style={{background: CREAM, overflow: 'hidden'}}>
      {/* CENA 1 */}
      {f < 80 && (
        <AbsoluteFill style={{transform: `translateY(${-wipeUp(62) * 1920}px)`, zIndex: 30}}>
          <Bg c1={GOLD2} c2="#8f6a22" />
          <Line f={f} a={6} b={200} text="Feito" top={700} size={210} color={ESP} />
          <Line f={f} a={20} b={200} text="por nós." top={930} size={200} color={CREAM} italic />
          <Abs style={{left: 440, top: 1210, width: lerp(0, 200, prog(f, 34, 50, E.out)), height: 6, background: ESP, borderRadius: 3}} />
        </AbsoluteFill>
      )}
      {/* FUNDO CREME */}
      {f >= 62 && f < 470 && <Bg c1="#fffaf1" c2="#e8d9bd" />}
      {/* CENA 2: titulo */}
      <Line f={f} a={84} b={166} text="Puff Comfy" top={300} size={185} color={ESP} />
      <Line f={f} a={96} b={166} text="o carro-chefe da casa" top={530} size={72} color={GOLD} italic />
      {/* PUFF */}
      {puffVisible && (
        <>
          <Abs style={{left: 540 - 340 * sx * (f >= 276 ? Math.min(1, puffIn) : 1), top: 1560 - 40, width: 680 * sx, height: 80, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(43,36,32,.32), rgba(43,36,32,0) 70%)', zIndex: 8, opacity: f < land ? prog(f, P0, land) : 1}} />
          <Abs style={{left: 0, top: puffTop, width: 1080, height: 1560 - puffTop, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 10, transform: `translateY(${py}px) scale(${sx * breathe * Math.min(1.02, puffIn)},${sy * breathe * Math.min(1.02, puffIn)})`, transformOrigin: '50% 100%', opacity: f >= 276 ? Math.min(1, puffIn) * (1 - prog(f, 392, 400)) : 1 - prog(f, 158, 168)}}>
            <Img src={staticFile('puff/puff_green.png')} style={{height: (1560 - puffTop) * 0.98, width: 'auto', filter: 'saturate(1.12) contrast(1.05) drop-shadow(0 18px 24px rgba(43,36,32,.25))'}} />
          </Abs>
        </>
      )}
      {/* CENA 3: cores com filmagem real */}
      {f >= 166 && f < 280 && (
        <>
          <Line f={f} a={168} b={270} text="Escolha" top={280} size={175} color={ESP} />
          <Line f={f} a={178} b={270} text="a sua cor." top={480} size={150} color={GOLD} italic />
          {[0, 1].map((i) => { const k = sp(f, 182 + i * 8, 15, 150), o = prog(f, 262, 274, E.inq);
            return (
              <Abs key={i} style={{left: 90 + i * 470, top: 760, width: 430, height: 640, borderRadius: 36, overflow: 'hidden', zIndex: 12, boxShadow: '0 30px 60px rgba(43,36,32,.28)', border: `6px solid ${CREAM}`, transform: `translateY(${lerp(1100, 0, Math.min(1, k)) + o * 1200}px) rotate(${lerp(i ? 8 : -8, i ? 2 : -2, Math.min(1, k))}deg)`}}>
                <Sequence from={182}>
                  {i === 0 ? <OffthreadVideo src={staticFile('clipA.mp4')} muted startFrom={120} style={{width: 430, height: 640, objectFit: 'cover', objectPosition: '30% 70%', filter: 'saturate(1.1)'}} />
                    : <OffthreadVideo src={staticFile('clipB.mp4')} muted startFrom={290} style={{width: 430, height: 640, objectFit: 'cover', objectPosition: '50% 92%', transform: 'scale(1.5)', transformOrigin: '50% 92%', filter: 'saturate(1.1)'}} />}
                </Sequence>
                <Abs style={{left: 24, bottom: 24, background: CREAM, color: ESP, fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: '0.1em', padding: '10px 22px', borderRadius: 30}}>{i === 0 ? 'VERDE' : 'AZUL'}</Abs>
              </Abs>
            ); })}
        </>
      )}
      {/* CENA 4: 160 kg */}
      {f >= 280 && f < 400 && (
        <>
          <Line f={f} a={280} b={396} text="Aguenta até" top={230} size={96} color={ESP} italic />
          {f >= 296 && <Abs style={{left: 0, top: 360, width: 1080, textAlign: 'center', zIndex: 20, fontFamily: FR, fontSize: 290, letterSpacing: '-0.04em', color: GOLD, lineHeight: 1, opacity: 1 - prog(f, 388, 396), transform: `scale(${f >= C1 && f < C1 + 10 ? 1 + 0.06 * Math.sin(((f - C1) / 10) * Math.PI) : 1})`}}>{val}<span style={{fontSize: 120}}> kg</span></Abs>}
        </>
      )}
      {/* CENA 5: fabricacao propria */}
      {f >= 396 && f < 478 && (
        <AbsoluteFill style={{background: ESP, zIndex: 40, transform: `translateY(${lerp(1920, 0, wipeUp(396))}px)`}}>
          <Line f={f} a={402} b={470} text="Fabricação" top={700} size={170} color={CREAM} />
          <Line f={f} a={412} b={470} text="própria." top={910} size={170} color={GOLD2} italic />
          <Abs style={{left: 240, top: 1160, width: 600, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: '0.22em', color: '#bfae95', opacity: prog(f, 430, 442)}}>NÃO É REVENDA</Abs>
        </AbsoluteFill>
      )}
      {/* CENA 6: final */}
      {f >= 466 && (
        <AbsoluteFill style={{zIndex: 50, transform: `translateY(${lerp(1920, 0, wipeUp(466))}px)`}}>
          <Bg c1="#fffaf1" c2="#e8d9bd" />
          <Abs style={{left: 0, top: 700, width: 1080, display: 'flex', justifyContent: 'center', opacity: prog(f, 470, 482), transform: `translateY(${lerp(30, 0, prog(f, 470, 484, E.out))}px)`}}><Img src={staticFile('puff/surgilar_t.png')} style={{width: 860, height: 'auto'}} /></Abs>
          <Abs style={{left: 340, top: 960, width: lerp(0, 400, prog(f, 486, 500, E.out)), height: 4, background: GOLD, borderRadius: 2}} />
          <Line f={f} a={490} b={999} text="Puff Comfy · fabricação própria" top={1000} size={60} color={ESP} italic />
          <Abs style={{left: 0, top: 1130, width: 1080, display: 'flex', justifyContent: 'center', opacity: prog(f, 500, 510), transform: `scale(${lerp(0.9, 1, prog(f, 500, 512, E.back))})`}}><div style={{background: ESP, color: CREAM, fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: '0.14em', padding: '20px 52px', borderRadius: 60}}>CHAME NO DIRECT</div></Abs>
        </AbsoluteFill>
      )}
      <Grain f={f} />
      <AbsoluteFill style={{background: '#000', zIndex: 99, opacity: Math.max(1 - prog(f, 0, 5), prog(f, AD2_LEN - 8, AD2_LEN))}} />
    </AbsoluteFill>
  );
};
