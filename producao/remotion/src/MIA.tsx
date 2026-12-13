import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import tlj from './mia.json';
import {Abs, Bokeh, Caption, clamp, Cta, E, Img, lerp, P, Scene, staticFile, Tags, TL, SANS} from './Story';
import {rnd} from './lib';

const tl = tlj as TL;
export const MIA_LEN = Math.round(tl.total * 60);
const B = '#2F6BFF', B2 = '#7FA6FF', NAVY = '#070B1E';
const L = (i: number) => tl.lines[i].start;
const LE = (i: number) => tl.lines[i].start + tl.lines[i].dur;
const W = (i: number, k: string) => { const w = tl.lines[i].words.find((x) => x.w.toLowerCase().includes(k)); return tl.lines[i].start + (w ? w.s : 0); };

const Space: React.FC<{t: number}> = ({t}) => <>
  <AbsoluteFill style={{background: `radial-gradient(70% 45% at 50% 35%, #12245E 0%, ${NAVY} 70%)`}} />
  <div style={{position: 'absolute', left: -540, right: -540, top: 1000, height: 1400, transform: 'perspective(700px) rotateX(62deg)', transformOrigin: '50% 0%', backgroundImage: `linear-gradient(${B}55 2px, transparent 2px), linear-gradient(90deg, ${B}55 2px, transparent 2px)`, backgroundSize: '90px 90px', backgroundPosition: `0 ${(t * 60) % 90}px`, maskImage: 'linear-gradient(180deg, rgba(0,0,0,.9), transparent 80%)', WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,.9), transparent 80%)'}} />
  <Bokeh t={t} n={14} color="127,166,255" />
</>;
const Glass: React.FC<{x: number; y: number; w: number; h?: number; z?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, z = 10, style, children}) => <Abs style={{left: x, top: y, width: w, height: h, zIndex: z, borderRadius: 30, background: 'linear-gradient(160deg, rgba(255,255,255,.14), rgba(255,255,255,.04))', border: '1.5px solid rgba(169,196,255,.35)', backdropFilter: 'blur(14px)', boxShadow: '0 30px 70px rgba(0,0,20,.55), inset 0 1px 0 rgba(255,255,255,.2)', fontFamily: SANS, color: '#fff', ...style}}>{children}</Abs>;
const Title: React.FC<{t: number; at: number; top: number; size: number; color?: string; children: React.ReactNode; w?: number}> = ({t, at, top, size, color = '#fff', children, w = 900}) => { const k = P(t, at, at + 0.35, E.back); const g = t - at < 0.18 && t > at ? Math.sin(t * 200) * 8 : 0; return <Abs style={{left: 0, right: 0, top, textAlign: 'center', zIndex: 30, fontFamily: SANS, fontWeight: w, fontSize: size, color, letterSpacing: '-0.04em', lineHeight: 1, opacity: Math.min(1, k * 1.5), transform: `translate(${g}px, ${(1 - Math.min(1, k)) * 40}px)`, textShadow: `${g * 0.6}px 0 0 rgba(255,40,80,.7), ${-g * 0.6}px 0 0 rgba(40,200,255,.7), 0 10px 40px rgba(0,0,30,.6)`}}>{children}</Abs>; };
const Cursor: React.FC<{t: number; from: [number, number]; to: [number, number]; a: number; click: number}> = ({t, from, to, a, click}) => { if (t < a) return null; const k = P(t, a, click - 0.05, E.io); const c = t > click && t < click + 0.18;
  return <Abs style={{left: lerp(from[0], to[0], k), top: lerp(from[1], to[1], k), zIndex: 60, transform: `scale(${c ? 0.85 : 1})`}}><svg width={56} height={70} viewBox="0 0 24 30"><path d="M2 2 L2 24 L8 18 L12 28 L16 26 L12 17 L20 17 Z" fill="#fff" stroke="#0B1640" strokeWidth={1.6} strokeLinejoin="round" /></svg>{t > click && t < click + 0.5 && <div style={{position: 'absolute', left: -30 - (t - click) * 80, top: -30 - (t - click) * 80, width: 60 + (t - click) * 160, height: 60 + (t - click) * 160, borderRadius: '50%', border: `4px solid ${B2}`, opacity: 1 - (t - click) / 0.5}} />}</Abs>; };
const TASKS = ['Responder “qual o preço?” de novo', 'Legendar o vídeo', 'Pensar no post de amanhã', 'Responder “tem entrega?”', 'Escrever a legenda', 'Organizar a semana'];

export const MIA: React.FC = () => {
  const t = useCurrentFrame() / 60;
  const ctaA = LE(5) + 0.2;
  return <AbsoluteFill style={{background: NAVY, fontFamily: SANS}}>
    {/* 0 gancho: pilha de tarefas */}
    <Scene t={t} a={0} b={L(1) + 0.6} base={1} zoom={[1.0, 1.06]}>
      <Space t={t} />
      {TASKS.map((s, i) => { const at = 0.15 + i * 0.22; const k = P(t, at, at + 0.4, E.inq); const bounce = t > at + 0.4 ? Math.exp(-(t - at - 0.4) * 8) * Math.sin((t - at - 0.4) * 30) * 10 : 0; const y = lerp(-300, 1120 - i * 118, k) - bounce; const rot = (rnd(i) - 0.5) * 10;
        const gl = clamp((t - L(1)) / 0.5); return <Glass key={i} x={150 + (rnd(i + 4) - 0.5) * 80 + gl * (i % 2 ? 900 : -900)} y={y} w={780} h={100} z={10 + i} style={{transform: `rotate(${rot}deg)`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', boxSizing: 'border-box', opacity: 1 - gl}}>
          <div style={{width: 40, height: 40, borderRadius: 10, border: '3px solid #FF6B6B'}} /><span style={{fontSize: 32, fontWeight: 700}}>{s}</span></Glass>; })}
      <Abs style={{left: 820, top: 430, width: 170, height: 170, borderRadius: '50%', border: `8px solid ${B2}`, zIndex: 20}}><div style={{position: 'absolute', left: 77, top: 20, width: 8, height: 62, background: '#fff', borderRadius: 4, transformOrigin: '50% 100%', transform: `rotate(${t * 720}deg)`}} /><div style={{position: 'absolute', left: 77, top: 40, width: 8, height: 42, background: '#FF6B6B', borderRadius: 4, transformOrigin: '50% 100%', transform: `rotate(${t * 60}deg)`}} /></Abs>
      <Title t={t} at={W(0, 'mão')} top={210} size={170} color="#fff">NA MÃO?</Title>
    </Scene>
    {/* 1 virada */}
    <Scene t={t} a={L(1) + 0.6} b={L(2) - 0.1} base={1} zoom={[1.0, 1.05]}>
      <Space t={t} />
      {TASKS.map((s, i) => { const k = P(t, L(1) + 0.8 + i * 0.1, L(1) + 1.3 + i * 0.1, E.back); const col = i % 2, row = Math.floor(i / 2); const done = t > W(1, 'repetitivo') + i * 0.08;
        return <Glass key={i} x={90 + col * 460} y={560 + row * 170} w={430} h={140} z={10} style={{transform: `scale(${k})`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', boxSizing: 'border-box'}}>
          <div style={{flex: 'none', width: 44, height: 44, borderRadius: 12, background: done ? B : 'transparent', border: `3px solid ${done ? B : B2}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{done && <svg width={26} height={26} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" stroke="#fff" strokeWidth={3.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}</div><span style={{fontSize: 24, fontWeight: 700, lineHeight: 1.15}}>{s}</span></Glass>; })}
      <Title t={t} at={L(1) + 0.7} top={230} size={92}>A IA não substitui você.</Title>
      <Title t={t} at={W(1, 'tira')} top={360} size={64} color={B2} w={800}>Ela tira o repetitivo.</Title>
    </Scene>
    {/* 2 uso 1: respostas prontas */}
    <Scene t={t} a={L(2) - 0.1} b={L(3) - 0.1} base={1} zoom={[1.0, 1.05]}>
      <Space t={t} />
      <Title t={t} at={L(2)} top={190} size={74} color={B2} w={900}>1 · Respostas prontas</Title>
      <Glass x={90} y={330} w={900} h={720} style={{overflow: 'hidden', padding: 34, boxSizing: 'border-box', transform: 'scale(1.0)'}}>
        {['Qual o preço?', 'Qual o preço? 🙏', 'Oi! qual o preço?'].map((m, i) => { const k = P(t, L(2) + 0.2 + i * 0.3, L(2) + 0.5 + i * 0.3, E.back); return <div key={i} style={{width: 'fit-content', background: '#fff', color: '#111', borderRadius: '22px 22px 22px 6px', padding: '16px 26px', fontSize: 36, fontWeight: 600, margin: '0 0 16px', transform: `scale(${k})`, transformOrigin: '0% 100%'}}>{m}</div>; })}
        {(() => { const k = P(t, W(2, 'respostas'), W(2, 'respostas') + 0.4, E.back); const txt = 'Oi! O valor e as opções estão no link da bio 😉 Quer que eu te mande?'; const n = Math.floor(txt.length * clamp((t - W(2, 'respostas') - 0.3) / 1.6));
          return <div style={{marginTop: 30, borderRadius: 24, border: `2px dashed ${B2}`, padding: 24, transform: `scale(${k})`, background: 'rgba(47,107,255,.12)'}}>
            <div style={{fontSize: 20, fontWeight: 800, color: B2, letterSpacing: '.12em', marginBottom: 12}}>RESPOSTA SUGERIDA · IA</div>
            <div style={{fontSize: 36, fontWeight: 600, minHeight: 140}}>{txt.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2}}>|</span></div>
            <div style={{display: 'flex', gap: 16, marginTop: 18}}><div style={{flex: 1, height: 74, borderRadius: 18, border: `2px solid ${B2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 700}}>Editar</div>
              <div style={{flex: 1.4, height: 74, borderRadius: 18, background: t > W(2, 'envia') ? '#1DB954' : B, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800}}>{t > W(2, 'envia') ? 'Enviado ✓' : 'Revisar e enviar'}</div></div>
          </div>; })()}
      </Glass>
      <Cursor t={t} from={[900, 1300]} to={[700, 1010]} a={W(2, 'revisa') - 0.6} click={W(2, 'envia')} />
    </Scene>
    {/* 3 uso 2: legenda automática */}
    <Scene t={t} a={L(3) - 0.1} b={L(4) - 0.1} base={1} zoom={[1.0, 1.05]}>
      <Space t={t} />
      <Title t={t} at={L(3)} top={190} size={74} color={B2}>2 · Legenda automática</Title>
      <Glass x={100} y={320} w={880} h={860} style={{padding: 24, boxSizing: 'border-box'}}>
        <div style={{position: 'relative', height: 520, borderRadius: 18, background: 'linear-gradient(160deg,#1B2B6B,#0D1638)', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 330, top: 120, width: 170, height: 170, borderRadius: '50%', background: '#2C3E7A'}} /><div style={{position: 'absolute', left: 250, top: 300, width: 330, height: 260, borderRadius: '160px 160px 0 0', background: '#2C3E7A'}} />
          {(() => { const words = ['Esse', 'é', 'o', 'segredo', 'do', 'vídeo']; const n = Math.floor(clamp((t - W(3, 'legenda')) / 1.4) * words.length); return <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', fontSize: 52, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.03em'}}>{words.slice(0, n).map((w, i) => <span key={i} style={{margin: '0 8px', color: i === n - 1 ? '#FFD25E' : '#fff', textShadow: '0 4px 0 rgba(0,0,0,.5)'}}>{w}</span>)}</div>; })()}
        </div>
        <div style={{marginTop: 24, height: 90, borderRadius: 14, background: 'rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', gap: 4, padding: '0 14px', overflow: 'hidden'}}>{Array.from({length: 90}).map((_, i) => <div key={i} style={{width: 5, height: 10 + Math.abs(Math.sin(i * 0.7 + t * 3)) * 60 * (0.4 + rnd(i) * 0.6), background: B2, borderRadius: 3}} />)}</div>
        <div style={{marginTop: 16, height: 60, borderRadius: 14, background: 'rgba(0,0,0,.25)', position: 'relative', overflow: 'hidden'}}>{Array.from({length: 6}).map((_, i) => { const k = clamp((t - W(3, 'legenda') - i * 0.23) / 0.2); return <div key={i} style={{position: 'absolute', left: 14 + i * 138, top: 10, width: 126 * k, height: 40, borderRadius: 8, background: '#FFD25E'}} />; })}</div>
        <div style={{position: 'absolute', left: 24 + clamp((t - L(3)) / 2.6) * 830, top: 560, width: 4, height: 260, background: '#FF5A5A'}} />
      </Glass>
    </Scene>
    {/* 4 uso 3: calendário */}
    <Scene t={t} a={L(4) - 0.1} b={L(5) - 0.1} base={1} zoom={[1.0, 1.05]}>
      <Space t={t} />
      <Title t={t} at={L(4)} top={190} size={74} color={B2}>3 · Posts da semana</Title>
      <Glass x={80} y={320} w={920} h={860} style={{padding: 26, boxSizing: 'border-box'}}>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16}}>
          {[['SEG', 'Bastidor'], ['TER', 'Dica rápida'], ['QUA', 'Antes × depois'], ['QUI', 'Historinha'], ['SEX', 'Pergunta'], ['SÁB', 'Anúncio'], ['DOM', 'Tendência'], ['', '']].map(([d, s], i) => { if (!d) return <div key={i} />; const k = P(t, W(4, 'ideias') + i * 0.16, W(4, 'ideias') + 0.4 + i * 0.16, E.back);
            return <div key={i} style={{height: 170, borderRadius: 20, background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(169,196,255,.25)', padding: 18, boxSizing: 'border-box'}}><div style={{fontSize: 22, fontWeight: 800, color: B2, letterSpacing: '.1em'}}>{d}</div>
              <div style={{marginTop: 12, borderRadius: 14, background: B, padding: '14px 16px', fontSize: 26, fontWeight: 800, transform: `scale(${k})`, transformOrigin: '0% 50%'}}>{s}<div style={{marginTop: 8, height: 8, width: '70%', borderRadius: 4, background: 'rgba(255,255,255,.5)'}} /></div></div>; })}
        </div>
      </Glass>
      <Abs style={{left: 0, right: 0, top: 1195, textAlign: 'center', fontSize: 20, fontWeight: 800, letterSpacing: '.16em', color: '#A9B8E6', zIndex: 30}}>EXEMPLO DE CALENDÁRIO</Abs>
    </Scene>
    {/* 5 você decide */}
    <Scene t={t} a={L(5) - 0.1} b={ctaA} base={1} zoom={[1.0, 1.06]}>
      <Space t={t} />
      <Title t={t} at={L(5)} top={330} size={150}>VOCÊ</Title>
      <Title t={t} at={L(5) + 0.15} top={480} size={150} color={B}>DECIDE.</Title>
      {(() => { const k = P(t, L(5) + 0.4, L(5) + 0.8, E.back); const ok = t > W(5, 'faz'); return <Glass x={240} y={760} w={600} h={150} style={{transform: `scale(${k})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 48, fontWeight: 900, background: ok ? 'linear-gradient(160deg,#1DB954,#138A3E)' : undefined}}>{ok ? '✓ Aprovado' : 'Aprovar'}</Glass>; })()}
      <Cursor t={t} from={[900, 1300]} to={[560, 850]} a={L(5) + 0.6} click={W(5, 'faz')} />
      <Title t={t} at={W(5, 'faz') + 0.2} top={980} size={48} color={B2} w={700}>a IA faz o repetitivo</Title>
    </Scene>
    <Cta t={t} a={ctaA} pressAt={W(6, 'studios') + 0.3} callAt={W(6, 'comenta')} handle="@gl12studios.tec" accent={B} bg="#07090D"
      logo={<div style={{width: 300, height: 300, borderRadius: 70, background: B, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 90px ${B}88`}}><Img src={staticFile('story/g_white.png')} style={{width: 170}} /></div>}
      title="GL12 STUDIOS" sub="Sites · Edição · Redes sociais" callA="Comenta" callB="IA" />
    <Caption t={t} tl={tl} accent={B2} keys={['mão', 'inteligência', 'artificial', 'repetitivo', 'respostas', 'revisa', 'legenda', 'ideias', 'roteiro', 'decide']} hide={[6]} until={ctaA} top={1420} />
    <Tags t={t} total={tl.total} label="Conteúdo gerado por IA" />
  </AbsoluteFill>;
};
