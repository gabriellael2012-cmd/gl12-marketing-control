import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './msite.json';
import {Abs, Caption, clamp, Cta, E, lerp, P, SANS, Tags, TL} from './Story';
import {Backdrop, Grain, KText, Sc, Tap} from './UiKit';
import {GMark} from './Logos';
import {rnd} from './lib';

// Motion de segunda 14/12 — GL12 Studios · Sites. Site, empresa e mensagens são de EXEMPLO.
const tl = tlj as TL;
export const MSITE_LEN = Math.round(tl.total * 60);
const B = '#2F6BFF', B2 = '#7FA6FF', NAVY = '#060A1A', WA = '#25D366';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };

/* ---------- peças 2D ---------- */
const GlassC: React.FC<{x: number; y: number; w: number; h?: number; z?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, z = 20, style, children}) => <Abs style={{left: x, top: y, width: w, height: h, zIndex: z, borderRadius: 30, background: 'linear-gradient(160deg, rgba(255,255,255,.15), rgba(255,255,255,.04))', border: '1.5px solid rgba(169,196,255,.35)', backdropFilter: 'blur(14px)', boxShadow: '0 30px 70px rgba(0,0,20,.55), inset 0 1px 0 rgba(255,255,255,.2)', fontFamily: SANS, color: '#fff', boxSizing: 'border-box', ...style}}>{children}</Abs>;
const Bar: React.FC<{w: number | string; h?: number; c?: string; mt?: number}> = ({w, h = 14, c = 'rgba(255,255,255,.28)', mt = 10}) => <div style={{width: w, height: h, borderRadius: h / 2, background: c, marginTop: mt}} />;
const Note: React.FC<{top: number; children: React.ReactNode; color?: string}> = ({top, children, color = '#A9B8E6'}) => <Abs style={{left: 0, right: 0, top, textAlign: 'center', fontSize: 21, fontWeight: 800, letterSpacing: '.16em', color, zIndex: 60, fontFamily: SANS}}>{children}</Abs>;
const Step: React.FC<{t: number; at: number; out: number; n: string; txt: string}> = ({t, at, out, n, txt}) => { const k = P(t, at, at + 0.4, E.back); const o = P(t, out, out + 0.3); if (t < at || o >= 1) return null;
  return <Abs style={{left: 0, right: 0, top: 175, display: 'flex', justifyContent: 'center', zIndex: 60, opacity: 1 - o, transform: `translateY(${(1 - Math.min(1, k)) * 30 - o * 20}px) scale(${lerp(0.9, 1, Math.min(1, k))})`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 34px 16px 18px', borderRadius: 60, background: 'rgba(47,107,255,.16)', border: `2px solid ${B}88`, fontFamily: SANS}}>
      <div style={{width: 58, height: 58, borderRadius: 30, background: B, color: '#fff', fontWeight: 900, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
      <span style={{fontSize: 54, fontWeight: 900, color: '#fff', letterSpacing: '-0.03em'}}>{txt}</span></div></Abs>; };

/* ---------- 1A: a busca ---------- */
const QUERY = 'móveis planejados perto de mim';
const Search: React.FC<{t: number}> = ({t}) => {
  const k = P(t, 0.1, 0.7, E.back); const n = Math.floor(QUERY.length * clamp((t - 0.45) / 1.0)); const enter = W(0, 'google') + 0.15;
  return <>
    <div style={{position: 'absolute', left: 70, top: 560, width: 940, height: 124, perspective: 1200, zIndex: 30}}>
      <div style={{width: '100%', height: '100%', borderRadius: 62, background: '#fff', display: 'flex', alignItems: 'center', gap: 24, padding: '0 36px', boxSizing: 'border-box', transform: `rotateX(${(1 - Math.min(1, k)) * 70}deg) scale(${lerp(0.7, 1, Math.min(1, k))})`, opacity: clamp(k * 2), boxShadow: `0 30px 80px rgba(0,0,30,.5), 0 0 0 ${t > enter && t < enter + 0.3 ? 8 : 0}px ${B}66`, fontFamily: SANS}}>
        <svg width={48} height={48} viewBox="0 0 24 24"><circle cx={10} cy={10} r={6.5} stroke="#5F6675" strokeWidth={2.6} fill="none" /><path d="M15 15l5.5 5.5" stroke="#5F6675" strokeWidth={2.6} strokeLinecap="round" /></svg>
        <span style={{fontSize: 42, fontWeight: 600, color: '#1B1F2A', whiteSpace: 'nowrap'}}>{QUERY.slice(0, n)}<span style={{color: B, opacity: Math.floor(t * 3) % 2}}>|</span></span>
      </div>
    </div>
    <Tap t={t} at={enter} x={940} y={622} color={B2} />
    {[0, 1, 2].map((i) => { const a = enter + 0.15 + i * 0.13; const r = P(t, a, a + 0.55, E.back); if (t < a) return null; const mine = i === 1;
      return <div key={i} style={{position: 'absolute', left: 90, top: 740 + i * 170, width: 900, height: 148, perspective: 1100, zIndex: 25}}>
        <div style={{width: '100%', height: '100%', borderRadius: 26, background: mine ? 'rgba(255,90,90,.12)' : 'rgba(255,255,255,.08)', border: `1.5px solid ${mine ? '#FF6B6B88' : 'rgba(169,196,255,.25)'}`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxSizing: 'border-box', transform: `translateY(${(1 - Math.min(1, r)) * 120}px) rotateX(${(1 - Math.min(1, r)) * -50}deg)`, opacity: clamp(r * 2), fontFamily: SANS}}>
          <div style={{width: 68, height: 68, borderRadius: 34, background: mine ? '#FF6B6B' : 'rgba(255,255,255,.25)', flex: 'none'}} />
          <div style={{flex: 1}}>{mine ? <><div style={{fontSize: 34, fontWeight: 800, color: '#fff'}}>Sua empresa</div><div style={{fontSize: 24, fontWeight: 600, color: '#FF9C9C', marginTop: 6}}>sem site · sem link</div></> : <><Bar w="70%" h={18} mt={0} /><Bar w="45%" h={14} c="rgba(127,166,255,.45)" /></>}</div>
        </div></div>; })}
    <KText t={t} a={W(0, 'que') - 0.1} words={['O', 'que', 'ele', 'encontrou?']} size={112} top={250} hi={[3]} hiColor={B2} st={0.07} />
  </>;
};

/* ---------- 1B: perfil sem link + chamadas ---------- */
const Profile: React.FC<{t: number}> = ({t}) => {
  const a = L(1); const k = P(t, a - 0.05, a + 0.45, E.back); const shake = (at: number) => t > at && t < at + 0.35 ? Math.sin(t * 90) * 14 * (1 - (t - at) / 0.35) : 0;
  const xl = W(1, 'link'); const sx = shake(xl) + shake(W(1, 'atende'));
  return <>
    <GlassC x={110 + sx} y={330} w={860} h={430} style={{padding: 36, transform: `scale(${Math.min(1.02, k)})`, opacity: clamp(k * 2)}}>
      <div style={{display: 'flex', gap: 30, alignItems: 'center'}}>
        <div style={{width: 150, height: 150, borderRadius: 75, padding: 6, background: `conic-gradient(${B}, ${B2}, #FF6B6B, ${B})`}}><div style={{width: '100%', height: '100%', borderRadius: 75, background: '#1A2350'}} /></div>
        <div style={{flex: 1}}><div style={{fontSize: 42, fontWeight: 900}}>Sua empresa</div><div style={{fontSize: 26, fontWeight: 600, color: B2, marginTop: 6}}>@suaempresa</div><Bar w="80%" /><Bar w="55%" /></div>
      </div>
      <div style={{marginTop: 40, height: 92, borderRadius: 20, border: `2px ${t > xl ? 'solid #FF6B6B' : 'dashed rgba(169,196,255,.5)'}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', background: t > xl ? 'rgba(255,90,90,.12)' : 'transparent'}}>
        <svg width={38} height={38} viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" stroke={t > xl ? '#FF6B6B' : B2} strokeWidth={2.4} fill="none" strokeLinecap="round" /></svg>
        <span style={{fontSize: 32, fontWeight: 700, color: t > xl ? '#FF9C9C' : '#fff'}}>{t > xl ? 'Nenhum link na bio' : 'Link na bio'}</span>
      </div>
    </GlassC>
    {t > xl && (() => { const s = P(t, xl, xl + 0.3, E.back); return <Abs style={{left: 700 + sx, top: 280, zIndex: 40, transform: `rotate(-12deg) scale(${lerp(2.4, 1, Math.min(1, s))})`, opacity: clamp(s * 3), border: '8px solid #FF4D4D', color: '#FF4D4D', borderRadius: 18, padding: '6px 22px', fontSize: 58, fontWeight: 900, fontFamily: SANS, letterSpacing: '.04em', background: 'rgba(30,0,0,.35)'}}>SEM LINK</Abs>; })()}
    {[0, 1, 2].map((i) => { const at = W(1, 'número') + i * 0.32; const k2 = P(t, at, at + 0.4, E.back); if (t < at) return null; const missed = t > W(1, 'ninguém') + i * 0.18;
      return <GlassC key={i} x={150 + i * 22 + sx} y={830 + i * 120} w={780 - i * 44} h={104} z={30 - i} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', transform: `translateY(${(1 - Math.min(1, k2)) * 80}px)`, opacity: clamp(k2 * 2), background: missed ? 'linear-gradient(160deg, rgba(255,80,80,.28), rgba(255,80,80,.08))' : undefined, borderColor: missed ? '#FF6B6B99' : undefined}}>
        <div style={{width: 60, height: 60, borderRadius: 30, background: missed ? '#FF4D4D' : '#1DB954', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: missed ? 'rotate(135deg)' : `rotate(${Math.sin(t * 40) * 12}deg)`}}>
          <svg width={32} height={32} viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="#fff" /></svg></div>
        <span style={{fontSize: 32, fontWeight: 800}}>{missed ? 'Chamada não atendida' : 'Chamando…'}</span>
      </GlassC>; })}
    <KText t={t} a={xl} words={['SEM', 'LINK.']} size={120} top={150} hi={[1]} hiColor="#FF6B6B" out={[W(1, 'número') - 0.2, W(1, 'número') + 0.1]} />
    <KText t={t} a={W(1, 'ninguém')} words={['SEM', 'RESPOSTA.']} size={112} top={150} hi={[1]} hiColor="#FF6B6B" />
  </>;
};

/* ---------- palco 3D: o site se montando ---------- */
type Cam = {rx: number; ry: number; rz: number; s: number; ty: number; oy: number};
const camAt = (t: number): Cam => {
  const K: [number, number, Cam][] = [
    [L(2) - 0.1, L(2) - 0.1, {rx: 66, ry: 0, rz: -44, s: 0.46, ty: 0, oy: 0}],
    [L(2) - 0.1, L(2) + 2.4, {rx: 54, ry: 0, rz: -32, s: 0.84, ty: 0, oy: -20}],
    [L(3) - 0.35, L(3) + 0.55, {rx: 38, ry: 0, rz: -10, s: 0.78, ty: 250, oy: -170}],
    [L(4) - 0.3, L(4) + 0.6, {rx: 44, ry: 0, rz: 16, s: 0.9, ty: -60, oy: -20}],
    [L(5) - 0.3, L(5) + 0.55, {rx: 34, ry: 0, rz: -8, s: 0.95, ty: -330, oy: 170}],
    [L(6) - 0.25, L(6) + 0.65, {rx: 0, ry: 0, rz: 0, s: 0.7, ty: 0, oy: -10}],
    [L(6) + 0.65, L(7) - 0.15, {rx: 6, ry: -16, rz: 0, s: 0.7, ty: 0, oy: -10}],
    [L(7) - 0.2, L(7) + 0.8, {rx: 26, ry: 0, rz: 0, s: 0.5, ty: 0, oy: 190}],
  ];
  let c = K[0][2];
  for (const [a, b, v] of K) { if (t <= a) break; const k = b > a ? E.io(clamp((t - a) / (b - a))) : 1; c = {rx: lerp(c.rx, v.rx, k), ry: lerp(c.ry, v.ry, k), rz: lerp(c.rz, v.rz, k), s: lerp(c.s, v.s, k), ty: lerp(c.ty, v.ty, k), oy: lerp(c.oy, v.oy, k)}; }
  // respiração da câmera
  return {...c, rz: c.rz + Math.sin(t * 0.9) * 1.2 * (t < L(6) ? 1 : 0), rx: c.rx + Math.sin(t * 0.7) * 1.0};
};

const PW = 700, PH = 1240;
const Layer: React.FC<{t: number; i: number; x: number; y: number; w: number; h: number; z: number; ex: number; fill: number; base: number; label: string; active?: number; r?: number; children?: React.ReactNode; lift?: number}> = ({t, i, x, y, w, h, z, ex, fill, base, label, active = 0, r = 18, children, lift = 0}) => {
  const rise = P(t, L(2) + 0.15 + i * 0.17, L(2) + 0.75 + i * 0.17, E.back); const zz = (z * Math.max(0, rise) + lift) * ex + lift * (1 - ex) * 0;
  return <>
    <div style={{position: 'absolute', left: x + 8, top: y + 14, width: w, height: h, borderRadius: r, background: 'rgba(0,0,20,.55)', filter: 'blur(14px)', opacity: 0.5 * clamp(rise) * ex * (1 - base * (1 - fill)), transform: 'translateZ(1px)'}} />
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, transform: `translateZ(${zz + 2}px)`, opacity: clamp(rise * 2), border: `2.5px ${fill > 0.5 ? 'solid' : 'dashed'} ${fill > 0.5 ? `rgba(127,166,255,${0.25 + active * 0.75})` : B2}`, boxShadow: active > 0 ? `0 0 ${50 * active}px ${B}aa` : undefined, background: `rgba(47,107,255,${0.10 * (1 - fill)})`, overflow: 'hidden', boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: 18, top: 14, fontSize: 22, fontWeight: 900, letterSpacing: '.14em', color: B2, opacity: 1 - fill, fontFamily: SANS}}>{label}</div>
      <div style={{position: 'absolute', inset: 0, opacity: fill}}>{children}</div>
    </div>
  </>;
};

const Sofa = () => <svg width="100%" height="100%" viewBox="0 0 200 150"><rect x={30} y={70} width={140} height={40} rx={10} fill="#E9D8C4" /><rect x={20} y={60} width={26} height={56} rx={10} fill="#D9C2A8" /><rect x={154} y={60} width={26} height={56} rx={10} fill="#D9C2A8" /><rect x={40} y={46} width={120} height={34} rx={10} fill="#F2E6D8" /><rect x={36} y={110} width={6} height={14} fill="#5A3B26" /><rect x={158} y={110} width={6} height={14} fill="#5A3B26" /></svg>;
const Cabinet = () => <svg width="100%" height="100%" viewBox="0 0 200 150"><rect x={40} y={20} width={120} height={110} rx={6} fill="#B0825A" /><rect x={48} y={28} width={50} height={94} rx={4} fill="#C99B70" /><rect x={102} y={28} width={50} height={94} rx={4} fill="#C99B70" /><rect x={90} y={66} width={4} height={18} rx={2} fill="#3D2818" /><rect x={106} y={66} width={4} height={18} rx={2} fill="#3D2818" /></svg>;
const Table = () => <svg width="100%" height="100%" viewBox="0 0 200 150"><ellipse cx={100} cy={64} rx={70} ry={16} fill="#8A5A3A" /><rect x={94} y={70} width={12} height={52} fill="#5A3B26" /><ellipse cx={100} cy={124} rx={34} ry={7} fill="#5A3B26" /><rect x={60} y={48} width={22} height={14} rx={3} fill="#2F6BFF" opacity={0.0} /></svg>;
const HEAD = 'Móveis planejados para quem quer a casa pronta.';

const Stage: React.FC<{t: number}> = ({t}) => {
  const c = camAt(t);
  const ex = 1 - P(t, L(6) - 0.2, L(6) + 0.55, E.io);
  const base = P(t, L(3) - 0.25, L(3) + 0.35);
  const fHero = P(t, L(3) - 0.15, L(3) + 0.3), fGal = P(t, W(4, 'fotos') - 0.2, W(4, 'fotos') + 0.2), fSrv = P(t, W(4, 'serviços') - 0.2, W(4, 'serviços') + 0.2), fDep = P(t, W(4, 'depoimentos') - 0.25, W(4, 'depoimentos') + 0.15), fBtn = P(t, L(5) + 0.05, L(5) + 0.4);
  const act = (a: number, b: number) => P(t, a, a + 0.3) * (1 - P(t, b - 0.3, b));
  const press = W(5, 'whatsapp'); const pk = t > press && t < press + 0.2 ? 1 : 0;
  const nh = Math.floor(HEAD.length * clamp((t - W(3, 'mensagem')) / 1.1));
  const phone = 1 - ex;
  const load = clamp((t - W(6, 'rápido') + 0.2) / 0.5);
  return <div style={{position: 'absolute', left: 540, top: 800 + c.oy, width: 0, height: 0, perspective: 2000, zIndex: 20}}>
    <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `rotateX(${c.rx}deg) rotateY(${c.ry}deg) rotateZ(${c.rz}deg) scale(${c.s})`}}>
      <div style={{position: 'absolute', left: -PW / 2, top: -PH / 2, width: PW, height: PH, transformStyle: 'preserve-3d', transform: `translate3d(0, ${c.ty}px, 0)`}}>
        {/* chão quadriculado */}
        <div style={{position: 'absolute', left: -900, top: -700, width: PW + 1800, height: PH + 1400, backgroundImage: `linear-gradient(${B}40 2px, transparent 2px), linear-gradient(90deg, ${B}40 2px, transparent 2px)`, backgroundSize: '70px 70px', transform: 'translateZ(-30px)', opacity: ex * 0.9, maskImage: 'radial-gradient(closest-side, #000 40%, transparent)', WebkitMaskImage: 'radial-gradient(closest-side, #000 40%, transparent)'}} />
        {/* celular (aparece quando as camadas se fecham) */}
        <div style={{position: 'absolute', left: -30, top: -30, width: PW + 60, height: PH + 60, borderRadius: 96, background: '#0B0D12', boxShadow: `0 0 0 4px #2B2E35, 0 60px 120px rgba(0,0,0,.6), 0 0 ${120 * phone}px ${B}55`, opacity: phone, transform: 'translateZ(-4px)'}} />
        {/* placa da página */}
        <div style={{position: 'absolute', inset: 0, borderRadius: phone > 0.5 ? 70 : 26, overflow: 'hidden', border: `2.5px solid rgba(127,166,255,${0.7 * (1 - base)})`, background: `rgba(14,22,60,${0.75 * (1 - base)})`}}>
          <div style={{position: 'absolute', inset: 0, background: '#F5F1EA', opacity: base}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 50, display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', background: base > 0.5 ? '#E8E2D8' : 'rgba(127,166,255,.12)', opacity: 1 - phone}}>
            {['#FF6159', '#FFBD2E', '#28C941'].map((cc) => <div key={cc} style={{width: 14, height: 14, borderRadius: 7, background: cc}} />)}
            <div style={{marginLeft: 16, flex: 1, height: 30, borderRadius: 15, background: base > 0.5 ? '#fff' : 'rgba(127,166,255,.2)', fontSize: 18, fontWeight: 700, color: '#5F6675', display: 'flex', alignItems: 'center', paddingLeft: 16, fontFamily: SANS}}>seusite.com.br</div>
          </div>
          {phone > 0 && <div style={{position: 'absolute', left: 0, top: 0, height: 8, width: `${load * 100}%`, background: B, opacity: phone * (1 - P(t, W(6, 'rápido') + 0.5, W(6, 'rápido') + 0.8))}} />}
        </div>
        <Layer t={t} i={0} x={30} y={68} w={640} h={70} z={40} ex={ex} base={base} fill={fHero} label="TOPO">
          <div style={{display: 'flex', alignItems: 'center', height: '100%', padding: '0 22px', gap: 14, background: '#fff', fontFamily: SANS}}><div style={{width: 34, height: 34, borderRadius: 9, background: '#7A5236'}} /><span style={{fontSize: 24, fontWeight: 900, color: '#2B1D14'}}>Sua empresa</span><div style={{flex: 1}} />{[60, 70, 56].map((w, j) => <div key={j} style={{width: w, height: 10, borderRadius: 5, background: '#CFC6B8'}} />)}</div>
        </Layer>
        <Layer t={t} i={1} x={30} y={156} w={640} h={400} z={90} ex={ex} base={base} fill={fHero} label="MENSAGEM" active={act(L(3), L(4))}>
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(135deg,#2B1D14,#7A5236)', padding: 34, boxSizing: 'border-box', fontFamily: SANS}}>
            <div style={{fontSize: 18, fontWeight: 800, letterSpacing: '.18em', color: '#F2C46D'}}>MARCENARIA · SITE DE EXEMPLO</div>
            <div style={{fontSize: 50, fontWeight: 900, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.04, marginTop: 16, minHeight: 156}}>{HEAD.slice(0, nh)}{t > W(3, 'mensagem') && nh < HEAD.length && <span style={{color: '#F2C46D'}}>|</span>}</div>
            <div style={{fontSize: 24, fontWeight: 600, color: '#E9D8C4', marginTop: 14, opacity: P(t, W(3, 'faz'), W(3, 'faz') + 0.3)}}>Projeto, fabricação e montagem.</div>
            <div style={{display: 'inline-block', marginTop: 22, padding: '16px 30px', borderRadius: 40, background: '#F2C46D', color: '#2B1D14', fontSize: 24, fontWeight: 900, transform: `scale(${P(t, W(3, 'quem'), W(3, 'quem') + 0.4, E.back)})`, transformOrigin: '0% 50%'}}>Pedir orçamento</div>
          </div>
        </Layer>
        <Layer t={t} i={2} x={30} y={574} w={640} h={210} z={130} ex={ex} base={base} fill={fGal} label="FOTOS" active={act(W(4, 'fotos') - 0.1, W(4, 'serviços'))}>
          <div style={{display: 'flex', gap: 14, padding: 14, height: '100%', boxSizing: 'border-box', background: '#fff'}}>
            {[Sofa, Cabinet, Table].map((Ic, j) => { const k = P(t, W(4, 'fotos') + j * 0.12, W(4, 'fotos') + 0.45 + j * 0.12, E.back); return <div key={j} style={{flex: 1, borderRadius: 14, background: ['#EFE3D3', '#E3EAF5', '#F1E6DA'][j], transform: `scale(${Math.max(0, k)})`, overflow: 'hidden'}}><Ic /></div>; })}
          </div>
        </Layer>
        <Layer t={t} i={3} x={30} y={802} w={640} h={120} z={95} ex={ex} base={base} fill={fSrv} label="SERVIÇOS" active={act(W(4, 'serviços') - 0.1, W(4, 'depoimentos'))}>
          <div style={{display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center', height: '100%', background: '#fff', fontFamily: SANS}}>
            {['Cozinhas', 'Closets', 'Painéis de TV'].map((s, j) => { const k = P(t, W(4, 'serviços') + j * 0.1, W(4, 'serviços') + 0.4 + j * 0.1, E.back); return <div key={j} style={{padding: '18px 24px', borderRadius: 40, background: '#2B1D14', color: '#fff', fontSize: 24, fontWeight: 800, transform: `scale(${Math.max(0, k)})`}}>{s}</div>; })}
          </div>
        </Layer>
        <Layer t={t} i={4} x={30} y={940} w={640} h={150} z={150} ex={ex} base={base} fill={fDep} label="DEPOIMENTOS" active={act(W(4, 'depoimentos') - 0.15, L(5))}>
          <div style={{display: 'flex', gap: 20, alignItems: 'center', height: '100%', padding: '0 26px', background: '#fff', fontFamily: SANS}}>
            <div style={{fontSize: 110, fontWeight: 900, color: '#F2C46D', lineHeight: 1, marginTop: 40}}>“</div>
            <div style={{width: 74, height: 74, borderRadius: 37, background: '#D9C2A8', flex: 'none'}} />
            <div style={{flex: 1}}><Bar w="92%" c="#D8D0C4" mt={0} /><Bar w="70%" c="#D8D0C4" /><div style={{fontSize: 17, fontWeight: 800, color: '#9A8F80', marginTop: 12, letterSpacing: '.08em'}}>DEPOIMENTO DO CLIENTE</div></div>
          </div>
        </Layer>
        <Layer t={t} i={5} x={110} y={1112} w={480} h={96} z={200} ex={ex} base={base} fill={fBtn} r={48} label="CONTATO" active={act(L(5), L(6))} lift={P(t, L(5), L(5) + 0.5, E.back) * 90 - pk * 60}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, height: '100%', background: WA, color: '#fff', fontFamily: SANS, fontSize: 32, fontWeight: 900}}>
            <svg width={40} height={40} viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="#fff" /><path d="M9 8.5c.3 2.6 2.6 5.3 5.6 6l1-1.1-1.6-.9-.8.8c-1-.4-2-1.4-2.5-2.5l.8-.8-.8-1.6z" fill={WA} /></svg>Chamar no WhatsApp</div>
          {t > press && t < press + 0.6 && <div style={{position: 'absolute', left: '50%', top: '50%', width: (t - press) * 900, height: (t - press) * 900, marginLeft: -(t - press) * 450, marginTop: -(t - press) * 450, borderRadius: '50%', background: 'rgba(255,255,255,.45)', opacity: 1 - (t - press) / 0.6}} />}
        </Layer>
      </div>
    </div>
  </div>;
};

/* ---------- noite ---------- */
const Night: React.FC<{t: number}> = ({t}) => { const k = P(t, L(7) - 0.3, L(7) + 0.6, E.io); if (k <= 0) return null;
  return <AbsoluteFill style={{opacity: k, zIndex: 5}}>
    <AbsoluteFill style={{background: 'radial-gradient(80% 50% at 50% 20%, #0C1640 0%, #02040C 75%)'}} />
    {Array.from({length: 70}).map((_, i) => <Abs key={i} style={{left: rnd(i * 3) * 1080, top: rnd(i * 5 + 1) * 1300, width: 3 + rnd(i) * 3, height: 3 + rnd(i) * 3, borderRadius: '50%', background: '#fff', opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i))}} />)}
    <Abs style={{left: 830, top: 110, width: 120, height: 120, borderRadius: '50%', boxShadow: '-26px 14px 0 0 #F2E6C8', transform: `translateY(${(1 - k) * 60}px)`, filter: 'drop-shadow(0 0 30px rgba(242,230,200,.5))'}} />
  </AbsoluteFill>; };
const Notif: React.FC<{t: number; at: number; y: number; title: string; hora: string}> = ({t, at, y, title, hora}) => { const k = P(t, at, at + 0.45, E.back); if (t < at) return null;
  return <GlassC x={90} y={y} w={900} h={118} z={60} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', transform: `translateY(${(1 - Math.min(1, k)) * -90}px) scale(${lerp(0.9, 1, Math.min(1, k))})`, opacity: clamp(k * 2), background: 'linear-gradient(160deg, rgba(255,255,255,.2), rgba(255,255,255,.07))'}}>
    <div style={{width: 66, height: 66, borderRadius: 18, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}><svg width={36} height={36} viewBox="0 0 24 24"><rect x={3} y={4} width={18} height={14} rx={3} stroke="#fff" strokeWidth={2.2} fill="none" /><path d="M3 8h18" stroke="#fff" strokeWidth={2.2} /></svg></div>
    <div style={{flex: 1}}><div style={{fontSize: 22, fontWeight: 700, color: B2, letterSpacing: '.06em'}}>SEU SITE</div><div style={{fontSize: 32, fontWeight: 800, marginTop: 2}}>{title}</div></div>
    <div style={{fontSize: 26, fontWeight: 700, color: '#C9D4F2'}}>{hora}</div></GlassC>; };

export const MSite: React.FC = () => {
  const t = useCurrentFrame() / 60;
  const ctaA = LE(7) + 0.35;
  const chat = W(5, 'whatsapp') + 0.2;
  return <AbsoluteFill style={{background: NAVY, fontFamily: SANS}}>
    <Backdrop t={t} base={NAVY} c1="rgba(47,107,255,.32)" c2="rgba(127,166,255,.16)" dots="rgba(169,196,255,.08)" />
    <Sc t={t} a={0} b={L(1) - 0.1} id="busca" first><Search t={t} /></Sc>
    <Sc t={t} a={L(1) - 0.1} b={L(2) - 0.1} id="perfil"><Profile t={t} /></Sc>
    <Sc t={t} a={L(2) - 0.1} b={ctaA + 0.6} id="palco" last>
      <Night t={t} />
      <Stage t={t} />
      <KText t={t} a={W(2, 'estrutura') - 0.05} words={['Começa', 'pela', 'estrutura.']} size={96} top={185} hi={[2]} hiColor={B2} out={[L(3) - 0.4, L(3) - 0.1]} />
      <Step t={t} at={L(3)} out={L(4) - 0.35} n="1" txt="A mensagem" />
      <Step t={t} at={L(4)} out={L(5) - 0.35} n="2" txt="A prova" />
      <Step t={t} at={L(5)} out={L(6) - 0.35} n="3" txt="O contato" />
      {t > chat && t < L(6) && (() => { const k = P(t, chat, chat + 0.45, E.back); const o = P(t, L(6) - 0.4, L(6) - 0.1);
        return <><GlassC x={150} y={300} w={780} h={150} z={70} style={{background: 'linear-gradient(160deg,#25D366,#128C4A)', border: 'none', padding: '26px 32px', transform: `scale(${Math.min(1.03, k)}) translateY(${-o * 30}px)`, transformOrigin: '50% 100%', opacity: clamp(k * 2) * (1 - o), borderRadius: '34px 34px 34px 8px'}}>
          <div style={{fontSize: 22, fontWeight: 800, opacity: 0.85}}>Nova conversa · mensagem de exemplo</div><div style={{fontSize: 36, fontWeight: 800, marginTop: 6}}>Olá! Vi o site e quero um orçamento.</div></GlassC></>; })()}
      {[['Leve', 50, 520, W(6, 'leve')], ['Rápido', 830, 760, W(6, 'rápido')], ['No celular', 40, 1010, W(6, 'celular')]].map(([s, x, y, at]) => { const k = P(t, at as number, (at as number) + 0.4, E.back); const o = P(t, L(7) - 0.4, L(7) - 0.1); if (t < (at as number) || o >= 1) return null;
        return <GlassC key={s as string} x={x as number} y={y as number} w={s === 'No celular' ? 260 : 220} h={92} z={70} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 34, fontWeight: 900, transform: `scale(${Math.min(1.04, k)})`, opacity: clamp(k * 2) * (1 - o), background: 'linear-gradient(160deg, rgba(47,107,255,.55), rgba(47,107,255,.2))'}}>
          <svg width={30} height={30} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" stroke="#fff" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{s as string}</GlassC>; })}
      <Notif t={t} at={W(7, 'atende')} y={250} title="Novo pedido de orçamento" hora="23:48" />
      <Notif t={t} at={W(7, 'enquanto')} y={385} title="Mensagem pelo formulário" hora="02:16" />
      <Notif t={t} at={W(7, 'dorme')} y={520} title="Novo contato no WhatsApp" hora="06:05" />
      {t > W(7, 'atende') && <Note top={655}>NOTIFICAÇÕES DE EXEMPLO</Note>}
    </Sc>
    <Cta t={t} a={ctaA} pressAt={W(8, 'studios') + 0.3} callAt={W(8, 'comenta')} handle="@gl12studios.tec" accent={B} bg="#07090D"
      logo={<div style={{width: 300, height: 300, borderRadius: 70, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 90px ${B}88`}}><GMark size={190} /></div>}
      title="GL12 STUDIOS" sub="Sites · Edição · Redes sociais" callA="Comenta" callB="SITE" />
    <Caption t={t} tl={tl} accent={B2} keys={['google', 'encontrou', 'link', 'ninguém', 'atende', 'estrutura', 'mensagem', 'prova', 'fotos', 'serviços', 'depoimentos', 'botão', 'whatsapp', 'leve', 'rápido', 'celular', 'dorme']} hide={[8]} until={ctaA} top={1450} />
    <Grain />
    <Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
