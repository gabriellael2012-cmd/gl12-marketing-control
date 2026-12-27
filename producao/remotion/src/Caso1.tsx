import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import data from './caso1.json';
import {ajuda, AMB, Camada, Carimbo, Cena, chave, Cx, E, Encerra, Escritorio, Escuro, Estoque, Ficha, FinalCaso, Foto, Gente, Giz, Halo, Lampada, Legenda, lerp, Linha, Mesa, P, Papel, Poeira, Quadro, rnd, Seta, Sombra, Tabela, TINTA, TLC, treme, Tx, useFontes, Vinheta, VM} from './CasoKit';
const tl = data as unknown as TLC; const {L, LE, W, boca, len} = ajuda(tl); export const CASO1_LEN = len;
const NUM = 'CASO 01', TIT = ['O pedido que sumiu'];
const PILHA: [number, number][] = []; [0, 1, 2, 3].forEach((r) => [...Array(4 - (r > 2 ? 1 : 0))].forEach((_, i) => PILHA.push([310 + i * 152 + (r > 2 ? 76 : 0), 1290 - r * 116])));
/** Parede de identificação, como numa delegacia. */
export const Parede: React.FC = () => <Camada d={0.9}><rect x={-900} y={-600} width={3000} height={1900} fill="#A9A499" />{[...Array(9)].map((_, i) => <g key={i}><rect x={-900} y={330 + i * 112} width={3000} height={i % 2 ? 5 : 9} fill="#5B5750" opacity={0.7} /><Tx x={30} y={318 + i * 112} s={32} c="#5B5750" f="Elite" w={400}>{`${(2.1 - i * 0.1).toFixed(1).replace('.', ',')} m`}</Tx></g>)}<rect x={-900} y={1300} width={3000} height={1300} fill="#3D3B38" /></Camada>;
const Postit: React.FC<{s?: number}> = ({s = 1}) => <g transform={`scale(${s})`}><rect x={-118} y={-112} width={240} height={232} fill="#000" opacity={0.25} transform="translate(7 10)" /><path d="M-118 -112 H122 V90 L92 120 H-118 Z" fill="#F7D65A" /><path d="M122 90 L92 120 V90 Z" fill="#D9B53C" /><Tx x={-98} y={-58} s={44} f="Caveat" w={700}>40 caixas</Tx><Tx x={-98} y={-12} s={44} f="Caveat" w={700}>Mercado Sol</Tx><Tx x={-98} y={34} s={44} f="Caveat" w={700}>p/ sexta!!</Tx></g>;
export const Corpo1: React.FC<{t: number}> = ({t}) => {
  const some = W(0, 'sumiu'), ap = P(t, some - 0.12, some) * (1 - P(t, some + 0.26, some + 0.4)), foi = t > some + 0.16;
  const c1 = LE(2) + 0.12, c3 = L(3) - 0.02, c4 = L(4) - 0.12, c5 = L(5) - 0.1, c7 = L(7) - 0.12, c9 = L(9) - 0.12, c10 = L(10) - 0.12, c11 = L(11) - 0.32, c12 = L(12) - 0.1, c13 = L(13) - 0.12;
  return <AbsoluteFill style={{background: '#08080A'}}>
    {/* 1: a pilha some na piscada da luz e fica só o giz */}
    <Cena t={t} a={0} b={L(1) - 0.05} ent="corte" cam={[[0, 540, 1000, 1.22], [some, 540, 1040, 1.34], [some + 0.5, 540, 1000, 1.16], [L(1), 540, 1000, 1.2]]} bate={[[some, 14]]}>
      <Estoque t={t} luz={1 - ap} lamp={false} />
      <Camada d={0.9}><Lampada x={540} y={330} t={t} on={1 - ap} l={430} h={960} o={0.4} /></Camada>
      <Camada><ellipse cx={540} cy={1296} rx={370} ry={30} fill="#000" opacity={foi ? 0 : 0.35} />{!foi && PILHA.map(([x, y], i) => <Cx key={i} x={x} y={y} w={148} h={112} c={['#B98B5C', '#C39A6C', '#AF8152'][i % 3]} et={i === 5 ? '014' : undefined} />)}
        {foi && <Giz k={P(t, some + 0.32, some + 0.95, E.io)} d="M236 1290 V946 H312 V832 H768 V946 H844 V1290 Z" />}{foi && <g opacity={P(t, some + 0.7, some + 0.95)}><Tx x={540} y={1130} s={96} f="Anton" w={400} c="#F4F1E8" a="middle" o={0.9}>40 CAIXAS?</Tx></g>}
      </Camada><Escuro o={ap * 0.93} /><Poeira t={t} />
    </Cena>
    {/* 2: a ficha do pedido, com os carimbos */}
    <Cena t={t} a={L(1) - 0.05} b={L(2) - 0.1} cam={[[L(1), 540, 900, 1.06], [W(1, 'nunca'), 540, 900, 1.12], [LE(1), 540, 1000, 1.24]]} bate={[[W(1, 'vendidas') + 0.12, 15], [W(1, 'pagas') + 0.12, 15], [W(1, 'nunca') + 0.12, 28]]} bg="#3B2B22">
      <Camada d={0.7}>{[...Array(9)].map((_, i) => <rect key={i} x={-300} y={-300 + i * 290} width={1700} height={5} fill="#000" opacity={0.25} />)}<Halo x={540} y={760} r={900} o={0.32} /></Camada>
      <Camada><Papel x={540} y={800} w={820} h={1010} r={lerp(-9, -2, P(t, L(1) - 0.05, L(1) + 0.35))}><Tx x={-350} y={-400} s={62} f="Elite" w={400}>PEDIDO Nº 014</Tx><Seg2 /><Tx x={-350} y={-296} s={40} f="Elite" w={400} c="#6A625A">cliente: Mercado Sol</Tx><Tx x={-350} y={-236} s={40} f="Elite" w={400} c="#6A625A">quantidade:</Tx><Tx x={-60} y={-228} s={78} f="Elite" w={400}>40 caixas</Tx>
        <Carimbo t={t} at={W(1, 'vendidas')} txt="VENDIDO" x={-120} y={-70} c="#2F6B4F" r={-7} s={0.92} /><Carimbo t={t} at={W(1, 'pagas')} txt="PAGO" x={170} y={90} c="#2F6B4F" r={6} s={0.92} /><Carimbo t={t} at={W(1, 'nunca')} txt="NÃO ENTREGUE" x={0} y={320} r={-8} s={0.9} /></Papel></Camada>
    </Cena>
    {/* 3: Osvaldo acusa */}
    <Cena t={t} a={L(2) - 0.1} b={c1 + 0.3} sai="corte" cam={[[L(2), 480, 870, 1.45], [LE(2), 470, 840, 1.72]]} bate={[[W(2, 'fez'), 13]]}>
      <Escritorio t={t} /><Camada><Sombra t={t} x={690} y={1560} s={2.05} o={0.4} chapeu={false} /><Gente t={t} q="O" x={440} y={1330} s={1.42} ex="bravo" boca={boca('O', t)} vira={lerp(-0.5, 0.35, P(t, W(2, 'dentro'), W(2, 'dentro') + 0.25))} mD={[lerp(100, 155, P(t, L(2), L(2) + 0.25, E.back)), lerp(-240, -455, P(t, L(2), L(2) + 0.25, E.back))]} inc={2} /><Mesa x={520} y={1130} papeis={5} fone /></Camada>
    </Cena>
    <Vinheta t={t} a={c1} num={NUM} tit={TIT} />
    {/* 4: Lívia entra */}
    <Cena t={t} a={c1 + 2.36} b={c4} ent="corte" cam={[[c3 - 0.3, 600, 960, 1.12], [LE(3), 640, 900, 1.42]]}>
      <Escritorio t={t} porta={P(t, c3, c3 + 0.4, E.out)} /><Camada><g opacity={P(t, c3 + 0.2, c3 + 0.4)}><Gente t={t} q="L" x={lerp(860, 660, P(t, c3 + 0.2, c3 + 1.5, (x) => x))} y={lerp(1300, 1370, P(t, c3 + 0.2, c3 + 1.5, (x) => x))} s={lerp(1.0, 1.36, P(t, c3 + 0.2, c3 + 1.5, (x) => x))} ex="serio" vira={-0.45} anda={t < c3 + 1.5 ? -(t - c3) * 9.4 : undefined} prE={<Caderno />} mE={[-26, -300]} /></g>
        <Gente t={t} q="O" x={250} y={1400} s={1.36} vira={0.7} ex="triste" /></Camada>
      <Ficha t={t} at={W(3, 'lívia')} x={120} y={1130} nome="LÍVIA" cargo="consultora, GL12 Consulting" />
    </Cena>
    {/* 5: a pergunta */}
    <Cena t={t} a={c4} b={c5} cam={[[c4, 540, 800, 1.5], [c5, 540, 770, 1.66]]}><Escritorio t={t} /><Camada><Gente t={t} q="L" x={540} y={1400} s={1.5} ex="serio" boca={boca('L', t)} mE={[-30, -300]} prE={<Caderno />} inc={-1.5} /></Camada></Cena>
    {/* 6: fila de suspeitos */}
    <Cena t={t} a={c5} b={c7} cam={[[c5, 340, 850, 1.5], [LE(5) - 0.1, 350, 850, 1.54], [L(6) + 0.1, 760, 850, 1.54], [LE(6), 750, 840, 1.6]]} bate={[[W(5, 'nando'), 10]]} vin={0.55}>
      <Parede /><Camada><Gente t={t} q="D" x={320} y={1360} s={1.36} ex={t > LE(5) ? 'serio' : 'bravo'} boca={boca('D', t)} vira={0.6} mD={[lerp(76, 205, P(t, W(5, 'nando') - 0.12, W(5, 'nando') + 0.08, E.back)), lerp(-226, -420, P(t, W(5, 'nando') - 0.12, W(5, 'nando') + 0.08, E.back))]} />
        <Gente t={t} q="A" x={760} y={1390} s={1.36} ex="medo" boca={boca('A', t)} vira={t < W(6, 'chegou') ? -0.3 : 0.1} mE={[lerp(-80, -150, P(t, L(6) - 0.05, L(6) + 0.18, E.back)), lerp(-226, -500, P(t, L(6) - 0.05, L(6) + 0.18, E.back))]} mD={[lerp(80, 150, P(t, L(6) - 0.05, L(6) + 0.18, E.back)), lerp(-226, -500, P(t, L(6) - 0.05, L(6) + 0.18, E.back))]} cab={Math.sin(clampT(t - W(6, 'não')) * 14) * 5} /></Camada>
      <Ficha t={t} at={c5 + 0.15} ate={LE(5) - 0.1} x={110} y={1090} nome="DUDA" cargo="atendimento" /><Ficha t={t} at={L(6) + 0.1} x={470} y={1100} nome="NANDO" cargo="estoque e entrega" r={3} />
    </Cena>
    {/* 7: o quadro, seguindo a linha */}
    <Cena t={t} a={c7} b={c9} cam={[[c7, 470, 640, 1.3], [W(7, 'caminho'), 500, 700, 1.4], [L(8) - 0.05, 260, 640, 1.75], [W(8, 'papel') + 0.1, 560, 760, 1.75], [W(8, 'mesa') + 0.1, 830, 880, 1.75], [LE(8), 900, 960, 1.9], [c9, 960, 1010, 2.1]]} bg="#24262D">
      <Quadro w={1220} h={1180}><Foto t={t} q="D" nome="Duda" x={-390} y={-360} r={-5} s={0.86} o={1 - 0.45 * P(t, W(7, 'culpado'), W(7, 'culpado') + 0.3)} /><Foto t={t} q="A" nome="Nando" x={-120} y={-390} r={4} s={0.86} ex="medo" o={1 - 0.45 * P(t, W(7, 'culpado'), W(7, 'culpado') + 0.3)} />
        {[-390, -120].map((x, i) => <g key={x} transform={`translate(${x} -380)`}><Linha k={P(t, W(7, 'culpado') + i * 0.12, W(7, 'culpado') + 0.2 + i * 0.12)} p={[[-80, -80], [80, 80]]} w={13} /><Linha k={P(t, W(7, 'culpado') + 0.1 + i * 0.12, W(7, 'culpado') + 0.3 + i * 0.12)} p={[[80, -80], [-80, 80]]} w={13} /></g>)}
        <Papel x={250} y={-380} w={420} h={150} r={2} pino c="#fff"><Tx x={0} y={14} s={46} f="Elite" w={400} a="middle">CAMINHO</Tx><Tx x={0} y={54} s={32} f="Elite" w={400} a="middle" c="#7A7064">do pedido 014</Tx></Papel>
        <Pista x={-290} y={-60} r={-4} nome="telefone" at={c7 + 0.2} t={t}><path d="M-52 -6 Q-52 -38 -20 -38 H20 Q52 -38 52 -6 L30 0 Q28 -14 0 -14 Q-28 -14 -30 0 Z M-34 8 L-46 46 H46 L34 8 Z" fill={TINTA} /></Pista>
        <Pista x={10} y={60} r={3} nome="papelzinho" at={c7 + 0.3} t={t}><rect x={-38} y={-42} width={76} height={86} fill="#F7D65A" /><path d="M-24 -20 H22 M-24 0 H22 M-24 20 H4" stroke={TINTA} strokeWidth={6} /></Pista>
        <Pista x={300} y={200} r={-3} nome="mesa" at={c7 + 0.4} t={t}><path d="M-60 -14 H60 M-48 -14 V44 M48 -14 V44 M6 -14 V20 H48" stroke={TINTA} strokeWidth={11} fill="none" /></Pista>
        <Linha k={P(t, W(8, 'telefone'), W(8, 'papel') + 0.15, E.io)} p={[[-290, -150], [10, -30]]} w={8} /><Linha k={P(t, W(8, 'papel', 1), W(8, 'mesa') + 0.15, E.io)} p={[[10, -30], [300, 110]]} w={8} /><Linha k={P(t, W(8, 'mesa', 1), LE(8) + 0.3, E.io)} p={[[300, 110], [500, 330]]} w={8} />
        <Tx x={440} y={400} s={170} f="Anton" w={400} c={VM} a="middle" o={P(t, W(8, 'mesa', 1) + 0.2, W(8, 'mesa', 1) + 0.4)}>?</Tx></Quadro>
      <Camada d={1.5}><Sombra t={t} x={lerp(-420, 1560, P(t, L(8) + 0.4, c9 + 0.1, (x) => x))} y={1980} s={2.3} o={0.5} b={16} anda={t * 5} /></Camada>
    </Cena>
    {/* 8: atrás do monitor */}
    <Cena t={t} a={c9} b={c10} sai="corte" cam={[[c9, 600, 900, 1.12], [W(9, 'estava'), 640, 860, 1.24], [c10 - 0.1, 660, 840, 1.3]]} bate={[[L(9), 12]]}>
      <Escritorio t={t} /><Camada><Gente t={t} q="L" x={760} y={1400} s={1.42} ex={t < W(9, 'estava') ? 'sorri' : 'serio'} boca={boca('L', t)} vira={-0.5} mE={[lerp(-150, -120, P(t, L(9), L(9) + 0.25)), lerp(-240, -480, P(t, L(9) - 0.05, L(9) + 0.28, E.back))]} mD={[84, -300]} prD={<Caderno />} />
        <g transform="translate(360 1180)"><rect x={-340} y={0} width={1160} height={34} rx={6} fill="#7A5B43" /><rect x={-320} y={34} width={1120} height={420} fill="#4C3A2E" /><rect x={-70} y={-66} width={140} height={68} fill="#0F1013" /><rect x={-240} y={-420} width={480} height={360} rx={20} fill="#23252B" /><rect x={-190} y={-380} width={380} height={270} rx={12} fill="#1A1B20" />{[...Array(7)].map((_, i) => <rect key={i} x={-110} y={-350 + i * 18} width={220} height={7} rx={3} fill="#0D0E11" />)}<path d="M-30 -110 Q-60 40 -210 -10" stroke="#0D0E11" strokeWidth={13} fill="none" /></g>
        {(() => { const v = P(t, L(9) - 0.05, L(9) + 0.28, E.back), z = P(t, c10 - 0.34, c10, E.inq); return <g transform={`translate(${lerp(lerp(500, 585, v), 540, z)} ${lerp(lerp(960, 690, v), 960, z)}) rotate(${lerp(lerp(16, -7, v), 0, z)}) scale(${lerp(0.72, 11, z)})`}><Postit /></g>; })()}</Camada>
    </Cena>
    {/* 9: o post-it vira a linha do controle */}
    <Cena t={t} a={c10} b={c11 + 0.4} ent="corte" sai="corte" cam={[[c10, 540, 960, 1], [c11, 540, 940, 1.05]]} bg="#1B1D22" vin={0.4}>
      <Camada d={0.8}><rect x={-600} y={-600} width={2300} height={2100} fill="#C9C3B7" /><rect x={-600} y={1400} width={2300} height={1300} fill="#7C746A" /></Camada>
      <Camada><Gente t={t} q="D" x={210} y={1600} s={1.05} ex="feliz" vira={0.3} olha={[0.4, -0.8]} /><Gente t={t} q="A" x={865} y={1600} s={1.05} ex={t > W(10, 'responsável') ? 'feliz' : 'sorri'} vira={-0.3} olha={[-0.4, -0.8]} mD={[lerp(76, 130, P(t, W(10, 'responsável'), W(10, 'responsável') + 0.2, E.back)), lerp(-226, -520, P(t, W(10, 'responsável'), W(10, 'responsável') + 0.2, E.back))]} /><Gente t={t} q="L" x={540} y={1630} s={1.1} ex="sorri" olha={[0, -0.8]} mE={[-60, -320]} prE={<Caderno />} />
        <Tabela t={t} x={50} y={290} w={980} tit="Pedidos" h={112} cols={[['Nº', 34, W(10, 'número')], ['Cliente', 150, W(10, 'lugar')], ['Prazo', 520, W(10, 'prazo')], ['Responsável', 740, W(10, 'responsável')]]} lin={[{at: W(10, 'lugar') - 0.1, dest: W(10, 'lugar'), c: ['014', 'Mercado Sol', {t: 'sexta', bg: '#F7D65A', c: TINTA}, {t: 'Nando', bg: '#2E3C52'}]}, {at: W(10, 'número') + 0.1, c: ['015', 'Padaria Lua', {t: 'sábado', bg: '#EDE8DF', c: TINTA}, {t: 'Duda', bg: '#5E7A74'}]}, {at: W(10, 'número') + 0.22, c: ['016', 'Bar do Cais', {t: 'segunda', bg: '#EDE8DF', c: TINTA}, {t: 'Nando', bg: '#2E3C52'}]}]} />
        {(() => { const k = P(t, c10, c10 + 0.5, E.io); return k < 1 && <rect x={lerp(-400, 60, k)} y={lerp(-400, 446, k)} width={lerp(1900, 960, k)} height={lerp(2800, 100, k)} rx={16} fill="#F7D65A" opacity={1 - P(t, c10 + 0.4, c10 + 0.5)} />; })()}</Camada>
    </Cena>
    <Encerra t={t} a={c11} b={c12 + 0.1} bate={W(11, 'encerrado')} num={NUM} tit={TIT} />
    {/* 10: gancho */}
    <Cena t={t} a={c12 - 0.05} b={c13} ent="corte" cam={[[c12, 540, 1000, 1.1], [c13, 560, 960, 1.42]]} bate={[[W(12, 'estoque'), 9]]}>
      <Estoque t={t} vazia luz={0.8 + 0.2 * Math.sign(Math.sin(t * 23) + 0.6)} /><Camada><Sombra t={t} x={lerp(1250, 720, P(t, c12 + 0.3, c13 - 0.5))} y={1420} s={1.85} o={0.85} b={5} flip anda={t < c13 - 0.5 ? t * 7 : undefined} /></Camada>
      <Camada d={1.35}><Papel x={430} y={lerp(1700, 1080, P(t, W(12, 'estoque') - 0.25, W(12, 'estoque') + 0.1, E.back))} w={370} h={380} r={-7}><Tx x={-150} y={-120} s={36} f="Elite" w={400}>ESTOQUE</Tx><Tx x={-150} y={-60} s={34} f="Elite" w={400} c="#6A625A">caixa G</Tx><Tx x={0} y={120} s={170} f="Anton" w={400} a="middle" c={VM}>12?</Tx></Papel></Camada><Poeira t={t} />
    </Cena>
    <FinalCaso t={t} a={c13} press={W(13, 'consulting') + 0.1} call={W(13, 'comenta')} palavra="PEDIDO" prox={['CASO 02', 'O estoque fantasma']} />
  </AbsoluteFill>; };
const clampT = (x: number) => Math.max(0, Math.min(1.2, x));
const Seg2 = () => <path d="M-350 -370 H350" stroke="#B8AE9B" strokeWidth={4} />;
export const Caderno: React.FC<{r?: number}> = ({r = -8}) => <g transform={`rotate(${r})`}><rect x={-34} y={-58} width={76} height={98} rx={6} fill="#141416" /><rect x={34} y={-54} width={7} height={90} fill="#F4F2EE" /><rect x={-20} y={-58} width={6} height={98} fill={VM} /></g>;
const Pista: React.FC<{t: number; at: number; x: number; y: number; r: number; nome: string; children: React.ReactNode}> = ({t, at, x, y, r, nome, children}) => <Papel x={x} y={y} w={220} h={220} r={r} pino s={P(t, at, at + 0.3, E.back)}><g transform="translate(0 -4)">{children}</g><Tx x={0} y={92} s={36} f="Caveat" w={700} a="middle">{nome}</Tx></Papel>;
export {Pista};
export const Caso1: React.FC = () => { const t = useCurrentFrame() / 60; useFontes(); return <AbsoluteFill><Corpo1 t={t} /><Legenda t={t} tl={tl} keys={['sumiu', 'quarenta', 'nunca', 'último', 'nando', 'caminho', 'achei', 'lugar', 'responsável', 'encerrado', 'estoque']} until={L(13) - 0.12} /></AbsoluteFill>; };
