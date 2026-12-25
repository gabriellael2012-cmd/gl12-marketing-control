import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './hnoelstud.json';
import {Bokeh, Caption, Char, Phone, Scene, StatusBar, Tags, TL, useFonts} from './Story';
import {BrandPop, Bubble, CtaLogo, Msg, shake, Small, tlHelpers} from './HKit';
import {Abs, Arvore, Caixa, clamp, Duende, E, FelizTopo, GorroLogo, lerp, Luzes, Neve, Noel, NoelBusto, Noite, Oficina, P, rnd, SANS, Treno, VERM, OURO, VERD} from './NatalKit';

/* GL12 Studios — especial de Natal: "todo mundo mandou mensagem pro Papai Noel" */
const tl = tlj as TL; const {L, LE, W, len} = tlHelpers(tl); export const HNOELSTUD_LEN = len; const B = '#2F6BFF';
const Carta: React.FC<{x: number; y: number; r?: number; s?: number; z?: number}> = ({x, y, r = 0, s = 1, z = 25}) => <Abs style={{left: x, top: y, zIndex: z, transform: `rotate(${r}deg) scale(${s})`}}><svg width={170} height={116} viewBox="0 0 170 116"><rect width={170} height={116} rx={10} fill="#FFFDF6" /><path d="M4 8 L85 66 L166 8" stroke="#D9C7A8" strokeWidth={6} fill="none" /><circle cx={85} cy={66} r={16} fill={VERM} /></svg></Abs>;
const Correio: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => <Abs style={{left: x, top: y, zIndex: 12}}><svg width={300} height={560} viewBox="0 0 300 560" style={{overflow: 'visible'}}><rect x={128} y={280} width={44} height={280} fill="#6B4A33" /><path d="M10 130 Q10 10 150 10 Q290 10 290 130 V300 H10 Z" fill={VERM} transform={`translate(0 ${Math.sin(k * 20) * 5 * Math.exp(-k * 5)})`} /><path d="M10 130 Q10 10 150 10 Q290 10 290 130 L290 150 Q270 40 150 40 Q30 40 10 150 Z" fill="#fff" /><rect x={62} y={150} width={176} height={22} rx={11} fill="#5E1316" /><text x={150} y={240} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={40} fill="#fff">POLO NORTE</text></svg></Abs>;
const Crianca = {skin: '#C98E6B', hair: '#2B1D16', hairStyle: 'curly' as const, shirt: '#2F9BD6', pants: '#33415E', seed: 11};
const MSGS = ['Oi, Noel!!', 'Quero um patins', 'Chegou?', 'Noel???', '🎄🎄🎄', 'Me responde', 'É a Bia', 'Tá online?'];

export const HNoelStud: React.FC = () => {
  useFonts(); const t = useCurrentFrame() / 60; const ctaA = LE(8) + 0.2;
  const env = W(6, 'envia'), esc1 = W(6, 'escolhe'), end1 = W(6, 'endereço');
  const n4 = Math.floor(clamp((t - L(4)) * 5, 0, 20));
  return <AbsoluteFill style={{background: '#0A1437', fontFamily: SANS}}>
    {/* 0 cartinha no correio */}
    <Scene t={t} a={0} b={L(1) - 0.12} zoom={[1.0, 1.09]}>
      <Noite t={t} /><Correio x={650} y={700} k={Math.max(0, t - W(0, 'cartinha') - 0.45)} />
      <Char t={t} x={180} y={690} s={0.72} {...Crianca} expr="happy" armR={t < W(0, 'cartinha') + 0.3 ? 100 : 8} look={1} z={14} />
      {(() => { const k = P(t, W(0, 'cartinha'), W(0, 'cartinha') + 0.5, E.io); return k < 1 && <Carta x={lerp(500, 710, k)} y={lerp(900, 800, k) - Math.sin(k * Math.PI) * 200} r={lerp(-12, 20, k)} s={lerp(1, 0.5, k)} />; })()}
      {[0, 1, 2, 3, 4].map((i) => { const k = P(t, W(0, 'papai') + i * 0.12, W(0, 'papai') + 0.9 + i * 0.12, E.io); return k > 0 && k < 1 && <Carta key={i} x={lerp(720, 300 + i * 160, k)} y={lerp(650, -160, k)} r={k * 60 * (i % 2 ? 1 : -1)} s={0.7} />; })}
      <Neve t={t} />
    </Scene>
    {/* 1 a chuva de mensagens */}
    <Scene t={t} a={L(1) - 0.12} b={L(2) - 0.12} bg="#10204F" zoom={[1.0, 1.07]}>
      <Oficina t={t} prateleira={false} /><Luzes t={t} />
      <Noel t={t} x={60} y={520} s={0.9} expr={t > W(1, 'mensagem') ? 'shock' : 'neutral'} look={1} z={10} />
      <Phone x={560} y={440} w={370} rot={5 + Math.sin(t * 40) * (t > W(1, 'mandou') ? 1.6 : 0)} z={20} glow="#3FA7FF88"><div style={{position: 'relative', zIndex: 5, background: '#fff'}}><StatusBar /></div><div style={{textAlign: 'center', fontWeight: 900, fontSize: 30, padding: 6, position: 'relative', zIndex: 5, background: '#fff'}}>Mensagens</div>
        {MSGS.map((m, i) => { const a = W(1, 'todo') + i * 0.19; const off = Math.max(0, clamp((t - W(1, 'todo')) / 0.19, 0, 8) - 6) * 78; return <Msg key={i} t={t} at={a} y={110 + i * 78 - off} txt={m} />; })}</Phone>
      {(() => { const n = Math.floor(lerp(1, 99, P(t, W(1, 'todo'), W(1, 'mensagem') + 0.2, E.inq))); return <Abs style={{left: 770, top: 372, minWidth: 130, height: 130, borderRadius: 70, background: '#FF3B30', color: '#fff', fontWeight: 900, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px', zIndex: 40, transform: `scale(${P(t, W(1, 'todo'), W(1, 'todo') + 0.3, E.back) * (1 + 0.06 * Math.sin(t * 30))})`, border: '8px solid #fff'}}>{n >= 99 ? '99+' : n}</Abs>; })()}
    </Scene>
    {/* 2 "Noel? Tá aí?" */}
    <Scene t={t} a={L(2) - 0.12} b={L(3) - 0.12} bg="#DCEBFF" zoom={[1.0, 1.08]}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#BFD9FF,#EAF3FF)'}} /><Arvore x={620} y={520} t={t} /><Abs style={{left: -200, right: -200, top: 1180, height: 900, background: '#fff', borderRadius: '50% 50% 0 0 / 8% 8% 0 0'}} />
      <Char t={t} x={110} y={600} s={0.84} {...Crianca} expr={t > W(2, 'tá') ? 'sad' : t > W(2, 'noel?') ? 'think' : 'happy'} talk={t < LE(2)} armR={125} z={12} />
      <Abs style={{left: 372, top: 760, width: 74, height: 130, background: '#111', borderRadius: 16, zIndex: 13, transform: 'rotate(-10deg)', border: '5px solid #333'}} />
      <Bubble t={t} at={W(2, 'oi')} x={130} y={250} w={320} txt="Oi, Noel!" size={56} /><Bubble t={t} at={W(2, 'chegou')} x={470} y={300} w={450} txt="Chegou minha cartinha?" size={48} tail="none" /><Bubble t={t} at={W(2, 'noel?')} x={140} y={440} w={270} txt="Noel?" size={56} tail="none" bg="#FFE08A" />
      <Neve t={t} n={30} />
    </Scene>
    {/* 3 uma por uma, de luva */}
    <Scene t={t} a={L(3) - 0.12} b={L(4) - 0.12} zoom={[1.0, 1.1]}>
      <Oficina t={t} /><Luzes t={t} /><Noel t={t} x={270} y={500} s={1.05} expr="think" armR={108 + Math.sin(t * 13) * 7} armL={12} look={1} z={10} />
      <Phone x={690} y={620} w={250} rot={8} z={9}><StatusBar />{[0, 1, 2, 3, 4].map((i) => <Msg key={i} t={t} at={0} y={80 + i * 74} txt="Noel???" w={200} />)}</Phone>
      {(() => { const k = P(t, W(3, 'luva') - 0.05, W(3, 'luva') + 0.4, E.back); return <Abs style={{left: 170, top: 330, zIndex: 50, transform: `scale(${k}) rotate(-6deg)`, background: OURO, color: '#2b1a05', fontWeight: 900, fontSize: 82, padding: '10px 36px', borderRadius: 24, boxShadow: '0 16px 34px rgba(0,0,0,.35)'}}>de luva 🧤</Abs>; })()}
    </Scene>
    {/* 4 "essa tela não funciona com luva!" */}
    <Scene t={t} a={L(4) - 0.12} b={L(5) - 0.12} bg="#142759" zoom={[1.0, 1.05]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%,#2F56B0,#0C1B45)', transform: shake(t, W(4, 'luva'), 22)}} />
      <Noel t={t} x={60} y={600} s={0.84} expr="angry" talk={t > L(4) && t < LE(4)} armR={115} look={1} z={12} />
      <Phone x={510} y={330} w={410} rot={4} z={10} glow="#3FA7FF55"><StatusBar /><div style={{textAlign: 'center', fontWeight: 900, fontSize: 32}}>Bia</div><Msg t={t} at={0} y={120} txt="Noel? Tá aí?" w={380} />
        <div style={{position: 'absolute', left: 18, right: 18, top: 560, height: 78, borderRadius: 40, border: '3px solid #C8CFDB', fontWeight: 700, fontSize: 32, padding: '18px 24px', boxSizing: 'border-box', color: '#111', whiteSpace: 'nowrap', overflow: 'hidden'}}>{'hio hio hkjç,,lppo~~jjhk'.slice(0, n4)}</div>
        <div style={{position: 'absolute', left: 10, right: 10, top: 660, display: 'flex', flexWrap: 'wrap', gap: 6}}>{Array.from({length: 24}).map((_, i) => <div key={i} style={{width: 40, height: 48, borderRadius: 8, background: (Math.floor(t * 9) * 7 % 24) === i ? '#FF9A8F' : '#E2E6EE'}} />)}</div></Phone>
    </Scene>
    {/* 5 o duende chama a Studios */}
    <Scene t={t} a={L(5) - 0.12} b={W(5, 'gl12') - 0.32} zoom={[1.0, 1.06]}>
      <Oficina t={t} /><Luzes t={t} /><Duende t={t} x={300} y={560} s={0.86} expr="happy" armR={150} z={12} />
      <Abs style={{left: 610, top: 800, width: 62, height: 116, background: '#111', borderRadius: 14, zIndex: 13, transform: `rotate(${Math.sin(t * 30) * 5}deg)`}} /><Bubble t={t} at={W(5, 'duende')} x={440} y={390} w={460} txt="Já sei quem resolve!" size={48} />
    </Scene>
    <Scene t={t} a={W(5, 'gl12') - 0.32} b={L(6) - 0.12} base={1}><BrandPop t={t} at={W(5, 'gl12')} logo="marca/gl12-studios-logo.png" name="GL12 STUDIOS" ac={B} bg="#07102B" /><GorroLogo t={t} at={W(5, 'gl12') + 0.35} x={395} y={250} s={0.86} z={8} /><Neve t={t} n={40} /></Scene>
    {/* 6 o site: escolhe, endereço, envia */}
    <Scene t={t} a={L(6) - 0.12} b={L(7) - 0.12} bg="#0D1D4A" base={1.06} zoom={[1.0, 1.04]}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%,#2F6BFF,#0C1B45 75%)'}} /><Bokeh t={t} n={12} color="255,255,255" />
      <Phone x={265} y={180} w={540} z={20} glow="#7FB0FF88"><StatusBar />
        <div style={{background: VERM, color: '#fff', fontWeight: 900, fontSize: 40, textAlign: 'center', padding: '18px 0'}}>Cartinha do Noel</div>
        <div style={{padding: '18px 24px 8px', fontWeight: 900, fontSize: 28}}>1. Escolha o presente</div>
        <div style={{display: 'flex', gap: 14, padding: '0 24px'}}>{['Patins', 'Urso', 'Bola'].map((n, i) => { const on = i === 0 && t > esc1 + 0.35; return <div key={n} style={{flex: 1, height: 176, borderRadius: 22, background: on ? '#E4EDFF' : '#F2F4F8', border: `5px solid ${on ? B : 'transparent'}`, textAlign: 'center', transform: `scale(${P(t, L(6) + 0.35 + i * 0.1, L(6) + 0.7 + i * 0.1, E.back) * (on ? 1.04 : 1)})`}}><div style={{fontSize: 78}}>{['🛼', '🧸', '⚽'][i]}</div><div style={{fontWeight: 800, fontSize: 26}}>{n}</div></div>; })}</div>
        <div style={{padding: '24px 24px 8px', fontWeight: 900, fontSize: 28}}>2. Endereço</div>
        <div style={{margin: '0 24px', height: 84, borderRadius: 20, border: `4px solid ${t > end1 - 0.2 ? B : '#D7DCE6'}`, fontWeight: 700, fontSize: 32, padding: '20px 22px', boxSizing: 'border-box'}}>{'Rua das Renas, 25'.slice(0, Math.floor(17 * P(t, end1 - 0.15, end1 + 0.55, (x) => x)))}{t > end1 - 0.2 && t < env && Math.floor(t * 5) % 2 ? '|' : ''}</div>
        <div style={{margin: '34px 24px 0', height: 110, borderRadius: 30, background: t > env + 0.15 ? VERD : B, color: '#fff', fontWeight: 900, fontSize: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.07 * Math.sin(Math.PI * P(t, env - 0.05, env + 0.2, (x) => x))})`}}>{t > env + 0.15 ? '✓ Pedido enviado' : 'Enviar pro Noel'}</div>
        <div style={{textAlign: 'center', marginTop: 22, fontWeight: 800, fontSize: 20, color: '#9AA3B5', letterSpacing: '.12em'}}>EXEMPLO ILUSTRATIVO</div></Phone>
      {(() => { const pts: [number, number, number][] = [[L(6), 760, 1240], [esc1 + 0.3, 400, 560], [end1 - 0.25, 560, 830], [env, 560, 990]]; let i = 0; while (i < 3 && t > pts[i + 1][0]) i++; const a = pts[i], b = pts[Math.min(3, i + 1)]; const k = i === 3 ? 1 : P(t, Math.max(a[0], b[0] - 0.5), b[0], E.io); return <Abs style={{left: lerp(a[1], b[1], k), top: lerp(a[2], b[2], k), width: 76, height: 76, borderRadius: 40, background: 'rgba(20,30,60,.35)', border: '5px solid #fff', zIndex: 40}} />; })()}
      {t > env + 0.15 && Array.from({length: 26}).map((_, i) => { const d = t - env - 0.15, a = i * 2.4; return <Abs key={i} style={{left: 540 + Math.cos(a) * d * (300 + rnd(i) * 500), top: 1000 + Math.sin(a) * d * 700 - 300 * d + 900 * d * d, width: 22, height: 34, borderRadius: 5, background: [VERM, OURO, '#fff', '#7FB0FF'][i % 4], transform: `rotate(${d * 500 + i * 30}deg)`, opacity: clamp(1.6 - d * 1.3), zIndex: 50}} />; })}
    </Scene>
    {/* 7 tudo organizado */}
    <Scene t={t} a={L(7) - 0.12} b={L(8) - 0.12} zoom={[1.0, 1.07]}>
      <Oficina t={t} prateleira={false} /><Luzes t={t} />
      <Abs style={{left: 400, top: 380, width: 560, background: '#fff', borderRadius: 30, zIndex: 15, padding: 26, boxSizing: 'border-box', boxShadow: '0 30px 60px rgba(0,0,0,.45)'}}><div style={{fontWeight: 900, fontSize: 40, color: '#122'}}>Pedidos do Natal</div><div style={{fontWeight: 800, fontSize: 19, color: '#9AA3B5', letterSpacing: '.12em', marginBottom: 12}}>EXEMPLO</div>
        {[['🛼', 'Bia', 'Patins'], ['🧸', 'Caio', 'Urso'], ['⚽', 'Nina', 'Bola'], ['🎨', 'Rafa', 'Tintas'], ['🪁', 'Duda', 'Pipa']].map(([e, n, p], i) => { const k = P(t, L(7) + 0.15 + i * 0.22, L(7) + 0.5 + i * 0.22, E.back), c = P(t, W(7, 'nenhum') - 0.1 + i * 0.12, W(7, 'nenhum') + 0.2 + i * 0.12, E.back); return <div key={n} style={{display: 'flex', alignItems: 'center', gap: 18, height: 104, borderTop: '3px solid #EEF1F6', opacity: clamp(k), transform: `translateX(${(1 - k) * 240}px)`}}><span style={{fontSize: 56}}>{e}</span><span style={{flex: 1, fontWeight: 900, fontSize: 38}}>{n}<span style={{fontWeight: 600, color: '#6B7690'}}> · {p}</span></span><span style={{width: 58, height: 58, borderRadius: 30, background: VERD, color: '#fff', fontWeight: 900, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${c})`}}>✓</span></div>; })}</Abs>
      <Noel t={t} x={70} y={660} s={0.8} expr="happy" armR={95} look={1} z={18} />
    </Scene>
    {/* 8 ho ho ho */}
    <Scene t={t} a={L(8) - 0.12} b={ctaA} zoom={[1.0, 1.05]}>
      <Noite t={t} lua={[560, 520, 2.3]} /><Treno t={t} x={lerp(-900, 190, P(t, L(8) - 0.35, LE(8) - 0.5, (x) => 1 - (1 - x) ** 1.7))} y={470 - 60 * Math.sin((t - L(8)) * 1.1)} s={0.82} carga={<><circle cx={70} cy={70} r={92} fill="#8A5A36" /><path d="M40 -10 Q70 10 100 -10 L92 24 H48 Z" fill="#6E4426" /><NoelBusto t={t} x={130} y={-170} s={0.6} /></>} />
      <Bubble t={t} at={W(8, 'agora')} x={330} y={230} w={420} txt="Agora sim!" size={66} tail="none" /><Neve t={t} />
    </Scene>
    <CtaLogo t={t} a={ctaA} pressAt={W(9, 'studios') + 0.4} callAt={W(9, 'comenta')} handle="@gl12studios.tec" ac={B} bg="radial-gradient(circle at 50% 26%,#16337F,#07102B 62%)" logo="marca/gl12-studios-logo.png" title="GL12 STUDIOS" sub="Sites · Sistemas · Vídeos" callA="Comenta" callB="SITE" />
    {t > ctaA && <><FelizTopo t={t} at={W(9, 'feliz')} /><GorroLogo t={t} at={ctaA + 0.35} x={450} y={206} s={0.66} /><Neve t={t} n={44} z={710} op={0.7 * P(t, ctaA, ctaA + 0.4)} /></>}
    <Caption t={t} tl={tl} accent="#FFD25E" keys={['cidade', 'cartinha', 'papai', 'noel', 'mensagem', 'uma', 'luva', 'duende', 'gl12', 'studios', 'site', 'escolhe', 'endereço', 'envia', 'organizado', 'nenhum', 'agora', 'sim']} hide={[9]} until={ctaA} /><Tags t={t} total={tl.total} />
  </AbsoluteFill>;
};
