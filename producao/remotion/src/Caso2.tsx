import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import data from './caso2.json';
import {ajuda, AMB, Camada, Cel, Cena, Chapeu, Cx, E, Encerra, Escuro, Estoque, FinalCaso, Gente, Halo, Lampada, Lanterna, Legenda, lerp, P, Papel, Poeira, Relogio, Seta, Sombra, Tabela, TINTA, TLC, Tx, useFontes, Vinheta, VM} from './CasoKit';
import {Caderno} from './Caso1';
const tl = data as unknown as TLC; const {L, LE, W, boca, len} = ajuda(tl); export const CASO2_LEN = len;
const NUM = 'CASO 02', TIT = ['O estoque fantasma'];
export const Prancheta: React.FC<{n: string; r?: number; cor?: string; k?: number}> = ({n, cor = VM, k = 1}) => <g><rect x={-215} y={-290} width={430} height={590} rx={20} fill="#000" opacity={0.35} transform="translate(12 18)" /><rect x={-215} y={-290} width={430} height={590} rx={20} fill="#7A5236" /><rect x={-185} y={-240} width={370} height={510} fill="#F4EFE4" /><rect x={-80} y={-316} width={160} height={62} rx={12} fill="#8E939B" /><Tx x={-155} y={-170} s={44} f="Elite" w={400}>ESTOQUE</Tx><path d="M-155 -150 H155" stroke="#B8AE9B" strokeWidth={4} /><Tx x={-155} y={-90} s={38} f="Elite" w={400} c="#6A625A">caixa G</Tx><Tx x={0} y={160} s={250} f="Anton" w={400} c={cor} a="middle" o={k}>{n}</Tx></g>;
const Barricada: React.FC<{x?: number}> = ({x = 0}) => <g transform={`translate(${x} 0)`}><Cx x={300} y={1330} w={230} h={190} /><Cx x={540} y={1330} w={230} h={190} c="#C39A6C" /><Cx x={780} y={1330} w={230} h={190} c="#AF8152" /><Cx x={350} y={1140} w={220} h={170} c="#C39A6C" /><Cx x={730} y={1140} w={220} h={170} /></g>;
export const Corpo2: React.FC<{t: number}> = ({t}) => {
  const pr = W(0, 'prateleira') - 0.1, c1 = L(1) - 0.1, c2 = L(2) - 0.1, cv = LE(2) + 0.12, c3 = L(3), c4 = L(4) - 0.15, c5 = L(5) - 0.08, c6 = L(6) - 0.06, c7 = L(7) - 0.15, c8 = L(8) - 0.12, c9 = L(9) - 0.12, c10 = L(10) - 0.15, c11 = L(11) - 0.15, c12 = L(12) - 0.32, c13 = L(13) - 0.1, c14 = L(14) - 0.12;
  const sobe = P(t, c5, c5 + 0.18, E.back), joga = P(t, L(6) + 0.02, L(6) + 0.25, E.back), pass = (t - c10) / 1.15;
  return <AbsoluteFill style={{background: '#08080A'}}>
    {/* 1: a folha desce e revela a prateleira vazia */}
    <Cena t={t} a={0} b={c1} ent="corte" cam={[[0, 540, 800, 1.18], [pr, 540, 800, 1.28], [pr + 0.5, 415, 930, 1.6], [c1, 415, 940, 1.85]]} bate={[[W(0, 'zero'), 16]]}>
      <Estoque t={t} vazia lamp={false} /><Camada d={0.62}><g opacity={P(t, W(0, 'zero') - 0.02, W(0, 'zero') + 0.1)}><Tx x={415} y={905} s={210 * P(t, W(0, 'zero') - 0.02, W(0, 'zero') + 0.25, E.back) + 1} f="Anton" w={400} c={VM} a="middle">0</Tx></g></Camada>
      <Camada d={0.9}><Lampada x={540} y={270} t={t} l={440} h={1000} /></Camada>
      <Camada d={1.2}><g transform={`translate(540 ${lerp(830, 2400, P(t, pr - 0.05, pr + 0.4, E.inq))}) rotate(${-3 + P(t, pr, pr + 0.4) * 12}) scale(1.12)`}><Prancheta n="12" cor={TINTA} k={P(t, W(0, 'doze') - 0.05, W(0, 'doze') + 0.06)} /></g></Camada><Poeira t={t} />
    </Cena>
    {/* 2: vigia de madrugada */}
    <Cena t={t} a={c1} b={c2} cam={[[c1, 540, 960, 1.04], [c2, 540, 1010, 1.24]]}>
      <Estoque t={t} luz={0.55} /><Camada d={0.62}><Relogio x={850} y={430} r={66} h={0.2} /></Camada><Camada><Gente t={t} q="O" x={540} y={lerp(1560, 1330, P(t, W(1, 'osvaldo') - 0.1, W(1, 'osvaldo') + 0.3, E.back))} s={1.25} chapeu ex="duvida" vira={Math.sin((t - c1) * 3.4) * 0.8} sem /><Barricada /></Camada><Escuro o={0.22} />
    </Cena>
    {/* 3: sussurro entre as caixas */}
    <Cena t={t} a={c2} b={cv + 0.3} sai="corte" ent="corte" cam={[[c2, 540, 800, 1.5], [cv, 540, 790, 1.72]]}>
      <Estoque t={t} luz={0.5} /><Camada><Gente t={t} q="O" x={540} y={1400} s={1.45} chapeu ex="serio" boca={boca('O', t)} vira={t > W(2, 'esse') ? 0.6 : -0.15} cab={-3} sem /></Camada><Camada d={1.15}><Cx x={300} y={1330} w={330} h={300} /><Cx x={800} y={1330} w={330} h={270} c="#AF8152" /></Camada><Escuro o={0.18} />
    </Cena>
    <Vinheta t={t} a={cv} num={NUM} tit={TIT} />
    {/* 4: as horas passam */}
    <Cena t={t} a={cv + 2.36} b={c4} ent="corte" cam={[[c3 - 0.3, 540, 960, 1.08], [c4, 540, 990, 1.2]]}>
      <Estoque t={t} luz={0.55} lamp={false} /><Camada d={0.62}><Relogio x={540} y={560} r={150} h={2 + P(t, W(3, 'três') - 0.35, W(3, 'três') + 0.1, E.io)} /></Camada>
      <Camada><Gente t={t} q="O" x={540} y={1330} s={1.2} chapeu ex={t > W(3, 'nada') ? 'susto' : 'cansado'} cab={t > W(3, 'nada') ? 0 : lerp(4, 24, P(t, c3 + 0.6, W(3, 'nada') - 0.2)) + Math.sin(t * 2) * 2} sem /><Barricada />
        {[0, 1, 2].map((i) => { const k = P(t, c3 + 0.2 + i * 0.75, c3 + 0.45 + i * 0.75, E.back); return <g key={i} transform={`translate(${190 + i * 92} 1360) scale(${k})`}><path d="M-32 -70 H32 L25 0 H-25 Z" fill="#F4F2EE" /><rect x={-29} y={-50} width={58} height={28} fill={VM} /></g>; })}
        {t < W(3, 'nada') && [0, 1, 2].map((i) => { const k = ((t * 0.7 + i / 3) % 1); return <Tx key={i} x={690 + k * 90} y={660 - k * 170} s={46 + k * 40} f="Anton" w={400} c="#C9D8F2" o={Math.sin(k * 3.14) * P(t, c3 + 0.9, c3 + 1.3)}>z</Tx>; })}</Camada><Escuro o={0.2} />
    </Cena>
    {/* 5: a luz no corredor projeta a sombra */}
    <Cena t={t} a={c4} b={c5} cam={[[c4, 540, 960, 1.06], [c5, 560, 900, 1.26]]}>
      <Estoque t={t} luz={0} lamp={false} /><Escuro o={0.5} />
      <Camada d={0.7}><g opacity={P(t, W(4, 'luz') - 0.1, W(4, 'luz') + 0.15)}><Halo x={600} y={820} r={760} o={0.75} c="#FFEBC0" /><Sombra t={t} x={600} y={lerp(1900, 1740, P(t, W(4, 'luz'), c5))} s={lerp(1.9, 2.25, P(t, W(4, 'luz'), c5))} o={0.9} b={7} /></g></Camada>
      <Camada><Gente t={t} q="O" x={330} y={1460} s={1.02} chapeu ex="medo" vira={0.9} sem sil="#0B0B0E" /><Barricada x={-220} /></Camada><Poeira t={t} />
    </Cena>
    {/* 6: parado aí! */}
    <Cena t={t} a={c5} b={c6} ent="corte" cam={[[c5, 540, 860, 1.7], [c5 + 0.2, 540, 860, 1.32], [c6, 540, 850, 1.38]]} bate={[[c5 + 0.02, 34]]}>
      <Estoque t={t} luz={0} lamp={false} /><Camada><Gente t={t} q="O" x={500} y={lerp(1560, 1330, sobe)} s={1.42} chapeu ex="bravo" boca={boca('O', t)} vira={0.45} mD={[160, -400]} mE={[-120, -500]} sem /><Barricada /><g transform="translate(745 755)"><rect x={-70} y={-22} width={100} height={44} rx={10} fill="#B9BEC7" /><rect x={-34} y={-22} width={12} height={44} fill={VM} /><path d="M30 -30 L64 -42 V42 L30 30 Z" fill="#DDE1E7" /></g><Lanterna x={808} y={755} r={-90} l={300} h={800} o={0.85} /></Camada>
    </Cena>
    {/* 7: era o Nando */}
    <Cena t={t} a={c6} b={c7} ent="corte" cam={[[c6, 540, 880, 1.5], [c7, 540, 850, 1.62]]} bate={[[W(6, 'sou'), 8]]}>
      <Estoque t={t} luz={0} lamp={false} /><Camada><Halo x={540} y={820} r={620} o={0.75} c="#FFF1CC" /><Sombra t={t} x={690} y={1500} s={1.6} o={0.5} chapeu={false} />
        <Gente t={t} q="A" x={520} y={1400} s={1.45} ex={t < W(6, 'vim') ? 'susto' : 'duvida'} boca={boca('A', t)} mE={[lerp(-80, -150, joga), lerp(-240, -510, joga)]} mD={t > W(6, 'vim') ? [lerp(150, 175, P(t, W(6, 'vim'), W(6, 'vim') + 0.2)), lerp(-510, -330, P(t, W(6, 'vim'), W(6, 'vim') + 0.2, E.back))] : [lerp(80, 150, joga), lerp(-240, -510, joga)]} cab={Math.sin(t * 9) * 2} />
        {(() => { const q = Math.max(0, t - c6 - 0.05), y = Math.min(1360, 900 + 1700 * q * q); return <Cx x={820} y={y + 40} w={200} h={160} r={Math.min(18, q * 90)} />; })()}</Camada><Poeira t={t} n={18} />
    </Cena>
    {/* 8: manhã, Lívia pergunta */}
    <Cena t={t} a={c7} b={c8} cam={[[c7, 540, 930, 1.12], [c8, 540, 920, 1.22]]} vin={0.4}>
      <Estoque t={t} dia={1} vazia /><Camada><Gente t={t} q="O" x={230} y={1400} s={1.26} chapeu ex="cansado" vira={0.5} /><Gente t={t} q="A" x={850} y={1400} s={1.26} ex="duvida" vira={-0.6} /><Gente t={t} q="L" x={540} y={1430} s={1.28} ex="serio" mE={[-34, -310]} prE={<Caderno />} vira={0.2} mD={[lerp(76, 96, P(t, W(7, 'uma'), W(7, 'uma') + 0.2)), lerp(-226, -520, P(t, W(7, 'uma'), W(7, 'uma') + 0.22, E.back))]} /></Camada>
    </Cena>
    <Cena t={t} a={c8} b={c9} cam={[[c8, 540, 800, 1.55], [c9, 540, 780, 1.7]]} vin={0.4}><Estoque t={t} dia={1} /><Camada><Gente t={t} q="L" x={540} y={1400} s={1.5} ex="duvida" boca={boca('L', t)} vira={0.35} mE={[-34, -310]} prE={<Caderno />} /></Camada></Cena>
    {/* 9: anotar... onde? */}
    <Cena t={t} a={c9} b={c10} cam={[[c9, 540, 830, 1.5], [W(9, 'onde'), 560, 830, 1.55], [c10, 560, 830, 1.78]]} vin={0.4}><Estoque t={t} dia={1} vazia /><Camada><Gente t={t} q="A" x={540} y={1400} s={1.48} ex="medo" boca={boca('A', t)} vira={t < W(9, 'onde') ? -0.3 : lerp(-0.7, 0.8, (Math.sin((t - W(9, 'onde')) * 7) + 1) / 2)} mE={[-150, -390]} mD={[150, -390]} /></Camada></Cena>
    {/* 10: as caixas saem e a folha não muda */}
    <Cena t={t} a={c10} b={c11} cam={[[c10, 540, 930, 1.05], [W(10, 'registrava'), 540, 900, 1.12], [c11, 540, 760, 1.4]]} vin={0.45}>
      <Estoque t={t} dia={1} lamp={false} vazia /><Camada><g transform="translate(770 640)"><rect x={-14} y={-14} width={298} height={690} fill="#4A4F58" /><rect width={270} height={676} fill="#F9E8C4" /></g>{[0, 1, 2].map((i) => { const k = ((pass + i / 3) % 1), x = lerp(-150, 1000, k); return <g key={i} opacity={k > 0.93 ? 0 : 1}><Gente t={t + i} q="A" x={x} y={1340} s={1.02} anda={t * 9 + i} vira={0.7} mE={[84, -330]} mD={[110, -330]} ex="sorri" /><Cx x={x + 112} y={1030} w={150} h={120} /></g>; })}</Camada>
      <Camada d={1.05}><g transform={`translate(380 ${lerp(-300, 560, P(t, c10 + 0.2, c10 + 0.55, E.back))}) scale(.62) rotate(-3)`}><Prancheta n="12" cor={TINTA} /></g><Papel x={650} y={440} w={330} h={170} r={5} c="#F7D65A" s={P(t, W(10, 'ninguém', 1), W(10, 'ninguém', 1) + 0.25, E.back)}><Tx x={0} y={-8} s={66} f="Caveat" w={700} a="middle">ninguém</Tx><Tx x={0} y={54} s={66} f="Caveat" w={700} a="middle">anotou!</Tx></Papel></Camada>
    </Cena>
    {/* 11: planilha */}
    <Cena t={t} a={c11} b={c12 + 0.4} sai="corte" cam={[[c11, 540, 960, 1], [W(11, 'avisa'), 540, 940, 1.03], [W(11, 'avisa') + 0.4, 540, 880, 1.045], [c12, 540, 880, 1.05]]} bate={[[W(11, 'avisa') + 0.1, 9]]} bg="#1B1D22" vin={0.4}>
      <Camada d={0.8}><rect x={-600} y={-600} width={2300} height={2100} fill="#C9C3B7" /><rect x={-600} y={1420} width={2300} height={1300} fill="#7C746A" /></Camada><Camada><Gente t={t} q="A" x={280} y={1650} s={1.12} ex="feliz" vira={0.3} olha={[0.3, -0.8]} mE={[-30, -330]} prE={<Caderno />} /><Gente t={t} q="O" x={800} y={1650} s={1.12} ex={t > W(11, 'avisa') ? 'feliz' : 'duvida'} vira={-0.3} olha={[-0.3, -0.8]} />
        <Tabela t={t} x={50} y={270} w={980} tit="Controle de estoque" h={112} cols={[['Item', 34, c11 + 0.1], ['Movimento', 250, W(11, 'entrou')], ['Quem', 540, W(11, 'anota')], ['Saldo', 780, W(11, 'saiu')]]} lin={[{at: W(11, 'entrou'), c: ['Caixa G', {t: '+ 20 entrou', bg: '#2F6B4F', at: W(11, 'entrou')}, {t: 'Nando', bg: '#2E3C52', at: W(11, 'anota')}, '32']}, {at: W(11, 'saiu'), c: ['Caixa G', {t: '− 24 saiu', bg: TINTA, at: W(11, 'saiu')}, {t: 'Nando', bg: '#2E3C52', at: W(11, 'anota', 1)}, '8']}, {at: W(11, 'planilha'), dest: W(11, 'avisa'), c: ['Caixa G', 'mínimo: 10', '', {t: 'REPOR', bg: VM, at: W(11, 'avisa') + 0.05}]}]} /></Camada>
    </Cena>
    <Encerra t={t} a={c12} b={c13 + 0.1} bate={W(12, 'encerrado')} num={NUM} tit={TIT} />
    {/* 12: gancho: a conversa parada e a sombra refletida */}
    <Cena t={t} a={c13 - 0.05} b={c14} ent="corte" cam={[[c13, 540, 900, 1.05], [c14, 540, 880, 1.25]]} bg="#141519">
      <Camada d={0.8}><rect x={-600} y={-600} width={2300} height={3200} fill="#22242B" /><Halo x={540} y={700} r={800} o={0.25} /></Camada><Camada><Cel x={540} y={360} w={600} tit="Seu Álvaro"><Bolha x={-250} y={170} w={400} l={['Bom dia! Consegue', 'me passar o preço?']} /><Tx x={-250} y={355} s={27} c="#8B8580">há 20 dias</Tx><g opacity={0.35 + 0.65 * Math.abs(Math.sin(t * 2.2))}><Tx x={0} y={640} s={34} c="#A39C94" a="middle" w={700}>sem resposta</Tx></g></Cel></Camada>
      <Camada d={1.2}><Sombra t={t} x={lerp(-300, 380, P(t, c13 + 0.2, c14, E.out))} y={1950} s={2} o={0.55} b={14} /></Camada>
    </Cena>
    <FinalCaso t={t} a={c14} press={W(14, 'consulting') + 0.1} call={W(14, 'comenta')} palavra="CONTROLE" prox={['CASO 03', 'O cliente sumido']} />
  </AbsoluteFill>; };
export const Bolha: React.FC<{x: number; y: number; w: number; l: string[]; eu?: boolean; k?: number}> = ({x, y, w, l, eu, k = 1}) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect width={w} height={34 + l.length * 46} rx={28} fill={eu ? '#F7C9C5' : '#fff'} stroke="#E4DED5" strokeWidth={2} />{l.map((q, i) => <Tx key={i} x={28} y={56 + i * 46} s={36} w={600}>{q}</Tx>)}</g>;
export const Caso2: React.FC = () => { const t = useCurrentFrame() / 60; useFontes(); return <AbsoluteFill><Corpo2 t={t} /><Legenda t={t} tl={tl} keys={['doze', 'zero', 'ladrão', 'nada', 'luz', 'parado', 'anotou', 'onde', 'ninguém', 'anota', 'planilha', 'encerrado', 'cliente']} until={L(14) - 0.12} /></AbsoluteFill>; };
