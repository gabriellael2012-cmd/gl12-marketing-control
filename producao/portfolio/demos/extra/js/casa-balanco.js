// Casa Balanço: a casa da abertura. Medidas em metros.
// x cresce para o oeste, z para o norte (frente da casa) e y é a altura.
// Cada parte registra quando entra na obra (t0, t1) e como entra (modo).
import * as THREE from 'three';
import {
  caixaEm, malha, copias, juntar, arvore, palmeira, geoMoita, gramado, CORES_IPE, geoCaixa,
} from './kit.js';

export const PISCINA = { x0: 8, x1: 18, z0: -1.6, z1: 5.2, nivel: 0.17 };

// Volumes do traço inicial: [x0, x1, y0, y1, z0, z1]
export const TRACO = [
  [-8.5, 7, 0, 0.3, -4.6, 5],
  [-7.2, -3.4, 0.3, 3.35, -3.6, 2.6],
  [-3.4, 5.6, 0.3, 3.35, -3.4, 2.2],
  [PISCINA.x0, PISCINA.x1, 0, 0.17, PISCINA.z0, PISCINA.z1],
  [-7.5, 12.5, 3.35, 3.75, -4, 3.4],
  [-7.2, 12.2, 3.75, 6.75, -3.8, 2.4],
  [-2, -1.85, 3.75, 6.75, -3.8, 2.4],
  [4, 4.15, 3.75, 6.75, -3.8, 2.4],
  [-8, 13.1, 6.75, 7.1, -4.3, 3.9],
];

function pilarConico(topo, base, altura, esp) {
  const s = new THREE.Shape([[-base / 2, 0], [base / 2, 0], [topo / 2, altura], [-topo / 2, altura]].map((p) => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false }).translate(0, 0, -esp / 2);
  return juntar([g]);
}

export function construirCasa(mat, { simples = false } = {}) {
  const grupo = new THREE.Group(), partes = [];
  // origem: ponto fixo do crescimento
  const parte = (obj, t0, t1, modo, origem = [0, 0, 0]) => {
    const pivo = new THREE.Group();
    pivo.position.set(...origem);
    obj.position.x -= origem[0]; obj.position.y -= origem[1]; obj.position.z -= origem[2];
    pivo.add(obj); grupo.add(pivo);
    partes.push({ pivo, t0, t1, modo, y: origem[1] });
    return obj;
  };
  const bloco = (m, c, t0, t1, modo, sombra) => {
    const [x0, x1, y0, y1, z0, z1] = c;
    const o = modo === 'x-' ? [x1, y0, z0] : [x0, y0, z0];
    return parte(malha(caixaEm(...c), m, sombra), t0, t1, modo === 'x-' ? 'x' : modo, o);
  };
  const unir = (m, caixas, t0, t1, modo, origem, sombra) =>
    parte(malha(juntar(caixas.map((c) => caixaEm(...c))), m, sombra), t0, t1, modo, origem);

  /* terreno */
  const { x0, x1, z0, z1 } = PISCINA;
  const forma = new THREE.Shape(); forma.absarc(0, 0, 190, 0, Math.PI * 2);
  const furo = new THREE.Path([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => new THREE.Vector2(x, -z)));
  forma.holes.push(furo);
  grupo.add(malha(new THREE.ShapeGeometry(forma, 64).rotateX(-Math.PI / 2), mat.terreno, false));
  const G = [-21, 28, -15.5, 16.5];
  const contorno = new THREE.Shape([[G[0], G[2]], [G[1], G[2]], [G[1], G[3]], [G[0], G[3]]].map(([x, z]) => new THREE.Vector2(x, -z)));
  contorno.holes.push(furo.clone());
  const relva = malha(new THREE.ShapeGeometry(contorno).rotateX(-Math.PI / 2).translate(0, 0.012, 0), mat.grama, false);
  grupo.add(relva);
  // cuba da piscina
  const fundo = -1.35;
  grupo.add(malha(juntar([
    caixaEm(x0, x1, fundo - 0.2, fundo, z0, z1),
    caixaEm(x0 - 0.2, x0, fundo, 0.12, z0, z1), caixaEm(x1, x1 + 0.2, fundo, 0.12, z0, z1),
    caixaEm(x0, x1, fundo, 0.12, z0 - 0.2, z0), caixaEm(x0, x1, fundo, 0.12, z1, z1 + 0.2),
  ]), mat.pastilha));
  const borda = (e, y0b, y1b) => [
    [x0 - e, x1 + e, y0b, y1b, z0 - e, z0], [x0 - e, x1 + e, y0b, y1b, z1, z1 + e],
    [x0 - e, x0, y0b, y1b, z0, z1], [x1, x1 + e, y0b, y1b, z0, z1],
  ];
  unir(mat.piso, borda(0.45, 0, 0.24), 0.03, 0.08, 'y');

  /* base, muro e caminho */
  bloco(mat.piso, [-8.5, 7, 0, 0.3, -4.6, 5], 0.05, 0.12, 'y');
  unir(mat.piso, [[-1.6, 2.2, 0, 0.15, 5, 5.45]], 0.09, 0.13, 'y');
  const placas = [];
  for (let i = 0; i < 6; i++) placas.push([-1.2 + (i % 2) * 0.25, 1.7 + (i % 2) * 0.25, 0, 0.09, 5.75 + i * 1.15, 6.7 + i * 1.15]);
  unir(mat.piso, placas, 0.1, 0.15, 'y');
  unir(mat.madeira, [[7, x0 - 0.45, 0, 0.22, -1.6, 7.4], [7, 20.6, 0, 0.22, z1 + 0.45, 8]], 0.6, 0.68, 'x', [7, 0, 0]);
  unir(mat.concreto, [[-13.5, 21, 0, 2.3, -9.6, -9.35]], 0.12, 0.2, 'x', [-13.5, 0, -9.6]);

  /* estrutura do térreo */
  [[5.5, 2.75], [-0.4, 2.75], [5.5, -3.75], [-0.4, -3.75]].forEach(([x, z], i) => {
    const p = malha(pilarConico(1.5, 0.5, 3.05, 0.34), mat.concretoClaro);
    p.position.set(x, 0.3, z);
    parte(p, 0.12 + i * 0.015, 0.2 + i * 0.015, 'y', [x, 0.3, z]);
  });
  unir(mat.pedra, [[-7.2, -3.4, 0.3, 3.35, -3.6, 2.6]], 0.17, 0.27, 'y', [-7.2, 0.3, -3.6]);
  unir(mat.concreto, [[-3.4, 2, 0.3, 3.35, -3.6, -3.4]], 0.19, 0.28, 'y', [-3.4, 0.3, -3.6]);

  /* escoras: sustentam a laje e depois somem */
  const escoras = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    const x = 7 + i * 1.32, z = -3.4 + j * 2.1;
    const dentro = x > x0 && z > z0 && z < z1;
    escoras.push([x, dentro ? fundo : 0.2, z, 0, [1, 3.35 - (dentro ? fundo : 0.2), 1]]);
  }
  const pecaEscora = juntar([geoCaixa(0.075, 1, 0.075).translate(0, 0.5, 0), geoCaixa(0.4, 0.012, 0.4).translate(0, 0.006, 0), geoCaixa(0.5, 0.035, 0.12).translate(0, 0.982, 0)]);
  parte(copias(pecaEscora, mat.ipe, escoras), 0.22, 0.28, 'escora', [0, fundo, 0]);

  /* laje em balanço, escada, volume superior e cobertura */
  bloco(mat.concreto, [-7.5, 12.5, 3.35, 3.75, -4, 3.4], 0.25, 0.41, 'x');
  const degraus = 17, alt = 3.45 / degraus;
  for (let i = 0; i < degraus; i++) {
    const x = -1.6 - i * 0.28, y = 0.3 + alt * (i + 1);
    bloco(mat.concretoClaro, [x - 0.31, x, y - 0.075, y, 3.5, 4.7], 0.36 + i * 0.006, 0.39 + i * 0.006, 'y');
  }
  bloco(mat.concretoClaro, [-7.6, -6.35, 3.6, 3.75, 3.4, 4.7], 0.45, 0.48, 'y');
  // viga da escada e guarda-corpo
  const comp = Math.hypot(4.8, 3.45), viga = malha(geoCaixa(comp, 0.26, 0.09), mat.metal);
  viga.position.set(-3.95, 1.86, 4.1); viga.rotation.z = -Math.atan2(3.45, 4.8);
  parte(viga, 0.345, 0.38, 'escala', [-1.6, 0.3, 4.1]);
  const barras = [];
  for (let i = 0; i < degraus; i += 2) barras.push([-1.75 - i * 0.28, 0.3 + alt * (i + 1), 4.66, 0, 1]);
  barras.push([-6.5, 3.75, 4.66], [-7.55, 3.75, 4.66], [-7.55, 3.75, 3.5]);
  parte(copias(geoCaixa(0.022, 0.95, 0.022).translate(0, 0.475, 0), mat.metal, barras), 0.5, 0.53, 'y', [0, 0.3, 0]);
  const corrimao = malha(geoCaixa(comp, 0.04, 0.04), mat.metal);
  corrimao.position.set(-3.95, 3.0, 4.66); corrimao.rotation.z = viga.rotation.z;
  parte(corrimao, 0.52, 0.55, 'escala', [-3.95, 3.0, 4.66]);
  unir(mat.metal, [[-7.57, -6.3, 4.68, 4.72, 4.64, 4.68], [-7.57, -7.53, 4.68, 4.72, 3.4, 4.68]], 0.53, 0.55, 'escala', [-7, 4.7, 4]);

  unir(mat.concreto, [[-7.5, 12.2, 3.75, 6.75, -4, -3.8], [-7.5, -7.2, 3.75, 6.75, -3.8, 3.1]], 0.4, 0.5, 'y', [0, 3.75, 0]);
  unir(mat.reboco, [[-2, -1.85, 3.75, 6.7, -3.8, 2.2], [4, 4.15, 3.75, 6.7, -3.8, 2.2], [-7.2, 12.1, 6.62, 6.74, -3.8, 2.3]], 0.44, 0.52, 'y', [0, 3.75, 0]);
  unir(mat.madeira, [[-7.2, 12.2, 3.75, 3.79, -3.8, 2.4]], 0.44, 0.52, 'x', [-7.2, 3.75, 0]);
  bloco(mat.concreto, [-8, 13.1, 6.75, 7.1, -4.3, 3.9], 0.47, 0.59, 'x');
  unir(mat.concreto, [[-0.6, -0.2, 7.1, 7.65, -4.3, 3.9], [5.3, 5.7, 7.1, 7.65, -4.3, 3.9]], 0.56, 0.62, 'z', [0, 7.1, -4.3]);
  unir(mat.metal, [[1.2, 3.6, 7.1, 7.32, -2.4, -0.6]], 0.58, 0.62, 'y', [0, 7.1, 0]);
  unir(mat.grama, [[-7.4, -1.2, 7.1, 7.2, -3.7, 3.3], [6.3, 12.5, 7.1, 7.2, -3.7, 3.3]], 0.58, 0.62, 'y', [0, 7.1, 0]);

  /* caixilhos e vidro */
  const quadro = (px0, px1, y0, y1, z, passo) => {
    const s = [[px0, px1, y0, y0 + 0.06, z - 0.03, z + 0.03], [px0, px1, y1 - 0.06, y1, z - 0.03, z + 0.03]];
    const n = Math.round((px1 - px0) / passo);
    for (let i = 0; i <= n; i++) { const x = px0 + ((px1 - px0) * i) / n; s.push([x - 0.025, x + 0.025, y0, y1, z - 0.035, z + 0.035]); }
    return s;
  };
  const quadroZ = (pz0, pz1, y0, y1, x, passo) => quadro(pz0, pz1, y0, y1, x, passo).map(([a, b, c, d, e, f]) => [e, f, c, d, a, b]);
  unir(mat.metal, [...quadro(-3.4, 5.6, 0.3, 3.35, 2.2, 1.8), ...quadro(2, 5.6, 0.3, 3.35, -3.4, 1.8), ...quadroZ(-3.4, 2.2, 0.3, 3.35, 5.6, 1.87)], 0.57, 0.63, 'y', [0, 0.3, 0]);
  unir(mat.metal, [...quadro(-7.2, 12.2, 3.77, 6.7, 2.4, 1.94), ...quadroZ(-3.8, 2.4, 3.77, 6.7, 12.2, 2.07)], 0.58, 0.64, 'y', [0, 3.75, 0]);
  for (let i = 0; i < 5; i++) bloco(mat.vidro, [-3.4 + i * 1.8, -1.6 + i * 1.8, 0.33, 3.32, 2.19, 2.2], 0.61 + i * 0.01, 0.65 + i * 0.01, 'y', false);
  bloco(mat.vidro, [5.6, 5.61, 0.33, 3.32, -3.4, 2.2], 0.63, 0.68, 'y', false);
  bloco(mat.vidro, [2, 5.6, 0.33, 3.32, -3.4, -3.39], 0.63, 0.68, 'y', false);
  for (let i = 0; i < 5; i++) bloco(mat.vidro, [-7.2 + i * 3.88, -3.32 + i * 3.88, 3.8, 6.7, 2.39, 2.4], 0.62 + i * 0.01, 0.67 + i * 0.01, 'y', false);
  bloco(mat.vidro, [12.2, 12.21, 3.8, 6.7, -3.8, 2.4], 0.65, 0.7, 'y', false);
  // guarda-corpo do balcão
  unir(mat.vidro, [[3.5, 12.4, 3.8, 4.75, 3.3, 3.315], [12.4, 12.415, 3.8, 4.75, 2.4, 3.3]], 0.66, 0.71, 'y', [0, 3.75, 0], false);
  unir(mat.metal, [[3.5, 12.43, 4.75, 4.785, 3.28, 3.33], [12.38, 12.43, 4.75, 4.785, 2.4, 3.3]], 0.67, 0.72, 'x', [3.5, 4.75, 0]);

  /* ripado de madeira: painéis de correr */
  const ripas = [];
  for (let x = -6.1; x < 3.35; x += 0.17) if (!(x > -1.5 && x < 0.7)) ripas.push(x);
  const geoRipa = geoCaixa(0.05, 2.96, 0.19).translate(0, 1.48, 0);
  const trechos = 8, porTrecho = Math.ceil(ripas.length / trechos);
  for (let k = 0; k < trechos; k++) {
    const lote = ripas.slice(k * porTrecho, (k + 1) * porTrecho).map((x) => [x, 3.77, 3.05]);
    if (lote.length) parte(copias(geoRipa, mat.ripa, lote), 0.67 + k * 0.012, 0.71 + k * 0.012, 'y', [0, 3.77, 3.05]);
  }

  /* mobília: térreo */
  const movel = (m, caixas, t0, origem) => unir(m, caixas, t0, t0 + 0.045, 'escala', origem);
  movel(mat.tecidoClaro, [[-2.3, 1.6, 0.3, 0.325, -1.9, 1.5]], 0.68, [-0.4, 0.3, 0]);
  movel(mat.tecidoEscuro, [[-2.4, 0.9, 0.42, 0.72, -2.2, -1.25], [-2.4, 0.9, 0.7, 1.1, -2.35, -2.05], [-2.4, -1.5, 0.42, 0.72, -1.25, 0.3]], 0.69, [-1, 0.3, -1.5]);
  movel(mat.madeira, [[-0.9, 0.6, 0.55, 0.62, -0.5, 0.5], [-0.8, -0.7, 0.3, 0.55, -0.4, 0.4], [0.4, 0.5, 0.3, 0.55, -0.4, 0.4]], 0.7, [0, 0.3, 0]);
  movel(mat.ipe, [[1.35, 2.15, 0.5, 0.72, -0.6, 0.2], [2.05, 2.25, 0.5, 1.15, -0.6, 0.2]], 0.71, [1.8, 0.3, -0.2]);
  movel(mat.madeira, [[3.1, 5.1, 1.0, 1.06, -1.7, 0.7], [3.9, 4.3, 0.3, 1.0, -1.2, 0.2]], 0.7, [4.1, 0.3, -0.5]);
  const cadeira = juntar([caixaEm(-0.22, 0.22, 0.42, 0.47, -0.22, 0.22), caixaEm(-0.22, -0.18, 0.42, 0.88, -0.22, 0.22), ...[[-0.2, -0.2], [0.18, -0.2], [-0.2, 0.18], [0.18, 0.18]].map(([a, b]) => caixaEm(a, a + 0.03, 0, 0.42, b, b + 0.03))]);
  parte(copias(cadeira, mat.metal, [-1.25, -0.5, 0.25].flatMap((z) => [[2.8, 0.3, z, 0], [5.38, 0.3, z, Math.PI]])), 0.72, 0.76, 'escala', [4.1, 0.3, -0.5]);
  movel(mat.madeira, [[-3.3, -2.9, 0.3, 2.9, -3.3, -0.6]], 0.69, [-3.1, 0.3, -2]);
  movel(mat.papel, [[-1.6, 0.4, 1.5, 2.7, -3.39, -3.35]], 0.73, [-0.6, 2, -3.4]);
  movel(mat.ipe, [[-1.2, -0.4, 1.7, 2.5, -3.35, -3.34]], 0.74, [-0.8, 2, -3.4]);
  // porta principal na parede de pedra
  bloco(mat.madeira, [-5.6, -4.4, 0.3, 2.75, 2.6, 2.66], 0.62, 0.66, 'y');

  /* mobília: superior */
  movel(mat.tecidoClaro, [[7.4, 9.6, 4.05, 4.4, -3.2, -1.1]], 0.7, [8.5, 3.79, -2]);
  movel(mat.madeira, [[7.1, 9.9, 3.79, 4.05, -3.7, -1], [7.1, 9.9, 3.79, 5.0, -3.78, -3.68]], 0.7, [8.5, 3.79, -2]);
  movel(mat.ipe, [[7.4, 9.6, 4.4, 4.43, -1.9, -1.1]], 0.72, [8.5, 4.3, -1.5]);
  movel(mat.madeira, [[4.3, 4.8, 3.79, 6.3, -3.6, 0.4]], 0.7, [4.5, 3.79, -2]);
  movel(mat.madeira, [[-1.2, 1.4, 4.5, 4.56, -3.5, -2.8], [-1.2, -1.1, 3.79, 4.5, -3.5, -2.8], [1.3, 1.4, 3.79, 4.5, -3.5, -2.8]], 0.71, [0, 3.79, -3]);
  movel(mat.papel, [[-6.4, -4.4, 4.05, 4.35, -3.2, -1.2]], 0.71, [-5.4, 3.79, -2]);

  /* luminárias: acendem com o cair da tarde */
  const lamp = (caixas, t0) => { const l = unir(mat.lampada, caixas, t0, t0 + 0.03, 'escala', [caixas[0][0], caixas[0][3], caixas[0][4]], false); l.receiveShadow = false; return l; };
  lamp([[3.95, 4.25, 2.05, 2.25, -1.5, 0.5]], 0.74);
  lamp([[-3.2, 5.2, 3.3, 3.34, -3.2, -3.12]], 0.75);
  lamp([[-7, -2.2, 6.56, 6.61, 1.4, 1.5], [-1.6, 3.8, 6.56, 6.61, 1.4, 1.5], [4.4, 12, 6.56, 6.61, 1.4, 1.5]], 0.75);
  lamp([[6.6, 6.85, 4.4, 4.7, -3.4, -3.15], [10.1, 10.35, 4.4, 4.7, -3.4, -3.15]], 0.75);
  lamp([[-7, -3.6, 3.27, 3.34, 2.72, 2.84]], 0.75);

  /* deque */
  const chaise = juntar([caixaEm(0, 1.35, 0.26, 0.36, 0, 0.7), caixaEm(0.05, 0.12, 0, 0.26, 0.05, 0.65), caixaEm(1.2, 1.27, 0, 0.26, 0.05, 0.65), geoCaixa(0.75, 0.09, 0.7).rotateZ(-0.7).translate(-0.24, 0.55, 0.35)]);
  parte(copias(chaise, mat.papel, [[11, 0.22, 6.2, 0.18], [13.2, 0.22, 6.3, 0.05]]), 0.76, 0.8, 'escala', [12.5, 0.22, 6.5]);

  /* jardim */
  const planta = (obj, x, y, z, t0, t1 = t0 + 0.06) => { obj.position.set(x, y, z); return parte(obj, t0, t1, 'escala', [x, y, z]); };
  const ipe = arvore(mat, { altura: 9.2, copa: 1.5, folhas: simples ? 330 : 760, tam: simples ? 0.2 : 0.145, cores: CORES_IPE, semente: 21, abertura: 0.72 });
  ipe.position.set(16.2, 0, -6); grupo.add(ipe);
  [[-12.5, -6.2, 7.6, 4], [-14.5, 3.5, 6.2, 9], [3.2, -12.2, 7, 13], [-4, -13, 8.4, 17], [22.5, -11, 7.4, 28]].forEach(([x, z, h, s]) => {
    const a = arvore(mat, { altura: h, copa: 1.3, folhas: simples ? 180 : 420, tam: simples ? 0.23 : 0.165, semente: s });
    a.position.set(x, 0, z); grupo.add(a);
  });
  const p1 = palmeira(mat, { altura: 9.6 }), p2 = palmeira(mat, { altura: 7.8, semente: 9 });
  planta(p1, -10.2, 0, -7.6, 0.68, 0.76); planta(p2, 9.6, 0, -7.4, 0.7, 0.78);
  const moita = geoMoita(), moitaAlta = geoMoita({ folhas: 22, comp: 1.5, larg: 0.2, curva: 0.6, semente: 8, cores: ['#3f6332', '#55793a', '#2f5230'] });
  const fila = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  parte(copias(moita, mat.folha, [
    ...fila(9, (i) => [-8.1 + i * 0.16 - (i % 3) * 0.35, 0.0, 5.5 + (i % 4) * 0.42, i * 1.7, 0.7 + (i % 3) * 0.2]),
    ...fila(16, (i) => [-6.6 + i * 0.32, 0.0, 5.5 + (i % 2) * 0.5, i * 2.1, 0.6 + (i % 3) * 0.16]),
    ...fila(9, (i) => [-7.2 + i * 0.66, 7.2, 2.9 - (i % 3) * 0.7, i * 2.3, 0.55]),
    ...fila(9, (i) => [6.6 + i * 0.68, 7.2, 2.9 - (i % 3) * 0.7, i * 2.7, 0.55]),
  ]), 0.74, 0.8, 'escala', [0, 0, 0]);
  parte(copias(moitaAlta, mat.folha, [
    ...fila(16, (i) => [-12.4 + i * 1.35, 0, -8.6 + (i % 2) * 0.6, i * 1.9, 0.8 + (i % 3) * 0.18]),
    ...fila(8, (i) => [11.4 + i * 1.15, 0, -8.5 + (i % 2) * 0.7, i * 1.1, 0.85 + (i % 2) * 0.2]),
    ...fila(6, (i) => [19.6 + (i % 2) * 0.8, 0, -3.5 + i * 1.5, i * 1.3, 0.7]),
  ]), 0.72, 0.79, 'escala', [0, 0, 0]);
  const vazios = [[-8.5, 7, -4.6, 5.45], [7, 20.6, -2.1, 8], [-1.3, 2, 5.4, 12.7]];
  grupo.add(gramado(mat, G, simples ? 5000 : 15000, vazios, 8, 0.01));

  return { grupo, partes };
}

/* aplica o andamento da obra: p de 0 a 1 */
const saida = (t) => 1 - Math.pow(1 - t, 3);
export function andamento(partes, p) {
  for (const q of partes) {
    const t = Math.min(1, Math.max(0, (p - q.t0) / (q.t1 - q.t0)));
    let e = saida(t);
    if (q.modo === 'escora') e *= 1 - saida(Math.min(1, Math.max(0, (p - 0.43) / 0.06)));
    q.pivo.visible = e > (q.modo === 'escora' ? 0.05 : 0.001);
    if (!q.pivo.visible) continue;
    const s = q.pivo.scale;
    if (q.modo === 'x') s.set(e, 1, 1);
    else if (q.modo === 'z') s.set(1, 1, e);
    else if (q.modo === 'escala') s.setScalar(e);
    else s.set(1, e, 1);
  }
}
