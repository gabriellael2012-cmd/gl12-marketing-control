import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Abs, E, lerp, prog, rnd} from './lib';

export const CONS1_LEN = 27 * 60;
const RED = '#E8322F', RED2 = '#B81D1D', BK = '#0A0A0A', WH = '#FFFFFF', GREY = '#8a8d94';
const SANS = '"Inter","Inter Display",Helvetica,Arial,sans-serif';
const P = (t: number, a: number, b: number, e = E.out) => prog(t, a, b, e);
// texto: mascara subindo, limpo
const M: React.FC<{t: number; a: number; b: number; text: string; top: number; size: number; color?: string; w?: number; ls?: string}> = ({t, a, b, text, top, size, color = WH, w = 800, ls = '-0.04em'}) => {
  if (t < a || t >= b) return null; const k = P(t, a, a + 0.28), o = P(t, b - 0.18, b, E.inq);
  return <Abs style={{left: 0, top, width: 1080, height: size * 1.25, overflow: 'hidden', zIndex: 30}}><div style={{textAlign: 'center', fontFamily: SANS, fontWeight: w, fontSize: size, lineHeight: 1.2, letterSpacing: ls, color, transform: `translateY(${lerp(size * 1.25, 0, k) - o * size * 1.25}px)`}}>{text}</div></Abs>;
};
// letra por letra (maquina de escrever seca)
const Type: React.FC<{t: number; a: number; b: number; text: string; top: number; size: number; color?: string; cps?: number}> = ({t, a, b, text, top, size, color = WH, cps = 26}) => {
  if (t < a || t >= b) return null; const n = Math.min(text.length, Math.floor((t - a) * cps)), o = P(t, b - 0.18, b, E.inq);
  return <Abs style={{left: 60, top, width: 960, textAlign: 'center', zIndex: 30, fontFamily: SANS, fontWeight: 600, fontSize: size, color, opacity: 1 - o, letterSpacing: '-0.02em'}}>{text.slice(0, n)}<span style={{opacity: n < text.length || Math.floor(t * 3) % 2 ? 1 : 0, color: RED}}>|</span></Abs>;
};
const Scene: React.FC<{t: number; a: number; b: number; bg: string; children: React.ReactNode}> = ({t, a, b, bg, children}) => {
  if (t < a || t >= b + 0.3) return null;
  const ki = P(t, a, a + 0.3, E.io), ko = P(t, b, b + 0.3, E.io);
  return <AbsoluteFill style={{background: bg, transform: `translateY(${lerp(140, 0, ki) - ko * 120}px) scale(${lerp(1.04, 1, ki) * lerp(1, 0.96, ko)})`, opacity: Math.min(ki * 1.6, 1) * (1 - ko), zIndex: Math.round(a * 10)}}>{children}</AbsoluteFill>;
};
export const VCons1: React.FC = () => {
  const t = useCurrentFrame() / 60;
  const drift = 1 + 0.015 * Math.sin(t * 0.6);
  return (
    <AbsoluteFill style={{background: BK, overflow: 'hidden', fontFamily: SANS}}>
      {/* 1 — relogio + orcamento */}
      <Scene t={t} a={0} b={3.45} bg={BK}>
        <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0}}>
          <circle cx="540" cy="1050" r={lerp(0, 230, P(t, 0.1, 0.6))} fill="none" stroke="#2a2a2a" strokeWidth="10" />
          {Array.from({length: 12}).map((_, i) => <line key={i} x1={540 + Math.cos(i * Math.PI / 6) * 200} y1={1050 + Math.sin(i * Math.PI / 6) * 200} x2={540 + Math.cos(i * Math.PI / 6) * 218} y2={1050 + Math.sin(i * Math.PI / 6) * 218} stroke="#444" strokeWidth="6" opacity={P(t, 0.3, 0.7)} />)}
          <line x1="540" y1="1050" x2={540 + Math.cos(-Math.PI / 2 + Math.floor(t * 2) * Math.PI / 30) * 180} y2={1050 + Math.sin(-Math.PI / 2 + Math.floor(t * 2) * Math.PI / 30) * 180} stroke={RED} strokeWidth="8" strokeLinecap="round" />
          <line x1="540" y1="1050" x2={540 + Math.cos(-Math.PI / 2 + t * 0.9) * 120} y2={1050 + Math.sin(-Math.PI / 2 + t * 0.9) * 120} stroke={WH} strokeWidth="12" strokeLinecap="round" />
          <circle cx="540" cy="1050" r="14" fill={RED} />
        </svg>
        <Type t={t} a={0.35} b={9} text="Seu cliente pediu orçamento" top={330} size={64} />
        <M t={t} a={1.85} b={9} text="há 3 dias." top={430} size={190} color={RED} />
      </Scene>
      {/* 2 — conversas sem resposta + carimbo */}
      <Scene t={t} a={3.45} b={5.5} bg="#111214">
        {['Cliente A', 'Cliente B', 'Cliente C', 'Cliente D', 'Cliente E'].map((c, i) => { const k = P(t, 3.5 + i * 0.07, 3.85 + i * 0.07);
          return <Abs key={c} style={{left: 110, top: 420 + i * 200, width: 860, height: 170, borderRadius: 26, background: '#1c1d21', border: '1px solid #2b2c31', display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', boxSizing: 'border-box', opacity: k, transform: `translateX(${lerp(-60, 0, k)}px)`}}>
            <div style={{width: 92, height: 92, borderRadius: 46, background: '#2e3036'}} />
            <div style={{flex: 1}}><div style={{color: WH, fontWeight: 700, fontSize: 40}}>{c}</div><div style={{color: GREY, fontSize: 30, marginTop: 6}}>{['Oi, tem orçamento?', 'Qual o valor?', 'Vocês atendem hoje?', 'Ainda está disponível?', 'Me responde por favor'][i]}</div></div>
            <div style={{color: GREY, fontSize: 26}}>{['3 d', '3 d', '2 d', '2 d', '1 d'][i]}</div>
            <div style={{width: 50, height: 50, borderRadius: 25, background: RED, color: WH, fontWeight: 800, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{[3, 2, 4, 1, 5][i]}</div>
          </Abs>; })}
        {t >= 3.62 && (() => { const k = P(t, 3.62, 3.78, (x) => x); return <Abs style={{left: 140, top: 820, width: 800, height: 230, zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `14px solid ${RED}`, borderRadius: 24, color: RED, fontWeight: 900, fontSize: 150, letterSpacing: '0.04em', transform: `rotate(-9deg) scale(${lerp(2.2, 1, k)})`, opacity: k, background: 'rgba(10,10,10,.55)'}}>ESQUECIDO</Abs>; })()}
      </Scene>
      {/* 3 — vermelho: memoria perde venda */}
      <Scene t={t} a={5.5} b={8.6} bg={RED}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 50% at 50% 45%, ${RED} 0%, ${RED2} 100%)`, transform: `scale(${drift})`}} />
        <M t={t} a={5.56} b={8.6} text="Empresa que vive de" top={560} size={70} w={600} />
        <M t={t} a={6.5} b={8.6} text="memória" top={660} size={220} />
        <M t={t} a={6.76} b={8.6} text="perde venda." top={930} size={150} color={BK} />
        {t >= 7.2 && <Abs style={{left: 230, top: 1110, width: lerp(0, 620, P(t, 7.2, 7.55)), height: 10, background: BK, zIndex: 31}} />}
      </Scene>
      {/* 4 — branco: cada cliente no seu lugar */}
      <Scene t={t} a={8.6} b={11.85} bg={WH}>
        <M t={t} a={8.7} b={11.85} text="Com um CRM," top={560} size={90} color={GREY} w={600} />
        <M t={t} a={9.3} b={11.85} text="cada cliente" top={690} size={170} color={BK} />
        <M t={t} a={9.75} b={11.85} text="no seu lugar." top={890} size={170} color={RED} />
        {Array.from({length: 6}).map((_, i) => { const k = P(t, 10.1 + i * 0.06, 10.45 + i * 0.06, E.back); return <Abs key={i} style={{left: 140 + (i % 3) * 280, top: 1170 + Math.floor(i / 3) * 150, width: 240, height: 110, borderRadius: 18, background: i === 4 ? RED : '#f1f1f2', border: '2px solid #e2e2e4', transform: `scale(${k})`, zIndex: 25}}><div style={{margin: '24px 22px 0', height: 14, width: 150, borderRadius: 7, background: i === 4 ? '#ffffffaa' : '#d6d6da'}} /><div style={{margin: '14px 22px', height: 12, width: 100, borderRadius: 6, background: i === 4 ? '#ffffff77' : '#e4e4e7'}} /></Abs>; })}
      </Scene>
      {/* 5 — kanban */}
      <Scene t={t} a={11.85} b={14.55} bg={BK}>
        {[['Novo', 11.93], ['Em conversa', 12.39], ['Proposta', 12.99], ['Fechado', 13.53]].map(([n, at], i) => { const k = P(t, Number(at), Number(at) + 0.3, E.back);
          return <Abs key={String(n)} style={{left: 40 + i * 255, top: 470, width: 235, height: 1000, borderRadius: 24, background: '#151619', border: `2px solid ${i === 3 && t > 13.53 ? RED : '#26272c'}`, transform: `translateY(${lerp(60, 0, Math.min(1, k))}px)`, opacity: Math.min(1, k)}}>
            <div style={{margin: 18, padding: '12px 0', borderRadius: 14, background: i === 3 ? RED : '#222328', color: WH, textAlign: 'center', fontWeight: 800, fontSize: 30}}>{n}</div>
          </Abs>; })}
        {/* card viajando pelas colunas */}
        {(() => { const stops = [11.93, 12.39, 12.99, 13.53]; let col = 0; for (let i = 0; i < 4; i++) if (t >= stops[i] + 0.15) col = i; const prev = Math.max(0, col - 1), k = col === 0 ? 1 : P(t, stops[col] + 0.15, stops[col] + 0.45, E.io); const x = lerp(40 + prev * 255, 40 + col * 255, k) + 18;
          return <Abs style={{left: x, top: 590, width: 199, height: 170, borderRadius: 18, background: col === 3 ? RED : '#2a2b31', zIndex: 40, boxShadow: '0 20px 40px rgba(0,0,0,.5)', padding: 18, boxSizing: 'border-box', opacity: P(t, 11.95, 12.15), transform: `rotate(${k < 1 && col > 0 ? Math.sin(k * Math.PI) * 4 : 0}deg)`}}><div style={{color: WH, fontWeight: 800, fontSize: 28}}>Cliente B</div><div style={{height: 10, width: 120, borderRadius: 5, background: '#ffffff55', marginTop: 16}} /><div style={{height: 10, width: 80, borderRadius: 5, background: '#ffffff33', marginTop: 10}} /></Abs>; })()}
        {[0, 1, 2].map((i) => <Abs key={i} style={{left: 58 + (i % 4) * 255, top: 790 + i * 190, width: 199, height: 150, borderRadius: 18, background: '#1f2025', opacity: P(t, 12.1 + i * 0.1, 12.4 + i * 0.1)}} />)}
        <Abs style={{left: 0, top: 1520, width: 1080, textAlign: 'center', color: '#55575e', fontSize: 28, letterSpacing: '0.2em'}}>EXEMPLO</Abs>
      </Scene>
      {/* 6 — lembrete */}
      <Scene t={t} a={14.55} b={17.6} bg="#111214">
        <M t={t} a={14.65} b={17.6} text="O sistema te lembra" top={420} size={88} w={700} />
        <M t={t} a={15.1} b={17.6} text="quem responder hoje." top={530} size={88} color={RED} w={800} />
        {(() => { const k = P(t, 15.6, 16.0, E.back); return <Abs style={{left: 120, top: lerp(700, 830, Math.min(1, k)), width: 840, height: 230, borderRadius: 34, zIndex: 35, background: 'linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,.05))', border: '1.5px solid rgba(255,255,255,.25)', backdropFilter: 'blur(14px)', display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px', boxSizing: 'border-box', opacity: Math.min(1, k), boxShadow: '0 30px 60px rgba(0,0,0,.5)'}}>
          <div style={{width: 110, height: 110, borderRadius: 26, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${t > 16 && t < 16.6 ? Math.sin(t * 40) * 10 : 0}deg)`}}><svg width="60" height="60" viewBox="0 0 24 24"><path d="M12 2a6 6 0 0 0-6 6v4l-2 3h16l-2-3V8a6 6 0 0 0-6-6zm0 20a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3z" fill="#fff" /></svg></div>
          <div><div style={{color: GREY, fontSize: 28, fontWeight: 600}}>LEMBRETE · HOJE 09:00</div><div style={{color: WH, fontSize: 42, fontWeight: 800, marginTop: 6}}>Responder Cliente B</div></div>
        </Abs>; })()}
      </Scene>
      {/* 7 — CRM, planilhas, consultoria */}
      <Scene t={t} a={17.6} b={20.25} bg={RED}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 50% at 50% 50%, ${RED} 0%, ${RED2} 100%)`}} />
        <M t={t} a={17.65} b={20.25} text="CRM." top={560} size={190} />
        <M t={t} a={18.1} b={20.25} text="Planilhas." top={770} size={150} color={BK} />
        <M t={t} a={18.86} b={20.25} text="Consultoria." top={950} size={150} />
      </Scene>
      {/* 8 — CTA magico */}
      <Scene t={t} a={20.25} b={30} bg={BK}>
        {(() => { const k = P(t, 20.35, 20.8, E.back); return <Abs style={{left: 390, top: 330, width: 300, height: 300, borderRadius: 60, overflow: 'hidden', transform: `scale(${Math.min(1.05, k)})`, boxShadow: `0 0 80px ${RED}66`}}><Img src={staticFile('cons/logo.png')} style={{width: 300, height: 300}} /></Abs>; })()}
        <M t={t} a={20.6} b={40} text="GL12 CONSULTING" top={680} size={78} ls="0.02em" />
        <M t={t} a={20.85} b={40} text="CRM · Planilhas · Consultoria" top={790} size={38} color={GREY} w={600} ls="0.02em" />
        {t >= 21.2 && (() => { const txt = '@gl12.consulting', n = Math.min(txt.length, Math.floor((t - 21.5) * 14)); const pressed = t >= 23.25 && t < 23.4, done = t >= 23.4, k = P(t, 21.2, 21.55, E.back);
          return <Abs style={{left: 100, top: 930, width: 880, height: 110, borderRadius: 55, background: '#16171a', border: '2px solid #2b2c31', display: 'flex', alignItems: 'center', padding: '0 14px 0 36px', boxSizing: 'border-box', transform: `scale(${Math.min(1, k)})`, zIndex: 40}}>
            <span style={{fontSize: 42, color: '#d8d9dc', flex: 1, fontWeight: 600}}>🔍 {txt.slice(0, Math.max(0, n))}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: RED}}>|</span></span>
            <span style={{fontWeight: 800, fontSize: 38, color: WH, background: done ? '#2b2c31' : RED, borderRadius: 40, padding: '18px 36px', transform: `scale(${pressed ? 0.9 : 1})`}}>{done ? 'Seguindo' : 'Seguir'}</span>
          </Abs>; })()}
        {t >= 23.25 && t < 23.6 && <Abs style={{left: 790 - (t - 23.25) * 300, top: 985 - (t - 23.25) * 300, width: (t - 23.25) * 600, height: (t - 23.25) * 600, borderRadius: '50%', border: `5px solid ${RED}`, opacity: 1 - (t - 23.25) / 0.35, zIndex: 41}} />}
        <M t={t} a={23.6} b={40} text="Comenta" top={1110} size={52} color={GREY} w={600} />
        <M t={t} a={23.8} b={40} text="CRM" top={1180} size={150} color={RED} />
      </Scene>
      <Abs style={{left: 40, top: 1830, color: '#ffffff55', fontSize: 22, zIndex: 900, fontFamily: SANS}}>Conteúdo gerado por IA</Abs>
      <AbsoluteFill style={{background: '#000', zIndex: 999, opacity: Math.max(1 - P(t, 0, 0.12), P(t, 26.75, 27))}} />
    </AbsoluteFill>
  );
};
