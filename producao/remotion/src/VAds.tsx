import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, spring, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog, rnd} from './lib';

const sp = (f: number, a: number, d = 12, st = 180) => spring({frame: f - a, fps: 30, config: {damping: d, stiffness: st}});
const useFonts = (list: [string, string, FontFaceDescriptors][]) => {
  const [h] = useState(() => delayRender('fontes'));
  useEffect(() => { Promise.all(list.map(([n, u, d]) => new FontFace(n, `url(${staticFile(u)})`, d).load())).then((fs) => { fs.forEach((x) => (document as any).fonts.add(x)); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
};
// palavra que entra e sai
const W: React.FC<{f: number; a: number; b: number; text: string; top: number; size: number; color: string; font: string; italic?: boolean; weight?: number; ls?: string}> = ({f, a, b, text, top, size, color, font, italic, weight = 900, ls = '-0.03em'}) => {
  if (f < a || f > b) return null; const k = sp(f, a, 13, 200), o = prog(f, b - 6, b);
  return <Abs style={{left: 40, top, width: 1000, textAlign: 'center', fontFamily: font, fontStyle: italic ? 'italic' : 'normal', fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing: ls, color, zIndex: 20, opacity: Math.min(1, k) * (1 - o), transform: `translateY(${lerp(50, 0, Math.min(1, k)) - o * 40}px)`, filter: `blur(${Math.max(0, (1 - k) * 6 + o * 6)}px)`}}>{text}</Abs>;
};

/* ======================= SURGILAR ======================= */
const CREAM = '#F6F1E9', ESP = '#2B2420', GOLD = '#C49A3C';
const FR = 'Fr900, Georgia, serif', FRI = 'Fr600i, Georgia, serif', SANS = '"Inter",Helvetica,Arial,sans-serif';
export const AD_LEN = 540;
const Box: React.FC<{open: number}> = ({open}) => (
  <svg width="560" height="460" viewBox="-280 -160 560 460" style={{overflow: 'visible'}}>
    <g transform={`rotate(${-lerp(0, 150, open)} -230 0)`}><path d="M-230 0 L0 0 L-20 -110 L-250 -110 Z" fill="#b8874f" stroke="#7a5428" strokeWidth="6" /></g>
    <g transform={`rotate(${lerp(0, 150, open)} 230 0)`}><path d="M230 0 L0 0 L20 -110 L250 -110 Z" fill="#b8874f" stroke="#7a5428" strokeWidth="6" /></g>
    <rect x="-230" y="0" width="460" height="280" fill="#c8955a" stroke="#7a5428" strokeWidth="6" />
    <rect x="-230" y="0" width="460" height="38" fill="#a87843" />
    <rect x="-40" y="0" width="80" height="280" fill="#e5c79a" opacity=".55" />
    <text x="0" y="190" textAnchor="middle" fontFamily="Fr900, Georgia, serif" fontSize="44" fill="#5a3c1c" opacity=".8">SURGILAR</text>
  </svg>
);
export const VAdSurgilar: React.FC = () => {
  useFonts([['Fr900', 'puff/fr900.woff2', {weight: '900'}], ['Fr600i', 'puff/fr600i.woff2', {style: 'italic', weight: '600'}]]);
  const f = useCurrentFrame();
  // fundo
  const bg = f < 70 ? `radial-gradient(circle at 50% 40%, #e2bb66 0%, ${GOLD} 55%, #9c7425 100%)` : f < 470 ? `radial-gradient(circle at 50% 38%, #fffaf0 0%, ${CREAM} 55%, #e6d6b8 100%)` : `radial-gradient(circle at 50% 35%, #fffaf0 0%, ${CREAM} 60%, #e6d6b8 100%)`;
  const wipe = f >= 60 && f < 80 ? prog(f, 60, 80, E.io) : -1;
  // caixa e puff
  const boxIn = sp(f, 84, 11, 150), boxOpen = prog(f, 118, 134, E.out), boxOut = prog(f, 176, 204, E.inq);
  const boxY = lerp(-1300, 0, Math.min(1.08, boxIn)) + boxOut * 1400;
  const pop = sp(f, 134, 8, 120);
  let px = 0, py = lerp(380, -60, Math.min(1.1, pop)), sx = lerp(0.6, 1, Math.min(1, pop)), sy = lerp(0.6, 1, Math.min(1, pop)), rot = lerp(-8, 0, Math.min(1, pop));
  if (f >= 176) py = lerp(-60, 40, prog(f, 176, 200, E.io));
  // escolha a cor: troca em 236 e divide em 268
  const blue = (f >= 236 && f < 268) || f >= 314 ? 1 : 0;
  const split = prog(f, 268, 284, E.io) * (1 - prog(f, 296, 314, E.io));
  // peso 160 kg
  const wDrop = prog(f, 330, 344, E.inq), hit = f - 344;
  if (f >= 344 && f < 380) { const k = Math.exp(-hit / 6) * Math.cos(hit * 0.7); sy *= 1 - 0.28 * k; sx *= 1 + 0.16 * k; }
  const showPuff = f >= 134 && f < 470;
  const puffImg = (hue: boolean, x: number) => (
    <Abs style={{left: 540 - 300 + x, top: 760 + py, width: 600, height: 760, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', transform: `rotate(${rot}deg) scale(${sx * (split > 0 ? lerp(1, 0.78, split) : 1)},${sy * (split > 0 ? lerp(1, 0.78, split) : 1)})`, transformOrigin: '50% 100%', zIndex: 12}}>
      <Img src={staticFile(hue ? 'puff/puff_blue.png' : 'puff/puff_green.png')} style={{width: 560, height: 'auto', filter: `${hue ? 'none' : 'saturate(1.15)'} drop-shadow(0 30px 30px rgba(43,36,32,.35))`}} />
    </Abs>
  );
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      {wipe >= 0 && <Abs style={{left: 0, top: lerp(1920, 0, wipe), width: 1080, height: 1920, background: CREAM, zIndex: 30}} />}
      <W f={f} a={6} b={66} text="Feito" top={700} size={190} color={ESP} font={FR} />
      <W f={f} a={26} b={66} text="por nós." top={900} size={190} color={CREAM} font={FRI} italic weight={600} ls="0" />
      {/* caixa */}
      {f >= 80 && f < 210 && <Abs style={{left: 260, top: 1080 + boxY, zIndex: 14, transform: `rotate(${lerp(6, 0, Math.min(1, boxIn))}deg)`}}><Box open={boxOpen} /></Abs>}
      {f >= 80 && f < 210 && <Abs style={{left: 290, top: 1530, width: 500, height: 60, borderRadius: '50%', background: 'rgba(43,36,32,.18)', filter: 'blur(10px)', zIndex: 5, opacity: 1 - boxOut}} />}
      {showPuff && (split > 0 ? <>{puffImg(false, -lerp(0, 230, split))}{puffImg(true, lerp(0, 230, split))}</> : puffImg(blue === 1, 0))}
      {showPuff && <Abs style={{left: 260, top: 1500 + Math.max(0, py * 0.1), width: 560, height: 70, borderRadius: '50%', background: 'rgba(43,36,32,.2)', filter: 'blur(14px)', zIndex: 6}} />}
      {f >= 232 && f < 244 && <Abs style={{left: 540 - (f - 232) * 90, top: 1100 - (f - 232) * 90, width: (f - 232) * 180, height: (f - 232) * 180, borderRadius: '50%', border: `10px solid ${GOLD}`, opacity: 1 - (f - 232) / 12, zIndex: 13}} />}
      <W f={f} a={170} b={232} text="Puff Comfy" top={330} size={150} color={ESP} font={FR} />
      <W f={f} a={206} b={290} text="Escolha a cor." top={330} size={130} color={ESP} font={FR} />
      <W f={f} a={292} b={402} text="Aguenta até" top={190} size={100} color={ESP} font={FRI} italic weight={600} ls="0" />
      <W f={f} a={312} b={402} text="160 kg" top={290} size={200} color={GOLD} font={FR} />
      {/* peso */}
      {f >= 326 && f < 400 && <Abs style={{left: 540 - 170, top: lerp(-500, 575, wDrop) - (hit > 0 ? Math.max(0, 40 * Math.exp(-hit / 5) * Math.abs(Math.sin(hit * 0.6))) : 0), zIndex: 16, opacity: 1 - prog(f, 384, 400)}}>
        <svg width="340" height="300"><path d="M110 70 Q110 10 170 10 Q230 10 230 70" fill="none" stroke="#1d1a17" strokeWidth="26" /><path d="M40 90 L300 90 L330 290 L10 290 Z" fill="#1d1a17" /><text x="170" y="215" textAnchor="middle" fontFamily={SANS} fontWeight="900" fontSize="64" fill={GOLD}>160 KG</text></svg>
      </Abs>}
      {f >= 344 && f < 362 && [0, 1, 2, 3, 4, 5].map((i) => <Abs key={i} style={{left: 540 + Math.cos(i * 1.05) * (200 + (f - 344) * 14) - 20, top: 1460 - Math.abs(Math.sin(i * 1.05)) * (f - 344) * 6, width: 40, height: 8, borderRadius: 4, background: ESP, opacity: 0.5 * (1 - (f - 344) / 18), zIndex: 8}} />)}
      {/* fabricacao propria */}
      {f >= 400 && f < 476 && <Abs style={{left: 0, top: 0, width: 1080, height: 1920, background: ESP, zIndex: 25, clipPath: `circle(${lerp(0, 1300, prog(f, 400, 416, E.out))}px at 540px 1100px)`}} />}
      {f >= 400 && f < 476 && <Abs style={{left: 0, top: 0, width: 1080, height: 1920, zIndex: 26}}><W f={f} a={412} b={470} text="Fabricação" top={720} size={150} color={CREAM} font={FR} /><W f={f} a={426} b={470} text="própria." top={900} size={150} color={GOLD} font={FRI} italic weight={600} ls="0" /></Abs>}
      {/* final */}
      {f >= 470 && (
        <Abs style={{left: 0, top: 0, width: 1080, height: 1920, zIndex: 40}}>
          <Abs style={{left: 0, top: 340, width: 1080, display: 'flex', justifyContent: 'center', transform: `scale(${Math.min(1.04, sp(f, 472))})`}}><Img src={staticFile('surgilar.png')} style={{width: 640, height: 'auto'}} /></Abs>
          <Abs style={{left: 0, top: 600, width: 1080, textAlign: 'center', fontFamily: FR, fontSize: 132, color: ESP, letterSpacing: '-0.02em', opacity: prog(f, 480, 492)}}>Puff Comfy</Abs>
          <Abs style={{left: 0, top: 770, width: 1080, textAlign: 'center', fontFamily: FRI, fontStyle: 'italic', fontSize: 62, color: GOLD, opacity: prog(f, 488, 500)}}>fabricação própria</Abs>
          <Abs style={{left: 0, top: 920, width: 1080, display: 'flex', justifyContent: 'center', transform: `scale(${Math.min(1.05, sp(f, 500, 12, 220))})`}}><div style={{background: ESP, color: CREAM, fontFamily: SANS, fontWeight: 800, fontSize: 42, letterSpacing: '0.12em', padding: '18px 46px', borderRadius: 50}}>CHAME NO DIRECT</div></Abs>
          <Abs style={{left: 340, top: 1080, width: 400, opacity: prog(f, 506, 520)}}><Img src={staticFile('puff/puff_green.png')} style={{width: 190, height: 'auto', position: 'absolute', left: 0, filter: 'saturate(1.15)'}} /><Img src={staticFile('puff/puff_blue.png')} style={{width: 190, height: 'auto', position: 'absolute', left: 210}} /></Abs>
        </Abs>
      )}
      <AbsoluteFill style={{background: '#000', zIndex: 99, opacity: Math.max(1 - prog(f, 0, 5), prog(f, AD_LEN - 8, AD_LEN))}} />
    </AbsoluteFill>
  );
};

/* ======================= GL12 ======================= */
const BLUE = '#2F6BFF', INK = '#0a0c12';
const GS = '"Inter","Inter Display",Helvetica,Arial,sans-serif';
const Card: React.FC<{kind: 'sheet' | 'contact' | 'site'; style?: React.CSSProperties}> = ({kind, style}) => (
  <div style={{position: 'absolute', width: 300, height: 200, borderRadius: 22, background: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,.18)', border: '1px solid #e6e8ee', overflow: 'hidden', ...style}}>
    {kind === 'sheet' && <svg width="300" height="200">{Array.from({length: 6}).map((_, r) => Array.from({length: 4}).map((__, c) => <rect key={r + '-' + c} x={14 + c * 68} y={14 + r * 29} width="64" height="25" fill={r === 0 ? '#1f9d55' : '#eef2f6'} rx="3" />))}</svg>}
    {kind === 'contact' && <div style={{padding: 22, display: 'flex', gap: 16, alignItems: 'center'}}><div style={{width: 64, height: 64, borderRadius: 32, background: '#dfe6ff'}} /><div><div style={{width: 150, height: 18, borderRadius: 9, background: '#c9d2e6'}} /><div style={{width: 100, height: 14, borderRadius: 7, background: '#e3e8f2', marginTop: 10}} /></div></div>}
    {kind === 'site' && <div><div style={{height: 34, background: '#f1f3f7', display: 'flex', gap: 8, alignItems: 'center', paddingLeft: 14}}>{['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{width: 12, height: 12, borderRadius: 6, background: c}} />)}</div><div style={{margin: 16, height: 50, borderRadius: 10, background: BLUE}} /><div style={{margin: '0 16px', height: 14, width: 180, borderRadius: 7, background: '#e3e8f2'}} /></div>}
  </div>
);
const Screen: React.FC<{tab: number; f: number}> = ({tab, f}) => (
  <div style={{width: '100%', height: '100%', background: '#f7f8fb', display: 'flex', fontFamily: GS}}>
    <div style={{width: 150, background: INK, padding: 18, display: 'flex', flexDirection: 'column', gap: 14}}>
      <div style={{color: '#fff', fontWeight: 800, fontSize: 22}}>Sua marca</div>
      {['Site', 'Clientes', 'Planilha'].map((t, i) => <div key={t} style={{color: i === tab ? '#fff' : '#8a90a0', background: i === tab ? BLUE : 'transparent', borderRadius: 8, padding: '8px 10px', fontSize: 17, fontWeight: 700}}>{t}</div>)}
    </div>
    <div style={{flex: 1, padding: 20, position: 'relative'}}>
      {tab === 0 && <div><div style={{height: 120, borderRadius: 14, background: `linear-gradient(120deg, ${BLUE}, #6a8dff)`, color: '#fff', fontWeight: 900, fontSize: 30, padding: 18}}>Seu site no ar</div><div style={{display: 'flex', gap: 12, marginTop: 14}}>{[0, 1, 2].map((i) => <div key={i} style={{flex: 1, height: 90, borderRadius: 12, background: '#e6ebf5'}} />)}</div></div>}
      {tab === 1 && <div>{['Cliente A', 'Cliente B', 'Cliente C', 'Cliente D'].map((c, i) => <div key={c} style={{display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: 10, padding: '10px 12px', marginBottom: 10, border: '1px solid #e6e8ee', opacity: prog(f, i * 3, i * 3 + 6)}}><div style={{width: 30, height: 30, borderRadius: 15, background: '#dfe6ff'}} /><div style={{flex: 1, fontSize: 18, fontWeight: 700, color: INK}}>{c}</div><div style={{fontSize: 14, fontWeight: 700, color: '#fff', background: ['#1f9d55', BLUE, '#f59e0b', '#1f9d55'][i], borderRadius: 8, padding: '4px 10px'}}>{['Fechado', 'Proposta', 'Contato', 'Fechado'][i]}</div></div>)}</div>}
      {tab === 2 && <svg width="100%" height="100%" viewBox="0 0 420 300">{Array.from({length: 7}).map((_, r) => Array.from({length: 4}).map((__, c) => <rect key={r + '-' + c} x={c * 62} y={r * 30} width="58" height="26" rx="3" fill={r === 0 ? '#1f9d55' : '#ffffff'} stroke="#e1e5ec" />))}{[60, 110, 80, 140, 120].map((h, i) => <rect key={i} x={270 + i * 28} y={210 - h * prog(f, 0, 12)} width="20" height={h * prog(f, 0, 12)} rx="3" fill={BLUE} />)}</svg>}
      <Abs style={{right: 14, bottom: 10, fontSize: 12, color: '#9aa1b2'}}>exemplo</Abs>
    </div>
  </div>
);
export const VAdGl12: React.FC = () => {
  const f = useCurrentFrame();
  const dark = f >= 150 && f < 212 || f >= 450;
  const cards: [('sheet' | 'contact' | 'site'), number, number, number][] = [['sheet', 120, 520, -8], ['contact', 640, 640, 6], ['site', 360, 1180, -4], ['sheet', 700, 1260, 9], ['contact', 90, 1000, -10]];
  const scatter = prog(f, 96, 130, E.io), gather = prog(f, 138, 154, E.inq);
  const tab = f < 268 ? 0 : f < 314 ? 1 : 2;
  const lapIn = sp(f, 212, 14, 120);
  return (
    <AbsoluteFill style={{background: dark ? INK : '#ffffff', overflow: 'hidden'}}>
      {/* cartoes espalhados */}
      {f < 156 && cards.map(([k, x, y, r], i) => { const ap = sp(f, 4 + i * 8, 12, 160); const dx = (rnd(i + 3) - 0.5) * 500 * scatter, dy = (rnd(i + 9) - 0.5) * 400 * scatter;
        const gx = lerp(x + dx, 390, gather), gy = lerp(y + dy, 860, gather);
        return <Card key={i} kind={k} style={{left: gx, top: gy, transform: `rotate(${r + (rnd(i) - 0.5) * 30 * scatter}deg) scale(${Math.min(1, ap) * lerp(1, 0.3, gather)})`, opacity: Math.min(1, ap) * (1 - gather), zIndex: 5}} />; })}
      <W f={f} a={8} b={40} text="Planilha aqui." top={820} size={110} color={INK} font={GS} weight={800} ls="-0.05em" />
      <W f={f} a={40} b={70} text="Clientes ali." top={820} size={110} color={INK} font={GS} weight={800} ls="-0.05em" />
      <W f={f} a={70} b={100} text="Site em outro lugar." top={820} size={96} color={INK} font={GS} weight={800} ls="-0.05em" />
      <W f={f} a={100} b={148} text="Tudo espalhado." top={820} size={112} color={INK} font={GS} weight={800} ls="-0.05em" />
      <W f={f} a={154} b={206} text="E se fosse tudo…" top={720} size={92} color="#ffffff" font={GS} weight={700} ls="-0.04em" />
      <W f={f} a={176} b={206} text="junto?" top={860} size={230} color={BLUE} font={GS} weight={800} ls="-0.06em" />
      {f >= 196 && f < 206 && <Abs style={{left: 540 - (f - 196) * 60, top: 960 - (f - 196) * 60, width: (f - 196) * 120, height: (f - 196) * 120, borderRadius: '50%', background: BLUE, opacity: 0.35, zIndex: 3}} />}
      {/* notebook + celular */}
      {f >= 206 && f < 362 && (
        <Abs style={{left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${lerp(900, 0, Math.min(1, lapIn))}px)`}}>
          <W f={f} a={214} b={356} text="Tudo num lugar só." top={330} size={86} color={INK} font={GS} weight={800} ls="-0.045em" />
          <Abs style={{left: 60, top: 700, width: 900, height: 560, borderRadius: 26, background: '#16181f', padding: 22, boxShadow: '0 40px 90px rgba(0,0,0,.25)'}}><div style={{width: '100%', height: '100%', borderRadius: 10, overflow: 'hidden'}}><Screen tab={tab} f={f - (tab === 1 ? 268 : 314)} /></div></Abs>
          <Abs style={{left: -10, top: 1260, width: 1100, height: 34, borderRadius: '0 0 30px 30px', background: 'linear-gradient(#c9ccd4,#9ea3ad)'}} />
          <Abs style={{left: 700, top: lerp(1500, 960, Math.min(1, sp(f, 236, 14, 120))), width: 230, height: 460, borderRadius: 38, background: '#16181f', padding: 10, boxShadow: '0 30px 70px rgba(0,0,0,.3)'}}><div style={{width: '100%', height: '100%', borderRadius: 30, background: '#fff', overflow: 'hidden'}}><div style={{height: 120, background: `linear-gradient(140deg, ${BLUE}, #6a8dff)`, color: '#fff', fontFamily: GS, fontWeight: 900, fontSize: 22, padding: 16}}>Sua marca</div>{[0, 1, 2].map((i) => <div key={i} style={{margin: 12, height: 60, borderRadius: 10, background: '#e6ebf5'}} />)}<div style={{margin: 12, height: 44, borderRadius: 22, background: BLUE}} /></div></Abs>
        </Abs>
      )}
      {/* servicos */}
      {f >= 362 && f < 452 && <>
        <W f={f} a={364} b={448} text="Sites." top={560} size={170} color={INK} font={GS} weight={800} ls="-0.06em" />
        <W f={f} a={380} b={448} text="CRM." top={740} size={170} color={BLUE} font={GS} weight={800} ls="-0.06em" />
        <W f={f} a={396} b={448} text="Planilhas." top={920} size={170} color={INK} font={GS} weight={800} ls="-0.06em" />
        <W f={f} a={416} b={448} text="A GL12 monta pra você." top={1150} size={64} color="#5b6170" font={GS} weight={700} ls="-0.03em" />
      </>}
      {/* final */}
      {f >= 450 && (
        <Abs style={{left: 0, top: 0, width: 1080, height: 1920, background: `radial-gradient(circle at 50% 35%, #1a3cff44 0%, ${INK} 60%)`}}>
          <Abs style={{left: 0, top: 380, width: 1080, display: 'flex', justifyContent: 'center', transform: `scale(${Math.min(1.06, sp(f, 452, 10, 160))})`}}><Img src={staticFile('film2/logo_g.png')} style={{height: 240, width: 'auto', filter: `drop-shadow(0 0 30px ${BLUE})`}} /></Abs>
          <Abs style={{left: 0, top: 680, width: 1080, textAlign: 'center', fontFamily: GS, fontWeight: 800, fontSize: 96, letterSpacing: '-0.05em', color: '#fff', opacity: prog(f, 460, 472)}}>GL12 STUDIOS</Abs>
          <Abs style={{left: 0, top: 830, width: 1080, textAlign: 'center', fontFamily: GS, fontWeight: 700, fontSize: 54, color: '#cfd6e6', opacity: prog(f, 470, 482)}}>Comenta <span style={{color: BLUE}}>SITE</span></Abs>
          <Abs style={{left: 300, top: 930, width: 480, textAlign: 'center', padding: '14px 0', borderRadius: 40, background: BLUE, fontFamily: GS, fontWeight: 800, fontSize: 42, color: '#fff', transform: `scale(${Math.min(1.05, sp(f, 480, 12, 220))})`}}>Siga @gl12studios</Abs>
        </Abs>
      )}
      <AbsoluteFill style={{background: '#000', zIndex: 99, opacity: Math.max(1 - prog(f, 0, 5), prog(f, AD_LEN - 8, AD_LEN))}} />
    </AbsoluteFill>
  );
};
