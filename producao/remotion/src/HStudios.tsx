import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hstudios.json';
import {Abs, Bokeh, Caption, Char, clamp, Cta, E, Img, lerp, P, Phone, SANS, Scene, shade, Sneaker, StatusBar, staticFile, Tags, TL, useFonts} from './Story';

const tl = tlj as TL;
export const HSTUDIOS_LEN = Math.round(tl.total * 60);
const B = '#2F6BFF', NAVY = '#0B1640';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };
const JU = {skin: '#C98D66', hair: '#3A2418', hairStyle: 'long' as const, shirt: '#F2A33A', pants: '#2C3550', seed: 2};
const MA = {skin: '#E2AE86', hair: '#1E1612', hairStyle: 'short' as const, shirt: '#1F2A44', pants: '#1A1F2E', seed: 5};

const Room: React.FC = () => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#E7EDFF 0%,#D3DDFF 62%,#AFC0F0 62%,#9AAEEA 100%)'}} />
  <Abs style={{left: 640, top: 240, width: 330, height: 420, borderRadius: 18, background: 'linear-gradient(180deg,#1B2B6B,#3B5BD9)', border: '14px solid #F7F9FF', boxShadow: 'inset 0 0 40px rgba(0,0,0,.25)'}}>
    {Array.from({length: 12}).map((_, i) => <div key={i} style={{position: 'absolute', left: 20 + (i % 4) * 70, top: 200 + Math.floor(i / 4) * 60, width: 40, height: 120, background: '#0E1A4A'}}><div style={{width: 8, height: 8, background: '#FFD978', margin: '12px 8px'}} /></div>)}
  </Abs>
  <Abs style={{left: 110, top: 230, width: 70, height: 420}}><div style={{position: 'absolute', left: 30, top: 60, width: 8, height: 360, background: '#2C3550'}} /><div style={{position: 'absolute', left: 0, top: 0, width: 70, height: 80, borderRadius: '40px 40px 8px 8px', background: '#FFE3A3', boxShadow: '0 0 80px #FFD978'}} /></Abs>
</>;
const Couch: React.FC<{z?: number}> = ({z = 3}) => <>
  <Abs style={{left: 60, top: 820, width: 960, height: 260, borderRadius: 60, background: '#5B6BD6', zIndex: z}} />
  <Abs style={{left: 40, top: 900, width: 1000, height: 220, borderRadius: 50, background: '#4A58C2', zIndex: z + 4}} />
  <Abs style={{left: 20, top: 860, width: 120, height: 260, borderRadius: 50, background: '#3F4CB0', zIndex: z + 5}} />
  <Abs style={{left: 940, top: 860, width: 120, height: 260, borderRadius: 50, background: '#3F4CB0', zIndex: z + 5}} />
</>;
const Card: React.FC<{x: number; y: number; rot?: number; z?: number; glow?: number}> = ({x, y, rot = 0, z = 30, glow = 0}) => <Abs style={{left: x, top: y, width: 190, height: 120, borderRadius: 14, background: 'linear-gradient(135deg,#FFD25E,#F29A2E)', transform: `rotate(${rot}deg)`, zIndex: z, boxShadow: `0 14px 30px rgba(0,0,0,.25), 0 0 ${60 * glow}px rgba(255,210,94,${glow})`}}>
  <div style={{position: 'absolute', left: 18, top: 26, width: 36, height: 28, borderRadius: 6, background: '#E9E2C8'}} /><div style={{position: 'absolute', left: 18, top: 78, width: 120, height: 10, borderRadius: 5, background: '#ffffffaa'}} />
</Abs>;
const Insta: React.FC<{t: number}> = ({t}) => <div style={{height: '100%', background: '#fff'}}>
  <StatusBar />
  <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px'}}><div style={{width: 46, height: 46, borderRadius: '50%', background: `conic-gradient(#F58529,#DD2A7B,#8134AF,#F58529)`, padding: 3}}><div style={{width: '100%', height: '100%', borderRadius: '50%', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 16}}>MR</div></div><div style={{fontWeight: 800, fontSize: 19}}>marcos.tenis</div></div>
  <div style={{height: 380, background: 'linear-gradient(160deg,#EEF2FF,#C9D6FF)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{transform: `rotate(-8deg) translateY(${Math.sin(t * 2) * 6}px)`}}><Sneaker w={320} color={B} /></div></div>
  <div style={{padding: '14px 18px', fontSize: 18, fontWeight: 700}}>♡  ◯  ➤</div>
  <div style={{padding: '0 18px', fontSize: 17, color: '#333'}}><b>marcos.tenis</b> Chegou! Link na bio 👟</div>
</div>;
const Bio: React.FC<{t: number; tap: number}> = ({t, tap}) => <div style={{height: '100%', background: '#fff'}}>
  <StatusBar />
  <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '20px 24px'}}><div style={{width: 110, height: 110, borderRadius: '50%', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 34}}>MR</div>
    <div style={{display: 'flex', gap: 22, fontSize: 18, textAlign: 'center'}}>{['Posts', 'Seguidores', 'Seguindo'].map((s) => <div key={s}><b style={{display: 'block', fontSize: 24}}>—</b>{s}</div>)}</div></div>
  <div style={{padding: '0 24px', fontSize: 19, lineHeight: 1.4}}><b>Marcos Tênis</b><br />Tênis originais · entrega na cidade<br /><span style={{color: '#00376B', fontWeight: 800, background: t > tap ? '#DCE8FF' : 'transparent', borderRadius: 6, padding: '2px 4px'}}>🔗 marcostenis.com.br</span></div>
  <div style={{display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 3, marginTop: 24}}>{Array.from({length: 9}).map((_, i) => <div key={i} style={{aspectRatio: '1', background: ['#C9D6FF', '#FFE1B8', '#DDE9D6'][i % 3], display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Sneaker w={90} color={[B, '#E8572F', '#2E9E6A'][i % 3]} /></div>)}</div>
</div>;
const Loading: React.FC<{t: number; a: number}> = ({t, a}) => { const sec = Math.max(0, t - a); return <div style={{height: '100%', background: '#fff'}}>
  <StatusBar />
  <div style={{margin: '8px 16px', height: 40, borderRadius: 12, background: '#EEF0F3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: '#555'}}>marcostenis.com.br</div>
  <div style={{margin: '0 16px', height: 5, background: '#E3E6EA', borderRadius: 3, overflow: 'hidden'}}><div style={{width: `${Math.min(34, 8 + sec * 9)}%`, height: '100%', background: '#9AA3AF'}} /></div>
  <div style={{display: 'flex', justifyContent: 'center', marginTop: 230}}><div style={{width: 70, height: 70, borderRadius: '50%', border: '8px solid #E1E4E8', borderTopColor: '#8A939F', transform: `rotate(${t * 400}deg)`}} /></div>
  {[0, 1, 2].map((i) => <div key={i} style={{margin: '26px 30px 0', height: 16, width: `${80 - i * 15}%`, background: '#EEF0F3', borderRadius: 8}} />)}
</div>; };
const Competitor: React.FC<{t: number; a: number}> = ({t, a}) => { const k = P(t, a + 0.25, a + 0.6, E.back); return <div style={{height: '100%', background: '#F5F6F8'}}>
  <StatusBar />
  <div style={{padding: '14px 22px', fontWeight: 900, fontSize: 22, letterSpacing: '0.08em'}}>LOJA CONCORRENTE</div>
  <div style={{margin: '0 18px', height: 260, borderRadius: 22, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Sneaker w={250} color="#E8572F" /></div>
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 40, transform: `scale(${k})`}}>
    <div style={{width: 110, height: 110, borderRadius: '50%', background: '#1DB954', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={60} height={60} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" stroke="#fff" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
    <div style={{fontSize: 28, fontWeight: 900, marginTop: 18}}>Pedido confirmado</div>
  </div>
</div>; };
const GoodSite: React.FC<{t: number; a: number; wa?: number}> = ({t, a, wa = 999}) => { const ld = P(t, a, a + 0.35); return <div style={{height: '100%', background: NAVY, color: '#fff'}}>
  <StatusBar dark />
  <div style={{margin: '0 16px', height: 5, background: '#1F2C66', borderRadius: 3, overflow: 'hidden'}}><div style={{width: `${ld * 100}%`, height: '100%', background: B, opacity: ld < 1 ? 1 : 0}} /></div>
  <div style={{opacity: ld, transform: `translateY(${(1 - ld) * 30}px)`}}>
    <div style={{display: 'flex', justifyContent: 'space-between', padding: '16px 22px', fontWeight: 900, fontSize: 20, letterSpacing: '0.06em'}}><span>MARCOS TÊNIS</span><span style={{opacity: 0.6}}>☰</span></div>
    <div style={{margin: '0 16px', height: 300, borderRadius: 24, background: 'linear-gradient(160deg,#2F6BFF,#1A3CB8)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{transform: `rotate(-10deg) translateY(${Math.sin(t * 2.4) * 8}px)`}}><Sneaker w={300} color="#fff" sole="#FFD25E" /></div></div>
    <div style={{padding: '18px 22px 0', fontSize: 34, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.05}}>O tênis do post.<br />Pronta entrega.</div>
    <div style={{margin: '22px 16px 0', height: 70, borderRadius: 20, background: '#25D366', color: '#06210F', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontWeight: 900, fontSize: 22, transform: `scale(${t > wa && t < wa + 0.15 ? 0.94 : 1})`, boxShadow: `0 0 ${t > wa - 0.6 ? 40 : 0}px #25D36699`}}>Comprar pelo WhatsApp</div>
  </div>
</div>; };
const Tap: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => { const d = t - at; if (d < -0.5 || d > 0.6) return null; const k = P(t, at - 0.5, at - 0.05, E.io);
  return <><Abs style={{left: x - 40 + (1 - k) * 160, top: y - 10 + (1 - k) * 240, width: 80, height: 100, borderRadius: '40px 40px 36px 36px', background: '#E2AE86', zIndex: 60, boxShadow: '0 10px 20px rgba(0,0,0,.25)', opacity: d > 0.35 ? 1 - (d - 0.35) / 0.25 : 1}} />
    {d > 0 && <Abs style={{left: x - d * 160, top: y - d * 160, width: d * 320, height: d * 320, borderRadius: '50%', border: `5px solid ${B}`, opacity: 1 - d / 0.6, zIndex: 59}} />}</>; };
const Store: React.FC = () => <>
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#F4F1EC 0%,#E9E3DA 58%,#C9B9A3 58%,#B9A790 100%)'}} />
  {[0, 1, 2].map((r) => <Abs key={r} style={{left: 70, top: 230 + r * 170, width: 940, height: 16, background: '#8A6F52', borderRadius: 4}}>
    {Array.from({length: 7}).map((_, i) => <div key={i} style={{position: 'absolute', left: 20 + i * 132, top: -96, width: 110, height: 96, borderRadius: 6, background: ['#E8572F', '#2F6BFF', '#2E9E6A', '#F2A33A', '#1F2A44'][(i + r * 2) % 5], boxShadow: 'inset 0 -16px 0 rgba(0,0,0,.15)'}} />)}
  </Abs>)}
  <Abs style={{left: 760, top: 110, width: 110, height: 110, borderRadius: '50%', background: '#fff', border: '8px solid #2C3550'}} />
</>;
const Clock: React.FC<{t: number}> = ({t}) => <Abs style={{left: 760, top: 110, width: 110, height: 110}}><div style={{position: 'absolute', left: 51, top: 18, width: 8, height: 40, background: '#2C3550', transformOrigin: '50% 100%', transform: `rotate(${t * 180}deg)`, borderRadius: 4}} /><div style={{position: 'absolute', left: 51, top: 30, width: 8, height: 28, background: '#E8572F', transformOrigin: '50% 100%', transform: `rotate(${t * 15}deg)`, borderRadius: 4}} /></Abs>;
const Counter: React.FC<{z?: number}> = ({z = 8}) => <Abs style={{left: 0, top: 960, width: 1080, height: 240, background: 'linear-gradient(180deg,#6B5440,#56432F)', zIndex: z, boxShadow: '0 -10px 30px rgba(0,0,0,.2)'}}><div style={{height: 26, background: '#8A6F52'}} /></Abs>;
const Laptop: React.FC<{t: number; a: number}> = ({t, a}) => { const blocks = [[0, 0, 100, 10], [0, 14, 100, 46], [0, 64, 48, 14], [52, 64, 48, 14], [0, 82, 100, 14]];
  return <Abs style={{left: 120, top: 430, width: 840, height: 560}}>
    <div style={{position: 'absolute', left: 60, top: 0, width: 720, height: 460, borderRadius: 26, background: '#0D1020', padding: 18, boxSizing: 'border-box', boxShadow: '0 40px 80px rgba(10,20,60,.45)'}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 12, background: NAVY, overflow: 'hidden'}}>
        {blocks.map(([x, y, w, h], i) => { const k = P(t, a + 0.25 + i * 0.22, a + 0.6 + i * 0.22, E.back); return <div key={i} style={{position: 'absolute', left: `${x + 2}%`, top: `${y + 2}%`, width: `${w - 4}%`, height: `${h - 2}%`, borderRadius: 10, background: i === 1 ? `linear-gradient(135deg,${B},#1A3CB8)` : i === 4 ? '#25D366' : '#1F2C66', transform: `scale(${k}) translateY(${(1 - Math.min(1, k)) * 40}px)`, opacity: Math.min(1, k * 1.4), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i === 1 && <Sneaker w={200} color="#fff" sole="#FFD25E" />}</div>; })}
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, top: 455, width: 840, height: 40, borderRadius: '0 0 30px 30px', background: 'linear-gradient(180deg,#C9CEDB,#9EA5B8)'}} />
  </Abs>; };
const Chip: React.FC<{t: number; at: number; x: number; y: number; txt: string}> = ({t, at, x, y, txt}) => { const k = P(t, at, at + 0.35, E.back); return <Abs style={{left: x, top: y, zIndex: 40, transform: `scale(${k})`, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 50, padding: '16px 26px 16px 16px', boxShadow: '0 20px 40px rgba(10,20,60,.25)', fontFamily: SANS, fontWeight: 800, fontSize: 28, color: '#0B1640'}}><div style={{width: 46, height: 46, borderRadius: '50%', background: B, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={26} height={26} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" stroke="#fff" strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>{txt}</Abs>; };
const Bubble: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => { const k = P(t, at, at + 0.4, E.back); return <Abs style={{left: x, top: y, zIndex: 45, transform: `scale(${k})`, transformOrigin: '0% 100%', background: '#fff', borderRadius: '26px 26px 26px 6px', padding: '20px 26px', boxShadow: '0 20px 40px rgba(0,0,0,.25)', fontFamily: SANS, maxWidth: 520}}>
  <div style={{fontSize: 20, fontWeight: 800, color: '#25A955', marginBottom: 6}}>WhatsApp · nova mensagem</div><div style={{fontSize: 34, fontWeight: 700, color: '#111'}}>Quero esse! Tem no 38?</div></Abs>; };

export const HStudios: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 60;
  const ctaA = LE(8) + 0.1;
  return <AbsoluteFill style={{background: '#0B1640', fontFamily: SANS}}>
    {/* 1 gancho */}
    <Scene t={t} a={0} b={L(1) - 0.1} zoom={[1.0, 1.06]}>
      <Room /><Couch />
      <Char t={t} x={150} y={420} s={0.92} {...JU} sit expr="happy" armR={-150} armL={-40} look={1} z={6} />
      <Card x={130} y={690} rot={-18} z={12} glow={0.5 + 0.5 * Math.sin(t * 4)} />
      <Phone x={560} y={330} w={400} rot={6} z={20}><Insta t={t} /></Phone>
    </Scene>
    {/* 2 link na bio */}
    <Scene t={t} a={L(1) - 0.1} b={L(2) - 0.1} bg="#E7EDFF" zoom={[1.0, 1.1]} pan={[0, 0, 0, -40]}>
      <Bokeh t={t} n={10} color="47,107,255" />
      <Phone x={300} y={230} w={480}><Bio t={t} tap={W(1, 'clicou')} /></Phone>
      <Tap t={t} at={W(1, 'clicou') + 0.15} x={420} y={505} />
    </Scene>
    {/* 3 não abriu */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.05} bg="#E7EDFF" zoom={[1.0, 1.12]}>
      <Phone x={300} y={230} w={480}><Loading t={t} a={L(2)} /></Phone>
    </Scene>
    {/* 4 três segundos */}
    <Scene t={t} a={L(3) - 0.05} b={L(4) - 0.1} bg="#1A0F12" zoom={[1.05, 1.0]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%,#5A1820,#1A0F12 70%)'}} />
      {(() => { const sw = P(t, W(3, 'fechou') - 0.05, W(3, 'fechou') + 0.4, E.inq); return <Phone x={300 - sw * 900} y={380} w={420} rot={-sw * 25}><Loading t={t} a={L(2)} /></Phone>; })()}
      {(() => { const n = Math.min(3, 1 + Math.floor((t - L(3)) / 0.33)); const k = P(t, L(3), L(3) + 0.3, E.back); return <Abs style={{left: 0, right: 0, top: 60, textAlign: 'center', zIndex: 40, fontFamily: SANS, fontWeight: 900, fontSize: 300, color: '#FF4D4D', letterSpacing: '-0.06em', textShadow: '0 20px 60px rgba(255,60,60,.5)', transform: `scale(${k})`}}>{n}s</Abs>; })()}
      <Char t={t} x={560} y={700} s={0.75} {...JU} expr="angry" armL={20} armR={-20} look={-1} z={30} />
    </Scene>
    {/* 5 concorrente */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.15} bg="#F5F6F8" zoom={[1.0, 1.07]}>
      <Phone x={300} y={230} w={480}><Competitor t={t} a={L(4)} /></Phone>
    </Scene>
    {/* 6 Marcos */}
    <Scene t={t} a={L(5) - 0.15} b={L(6) - 0.1} zoom={[1.0, 1.06]}>
      <Store /><Clock t={t} />
      <Char t={t} x={330} y={360} s={0.95} {...MA} expr="sad" armR={-140} armL={10} look={0.5} z={6} />
      <Counter />
      <Abs style={{left: 560, top: 640, zIndex: 20, background: '#fff', borderRadius: 26, padding: '18px 26px', boxShadow: '0 20px 40px rgba(0,0,0,.25)', fontFamily: SANS, transform: `scale(${P(t, L(5) + 0.6, L(5) + 1.0, E.back)})`}}><div style={{fontSize: 20, color: '#888', fontWeight: 700}}>WhatsApp</div><div style={{fontSize: 30, fontWeight: 800, color: '#333'}}>Nenhuma mensagem nova</div></Abs>
    </Scene>
    {/* 7 site certo */}
    <Scene t={t} a={L(6) - 0.1} b={L(7) - 0.1} bg="#E7EDFF" zoom={[1.0, 1.06]}>
      <Bokeh t={t} n={14} color="47,107,255" />
      <Abs style={{left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 64, color: NAVY, letterSpacing: '-0.03em', opacity: P(t, L(6), L(6) + 0.3)}}>do jeito <span style={{color: B}}>certo</span></Abs>
      <Laptop t={t} a={L(6)} />
    </Scene>
    {/* 8 checklist */}
    <Scene t={t} a={L(7) - 0.1} b={L(8) - 0.1} bg="#E7EDFF" zoom={[1.0, 1.05]}>
      <Bokeh t={t} n={10} color="47,107,255" />
      <Phone x={90} y={260} w={420} rot={-4} glow="#2F6BFF55"><GoodSite t={t} a={L(7)} /></Phone>
      <Chip t={t} at={W(7, 'rápido')} x={500} y={380} txt="Abre rápido" />
      <Chip t={t} at={W(7, 'produto')} x={500} y={530} txt="Produto na 1ª tela" />
      <Chip t={t} at={W(7, 'whatsapp')} x={500} y={680} txt="Botão de WhatsApp" />
    </Scene>
    {/* 9 a mensagem chega */}
    <Scene t={t} a={L(8) - 0.1} b={ctaA} zoom={[1.0, 1.05]}>
      <Store />
      <Char t={t} x={330} y={360} s={0.95} {...MA} expr={t > W(8, 'mensagem') ? 'happy' : 'neutral'} armR={-140} armL={t > W(8, 'mensagem') + 0.2 ? -120 : 10} look={0.5} z={6} />
      <Counter />
      <Phone x={600} y={320} w={330} rot={5} z={30}><GoodSite t={t} a={L(8) - 0.5} wa={W(8, 'clica') + 0.1} /></Phone>
      <Tap t={t} at={W(8, 'clica') + 0.1} x={765} y={850} />
      <Bubble t={t} at={W(8, 'mensagem')} x={110} y={250} />
    </Scene>
    <Cta t={t} a={ctaA} pressAt={W(9, 'studios') + 0.3} callAt={W(9, 'comenta')} handle="@gl12studios.tec" accent={B} bg="#07090D"
      logo={<div style={{width: 300, height: 300, borderRadius: 70, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 90px ${B}88`}}><Img src={staticFile('story/g_white.png')} style={{width: 170}} /></div>}
      title="GL12 STUDIOS" sub="Sites · Edição · Redes sociais" callA="Comenta" callB="SITE" />
    <Caption t={t} tl={tl} accent="#5C8DFF" keys={['cartão', 'site', 'segundos', 'fechou', 'concorrente', 'venda', 'certo', 'rápido', 'produto', 'whatsapp', 'mensagem']} hide={[9]} until={ctaA} />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
