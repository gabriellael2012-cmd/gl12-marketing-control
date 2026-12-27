import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import data from './casot.json'; import d1 from './caso1.json'; import d2 from './caso2.json'; import d3 from './caso3.json'; import d4 from './caso4.json';
import {ajuda, Camada, Cena, E, Escritorio, FinalCaso, Gente, Halo, Lampada, Legenda, lerp, Mesa, P, Poeira, Reuniao, Sombra, TLC, treme, useFontes, Vinheta} from './CasoKit';
import {Corpo1} from './Caso1'; import {Corpo2} from './Caso2'; import {Corpo3} from './Caso3'; import {Corpo4} from './Caso4';
const tl = data as unknown as TLC; const {L, LE, W, boca, len} = ajuda(tl); export const CASOT_LEN = len;
/* o trailer usa as cenas reais de cada episódio, alinhando o sumiço com a palavra falada */
const a1 = ajuda(d1 as unknown as TLC).W(0, 'sumiu') - W(0, 'pedido'), a2 = ajuda(d2 as unknown as TLC).W(0, 'zero') - W(1, 'estoque') - 0.1, a3 = ajuda(d3 as unknown as TLC).W(0, 'sumiu') - W(2, 'sumiu') - 0.75, a4 = ajuda(d4 as unknown as TLC).W(0, 'vazia') - W(3, 'dinheiro') - 0.1;
const Corte: React.FC<{t: number; a: number; b: number; children: React.ReactNode}> = ({t, a, b, children}) => { if (t < a || t >= b) return null; const s = P(t, a, a + 0.16, E.out); return <AbsoluteFill style={{transform: `scale(${lerp(1.16, 1, s)})`, filter: s < 0.96 ? `blur(${(1 - s) * 16}px)` : undefined}}>{children}<AbsoluteFill style={{background: '#fff', zIndex: 500, opacity: 0.35 * (1 - P(t, a, a + 0.12))}} /></AbsoluteFill>; };
export const Casot: React.FC = () => { const t = useCurrentFrame() / 60; useFontes();
  const c1 = L(1) - 0.08, c2 = L(2) - 0.08, c3 = L(3) - 0.08, c4 = L(4) - 0.15, c5 = L(5) - 0.15, c6 = LE(5) + 0.18, cf = L(7) - 0.42;
  return <AbsoluteFill style={{background: '#08080A'}}>
    <Corte t={t} a={0} b={c1}><Corpo1 t={t + a1} /></Corte><Corte t={t} a={c1} b={c2}><Corpo2 t={t + a2} /></Corte><Corte t={t} a={c2} b={c3}><Corpo3 t={t + a3} /></Corte><Corte t={t} a={c3} b={c4}><Corpo4 t={t + a4} /></Corte>
    <Cena t={t} a={c4} b={c5} ent="corte" sai="corte" cam={[[c4, 480, 860, 1.5], [c5, 470, 830, 1.76]]} bate={[[c4 + 0.02, 20]]}><Escritorio t={t} /><Camada><Gente t={t} q="O" x={440} y={1330} s={1.42} ex="bravo" boca={boca('O', t)} vira={0.2} mD={[155, -455]} inc={2} /><Mesa x={520} y={1130} papeis={5} fone /></Camada></Cena>
    <Cena t={t} a={c5} b={c6} ent="corte" sai="corte" cam={[[c5, 540, 840, 1.5], [c6, 540, 800, 1.72]]} bate={[[c5 + 0.02, 14]]}><Reuniao t={t} luz={0} /><Camada d={0.9}><Sombra t={t} x={800} y={1540} s={2} o={0.9} b={8} /></Camada><Camada><Halo x={500} y={760} r={560} o={0.32} /><Gente t={t} q="L" x={500} y={1400} s={1.46} ex="serio" boca={boca('L', t)} /></Camada></Cena>
    <Vinheta t={t} a={c6} num="6 CASOS" tit={['1 culpado']} />
    <Cena t={t} a={c6 + 2.36} b={cf + 0.35} ent="corte" sai="corte" cam={[[c6 + 2.3, 540, 960, 1.1], [cf + 0.4, 540, 840, 1.5]]} bg="#0B0B0D"><Camada d={0.8}><rect x={-600} y={-600} width={2300} height={1900} fill="#22242B" /><rect x={-600} y={1290} width={2300} height={1300} fill="#131418" /><Halo x={540} y={800} r={620} o={0.75} c="#FFEBC0" /></Camada><Camada><Sombra t={t} x={540} y={1420} s={1.6} o={0.98} b={2.5} /></Camada><Camada d={0.95}><Lampada x={540} y={130} t={t} l={500} h={1200} o={0.3} /></Camada><Poeira t={t} /></Cena>
    <FinalCaso t={t} a={cf} press={L(7) + 0.45} call={W(7, 'comenta')} palavra="CASO" topo="EM BREVE" prox={['CASO 01', 'O pedido que sumiu']} />
    <Legenda t={t} tl={tl} keys={['pedido', 'estoque', 'cliente', 'dinheiro', 'dentro', 'ninguém', 'aberto', 'gl12']} until={cf + 0.05} hide={t < c6 + 2.42 ? [6] : []} /></AbsoluteFill>; };
