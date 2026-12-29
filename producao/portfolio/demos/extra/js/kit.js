// Kit de modelagem da Vão Livre: texturas procedurais, materiais, caixas em
// metros, vegetação e linhas de desenho. Nenhum arquivo externo é carregado.
import * as THREE from 'three';

export function sorteio(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const misturar = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, v) => {
  const t = limitar((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* ---------------------------------------------------------------- texturas */

// Ruído de valor que se repete nas bordas, para as texturas emendarem.
function ruido(tam, celulas, r) {
  const g = new Float32Array(celulas * celulas).map(() => r());
  const saida = new Float32Array(tam * tam);
  const passo = celulas / tam;
  for (let y = 0; y < tam; y++) {
    const fy = y * passo, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty);
    const a = (y0 % celulas) * celulas, b = ((y0 + 1) % celulas) * celulas;
    for (let x = 0; x < tam; x++) {
      const fx = x * passo, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * (3 - 2 * tx);
      const c = x0 % celulas, d = (x0 + 1) % celulas;
      const cima = g[a + c] + (g[a + d] - g[a + c]) * sx;
      const baixo = g[b + c] + (g[b + d] - g[b + c]) * sx;
      saida[y * tam + x] = cima + (baixo - cima) * sy;
    }
  }
  return saida;
}

// Recebe uma função (x, y, i) => [cinza 0..1, relevo 0..1] e devolve cor e relevo.
function pintar(tam, funcao, tom) {
  const cor = document.createElement('canvas');
  const relevo = document.createElement('canvas');
  cor.width = cor.height = relevo.width = relevo.height = tam;
  const cc = cor.getContext('2d'), cr = relevo.getContext('2d');
  const ic = cc.createImageData(tam, tam), ir = cr.createImageData(tam, tam);
  for (let y = 0, i = 0; y < tam; y++) {
    for (let x = 0; x < tam; x++, i++) {
      const [v, h, m = 0] = funcao(x, y, i);
      const c = tom(v, m);
      ic.data[i * 4] = c[0]; ic.data[i * 4 + 1] = c[1]; ic.data[i * 4 + 2] = c[2]; ic.data[i * 4 + 3] = 255;
      ir.data[i * 4] = ir.data[i * 4 + 1] = ir.data[i * 4 + 2] = h * 255; ir.data[i * 4 + 3] = 255;
    }
  }
  cc.putImageData(ic, 0, 0); cr.putImageData(ir, 0, 0);
  return [cor, relevo];
}

function textura(canvas, metros, cor) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / metros, 1 / metros);
  t.anisotropy = 8;
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const cinza = (r, g, b) => (v) => [r * v, g * v, b * v];

function texturaConcreto(r) {
  const tam = 512, n1 = ruido(tam, 6, r), n2 = ruido(tam, 40, r), n3 = ruido(tam, 170, r);
  const tabuas = 15, alt = tam / tabuas;
  const tons = Array.from({ length: tabuas }, () => (r() - 0.5) * 0.1);
  const emendas = Array.from({ length: tabuas }, () => Math.floor(r() * tam));
  return pintar(tam, (x, y, i) => {
    const t = Math.min(tabuas - 1, Math.floor(y / alt)), dy = y - t * alt;
    const junta = dy < 1.6 ? 1 : 0;
    const topo = Math.abs(x - emendas[t]) < 1.2 ? 0.7 : 0;
    const veio = n3[Math.floor(y) * tam + ((x >> 4) % tam)];
    const poro = n3[i] > 0.93 ? 0.09 : 0;
    const v = 0.86 + tons[t] + (n1[i] - 0.5) * 0.2 + (n2[i] - 0.5) * 0.08 + (veio - 0.5) * 0.07 - Math.max(junta, topo) * 0.2 - poro;
    return [v, limitar(0.62 + tons[t] * 1.6 + (veio - 0.5) * 0.16 - Math.max(junta, topo) * 0.45 - poro * 2)];
  }, cinza(212, 212, 208));
}

function texturaPiso(r) {
  const tam = 512, n1 = ruido(tam, 5, r), n2 = ruido(tam, 60, r);
  const tons = Array.from({ length: 4 }, () => (r() - 0.5) * 0.06);
  return pintar(tam, (x, y, i) => {
    const px = x % 256, py = y % 256, j = px < 2 || py < 2 ? 1 : 0;
    const v = 0.92 + tons[(x >> 8) + (y >> 8) * 2] + (n1[i] - 0.5) * 0.1 + (n2[i] - 0.5) * 0.06 - j * 0.28;
    return [v, 0.7 - j * 0.6 + (n2[i] - 0.5) * 0.1];
  }, cinza(205, 206, 202));
}

function texturaMadeira(r) {
  const tam = 512, n1 = ruido(tam, 8, r), n3 = ruido(tam, 128, r);
  const reguas = 8, larg = tam / reguas;
  const tons = Array.from({ length: reguas }, () => (r() - 0.5) * 0.3);
  return pintar(tam, (x, y, i) => {
    const t = Math.floor(y / larg), dy = y - t * larg, j = dy < 2.4 ? 1 : 0;
    const veio = n3[y * tam + ((x >> 3) + t * 31) % tam];
    const v = 0.84 + tons[t] + (n1[i] - 0.5) * 0.14 + (veio - 0.5) * 0.26;
    return [v * (1 - j * 0.65), 0.6 + (veio - 0.5) * 0.2 - j * 0.55, tons[t]];
  }, (v, m) => [168 * v, (128 + m * 22) * v, (96 + m * 30) * v]);
}

// Parede de pedra em filetes, a "canjiquinha".
function texturaPedra(r) {
  const tam = 512, n2 = ruido(tam, 70, r), n1 = ruido(tam, 12, r);
  const mapa = new Float32Array(tam * tam), junta = new Uint8Array(tam * tam);
  let y = 0;
  while (y < tam) {
    let h = 9 + Math.floor(r() * 15);
    if (tam - y - h < 9) h = tam - y;
    let x = 0;
    const desloc = Math.floor(r() * 80);
    while (x < tam) {
      let w = 36 + Math.floor(r() * 90);
      if (tam - x - w < 30) w = tam - x;
      const tom = r();
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
        const k = yy * tam + ((xx + desloc) % tam);
        mapa[k] = tom; junta[k] = yy - y < 2 || xx - x < 2 ? 1 : 0;
      }
      x += w;
    }
    y += h;
  }
  return pintar(tam, (px, py, i) => {
    const v = 0.6 + mapa[i] * 0.4 + (n2[i] - 0.5) * 0.2 + (n1[i] - 0.5) * 0.12;
    return [v * (junta[i] ? 0.35 : 1), junta[i] ? 0 : 0.45 + mapa[i] * 0.5 + (n2[i] - 0.5) * 0.12, mapa[i]];
  }, (v, m) => [(122 + m * 14) * v, (124 + m * 6) * v, 124 * v]);
}

function texturaGrama(r) {
  const tam = 512, n1 = ruido(tam, 7, r), n2 = ruido(tam, 60, r), n3 = ruido(tam, 256, r);
  return pintar(tam, (x, y, i) => {
    const v = 0.72 + (n1[i] - 0.5) * 0.22 + (n2[i] - 0.5) * 0.2 + (n3[i] - 0.5) * 0.4;
    return [v, limitar(n3[i] * 0.7 + n2[i] * 0.3), n1[i]];
  }, (v, m) => [(112 + m * 26) * v, (138 + m * 8) * v, 74 * v]);
}

function texturaPastilha(r) {
  const tam = 256;
  const tons = Array.from({ length: 256 }, () => r());
  return pintar(tam, (x, y) => {
    const j = x % 16 < 1.5 || y % 16 < 1.5 ? 1 : 0, t = tons[(x >> 4) + (y >> 4) * 16];
    return [0.8 + t * 0.22 + j * 0.12, 0.6 - j * 0.4, t];
  }, (v, m) => [(58 + m * 22) * v, (158 + m * 18) * v, (160 + m * 8) * v]);
}

/* --------------------------------------------------------------- materiais */

// Sombra ambiente analítica: escurece a luz do céu dentro da casa e sob a laje.
// Cada volume é uma caixa (mínimo e máximo) com intensidade própria.
export const oclusao = {
  uOclMin: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
  uOclMax: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
  uOclForca: { value: [0, 0, 0] },
  uVento: { value: 0 },
};

function comOclusao(material, extra) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, oclusao);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPosMundo;\nuniform float uVento;')
      .replace('#include <project_vertex>', `
        vec4 posM = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          posM = instanceMatrix * posM;
        #endif
        vPosMundo = (modelMatrix * posM).xyz;
        #include <project_vertex>`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vPosMundo;
        uniform vec3 uOclMin[3];
        uniform vec3 uOclMax[3];
        uniform float uOclForca[3];
        float luzDoCeu(vec3 p) {
          float luz = 1.0;
          for (int i = 0; i < 3; i++) {
            vec3 a = p - uOclMin[i], b = uOclMax[i] - p;
            float d = min(min(a.x, b.x), min(a.z, b.z));
            float dentro = smoothstep(-0.7, 2.6, d) * smoothstep(-0.4, 0.0, a.y) * smoothstep(-0.02, 0.02, b.y);
            luz *= 1.0 - uOclForca[i] * dentro;
          }
          return luz;
        }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        float oclLuz = luzDoCeu(vPosMundo);
        reflectedLight.indirectDiffuse *= oclLuz;
        reflectedLight.indirectSpecular *= oclLuz;`);
    if (extra) extra(s);
  };
  material.customProgramCacheKey = () => (extra ? extra.name : 'padrao');
  return material;
}

function folhagem(s) {
  // A normal aponta para fora da copa nos dois lados da folha: sombra mais macia.
  s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>',
    '#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nnonPerturbedNormal = normal;');
  s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float balanco = max(position.y, 0.0) * 0.006;
    transformed.x += sin(uVento * 1.3 + position.y * 1.7 + position.z) * balanco;
    transformed.z += cos(uVento * 1.1 + position.x * 1.9) * balanco;`);
}

// O gramado termina aos poucos, com contorno irregular.
export const canteiro = { uCanteiro: { value: new THREE.Vector4(-21, 28, -15.5, 16.5) } };
function bordaSolta(s) {
  Object.assign(s.uniforms, canteiro);
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', `#include <common>
      uniform vec4 uCanteiro;
      float gr(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(gr(i), gr(i + vec2(1.0, 0.0)), f.x), mix(gr(i + vec2(0.0, 1.0)), gr(i + 1.0), f.x), f.y); }`)
    .replace('#include <alphatest_fragment>', `
      float ondas = sin(vPosMundo.x * 0.9) * sin(vPosMundo.z * 1.1 + 1.0) * 0.7 + sin(vPosMundo.x * 2.7 + vPosMundo.z * 2.1) * 0.35;
      float margem = min(min(vPosMundo.x - uCanteiro.x, uCanteiro.y - vPosMundo.x), min(vPosMundo.z - uCanteiro.z, uCanteiro.w - vPosMundo.z));
      float falha = gn(vPosMundo.xz * 0.8) * 2.4 + gn(vPosMundo.xz * 3.1) * 1.6 + gn(vPosMundo.xz * 11.0) * 1.6 - 2.8;
      diffuseColor.a *= smoothstep(1.4, 3.0, margem + ondas + falha);`);
}

function vidroFresnel(s) {
  // Sem brilho direto das lâmpadas: o vidro só reflete o céu.
  s.fragmentShader = s.fragmentShader.replace('reflectedLight.indirectSpecular *= oclLuz;',
    'reflectedLight.indirectSpecular *= mix(oclLuz, 1.0, 0.7);\nreflectedLight.directSpecular *= 0.0;').replace('#include <opaque_fragment>', `
    float rasante = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
    diffuseColor.a = mix(diffuseColor.a, 0.82, rasante);
    #include <opaque_fragment>`);
}

export function criarMateriais(semente = 7) {
  const r = sorteio(semente);
  const par = (gerador, metros) => {
    const [cor, relevo] = gerador(r);
    return { map: textura(cor, metros, true), bumpMap: textura(relevo, metros, false) };
  };
  const std = (o, extra) => comOclusao(new THREE.MeshStandardMaterial(o), extra);
  const concreto = par(texturaConcreto, 3);
  const madeira = par(texturaMadeira, 1.1);
  const grama = par(texturaGrama, 5);
  return {
    concreto: std({ ...concreto, bumpScale: 1.3, roughness: 0.86 }),
    concretoClaro: std({ ...concreto, bumpScale: 1, roughness: 0.8, color: 0xffffff, emissive: 0x000000 }),
    piso: std({ ...par(texturaPiso, 2.4), bumpScale: 1.2, roughness: 0.62 }),
    madeira: std({ ...madeira, bumpScale: 1.6, roughness: 0.6 }),
    ripa: std({ color: 0xa67f5c, roughness: 0.66 }),
    pedra: std({ ...par(texturaPedra, 2.2), bumpScale: 5, roughness: 0.92 }),
    grama: std({ ...grama, bumpScale: 5, roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }, bordaSolta),
    pastilha: std({ ...par(texturaPastilha, 0.9), bumpScale: 0.4, roughness: 0.35, emissive: 0x2fb7b4, emissiveIntensity: 0 }),
    terreno: std({ color: 0xc4c8c0, roughness: 1 }),
    metal: std({ color: 0x23282b, roughness: 0.42, metalness: 0.7 }),
    reboco: std({ color: 0xe9e8e3, roughness: 0.92 }),
    tecidoClaro: std({ color: 0xcfd1cb, roughness: 1 }),
    tecidoEscuro: std({ color: 0x4a5457, roughness: 1 }),
    ipe: std({ color: 0xc2126a, roughness: 0.85 }),
    papel: std({ color: 0xf3f2ee, roughness: 0.9 }),
    terra: std({ color: 0x6d5a4d, roughness: 1 }),
    casca: std({ color: 0x5d544d, roughness: 1 }),
    folha: std({ color: 0xffffff, vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }, folhagem),
    vidro: comOclusao(new THREE.MeshStandardMaterial({
      color: 0x9fb4b4, roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.13,
      depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4,
    }), vidroFresnel),
    lampada: new THREE.MeshStandardMaterial({ color: 0xfff3e0, emissive: 0xffc98a, emissiveIntensity: 0 }),
  };
}

/* --------------------------------------------------------------- geometria */

const rUV = sorteio(91);

// Caixa por limites, com UV em metros e origem no canto pedido.
// eixo 'y' cresce da base; 'x' cresce da esquerda; 'z' cresce do fundo.
export function geoCaixa(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    const ou = rUV() * 5, ov = Math.floor(rUV() * 15) * 0.2;
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0] + ou, uv.getY(i) * dims[f][1] + ov);
    }
  }
  return g;
}

// Junta várias geometrias em uma só (posição, normal, uv e cor opcional).
export function juntar(lista) {
  let nv = 0, ni = 0;
  const comCor = lista.some((g) => g.attributes.color);
  for (const g of lista) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
  const cor = comCor ? new Float32Array(nv * 3).fill(1) : null, idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of lista) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array.subarray(0, n * 3), ov * 3);
    nor.set(g.attributes.normal.array.subarray(0, n * 3), ov * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array.subarray(0, n * 2), ov * 2);
    if (cor && g.attributes.color) cor.set(g.attributes.color.array, ov * 3);
    const m = g.index ? g.index.count : n;
    for (let i = 0; i < m; i++) idx[oi + i] = ov + (g.index ? g.index.array[i] : i);
    ov += n; oi += m;
  }
  const saida = new THREE.BufferGeometry();
  saida.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  saida.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  saida.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (cor) saida.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  saida.setIndex(new THREE.BufferAttribute(idx, 1));
  return saida;
}

export function caixaEm(x0, x1, y0, y1, z0, z1) {
  return geoCaixa(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
}

export function malha(geo, material, sombra = true) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = sombra; m.receiveShadow = true;
  return m;
}

// Várias cópias de uma geometria. matrizes: lista de [x, y, z, rotY, escala].
export function copias(geo, material, lista, sombra = true) {
  const m = new THREE.InstancedMesh(geo, material, lista.length);
  const o = new THREE.Object3D();
  lista.forEach(([x, y, z, ry = 0, e = 1], i) => {
    o.position.set(x, y, z); o.rotation.set(0, ry, 0);
    if (Array.isArray(e)) o.scale.set(e[0], e[1], e[2]); else o.scale.setScalar(e);
    o.updateMatrix(); m.setMatrixAt(i, o.matrix);
  });
  m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false;
  return m;
}

/* --------------------------------------------------------------- vegetação */

function galho(a, b, ra, rb) {
  const dir = b.clone().sub(a), sobra = ra * 0.45;
  const g = new THREE.CylinderGeometry(rb, ra, dir.length() + sobra * 2, 8, 1, true); // sobra fecha as emendas
  g.translate(0, dir.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
  return g.translate(a.x, a.y, a.z);
}

// Árvore com tronco ramificado e copa de folhas soltas agrupadas em nuvens.
export function arvore(mat, { altura = 8, copa = 1.35, folhas = 260, tam = 0.24, cores = ['#5f7d3c', '#7f9a4a', '#3f5e33'], semente = 1, abertura = 0.62, niveis = 2 } = {}) {
  const r = sorteio(semente), ramos = [], pontas = [];
  const crescer = (base, dir, comp, raio, nivel) => {
    const meio = base.clone().addScaledVector(dir, comp * 0.5);
    meio.x += (r() - 0.5) * comp * 0.12; meio.z += (r() - 0.5) * comp * 0.12;
    const fim = base.clone().addScaledVector(dir, comp);
    ramos.push(galho(base, meio, raio, raio * 0.85), galho(meio, fim, raio * 0.85, raio * 0.66));
    if (nivel >= niveis) { pontas.push(fim); return; }
    if (nivel > 0) pontas.push(fim.clone());
    const n = nivel === 0 ? 5 : 3, giro = r() * 6.28;
    for (let i = 0; i < n; i++) {
      const ang = giro + (i / n) * 6.28 + (r() - 0.5) * 0.5;
      const d = new THREE.Vector3(Math.cos(ang) * abertura, 0.55 + r() * 0.35, Math.sin(ang) * abertura);
      d.addScaledVector(dir, 0.35).normalize();
      crescer(fim, d, comp * (0.62 + r() * 0.16), raio * 0.58, nivel + 1);
    }
  };
  crescer(new THREE.Vector3(), new THREE.Vector3((r() - 0.5) * 0.12, 1, (r() - 0.5) * 0.12).normalize(), altura * 0.4, altura * 0.022, 0);

  const total = pontas.length * folhas, pos = [], nor = [], cor = [], idx = [];
  const paleta = cores.map((c) => new THREE.Color(c)), c = new THREE.Color();
  const p = new THREE.Vector3(), n = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), centro = new THREE.Vector3();
  pontas.forEach((q) => centro.add(q)); centro.divideScalar(pontas.length);
  for (let i = 0; i < total; i++) {
    const ponta = pontas[i % pontas.length];
    n.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    const raio = copa * (0.55 + 0.45 * Math.sqrt(r()));
    p.copy(ponta).addScaledVector(n, raio); p.y = ponta.y + n.y * raio * 0.72;
    u.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); v.crossVectors(u, n).normalize(); u.crossVectors(v, n).addScaledVector(n, (r() - 0.5)).normalize();
    const e = tam * (0.6 + r() * 0.8), b = pos.length / 3;
    const fora = p.clone().sub(centro).normalize().multiplyScalar(0.55).add(n).normalize();
    c.copy(paleta[Math.floor(r() * paleta.length)]).multiplyScalar(0.72 + r() * 0.4 + n.y * 0.14);
    [[-e, 0], [0, -e * 0.55], [e, 0], [0, e * 0.55]].forEach(([a, k]) => {
      pos.push(p.x + u.x * a + v.x * k, p.y + u.y * a + v.y * k, p.z + u.z * a + v.z * k);
      nor.push(fora.x, fora.y, fora.z); cor.push(c.r, c.g, c.b);
    });
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const copaGeo = new THREE.BufferGeometry();
  copaGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  copaGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  copaGeo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  copaGeo.setIndex(idx);
  const grupo = new THREE.Group();
  grupo.add(malha(juntar(ramos), mat.casca), malha(copaGeo, mat.folha));
  return grupo;
}

export const CORES_IPE = ['#d61a78', '#e8489a', '#b30f63', '#f07ab4'];

// Tira curva de folha: usada em palmeira, moita e capim.
function tiraFolha(comp, larg, curva, partes, cor, ponta = 1) {
  const pos = [], nor = [], cores = [], idx = [], c = new THREE.Color(cor);
  for (let i = 0; i <= partes; i++) {
    const t = i / partes, x = comp * t * (1 - curva * 0.25 * t), y = comp * (0.62 * t - curva * t * t);
    const w = larg * Math.sin(Math.PI * (0.12 + 0.88 * t ** 0.8)) * ponta;
    const ny = 1, f = 0.7 + t * 0.5;
    pos.push(x, y, -w, x, y - w * 0.12, w); nor.push(-0.3, ny, -0.25, -0.3, ny, 0.25);
    cores.push(c.r * f, c.g * f, c.b * f, c.r * f, c.g * f, c.b * f);
    if (i) { const b = (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  g.setIndex(idx);
  return g;
}

export function geoMoita({ folhas = 16, comp = 0.9, larg = 0.13, curva = 0.75, cores = ['#5d7a3a', '#47662f', '#7c964c'], semente = 3 } = {}) {
  const r = sorteio(semente), lista = [];
  for (let i = 0; i < folhas; i++) {
    const g = tiraFolha(comp * (0.65 + r() * 0.5), larg, curva * (0.6 + r() * 0.8), 5, cores[i % cores.length]);
    lista.push(g.rotateZ(0.2 + r() * 0.5).rotateY((i / folhas) * 6.28 * 2.4 + r()));
  }
  return juntar(lista);
}

export function palmeira(mat, { altura = 9, semente = 5 } = {}) {
  const r = sorteio(semente), grupo = new THREE.Group(), folhas = [];
  const pts = Array.from({ length: 6 }, (_, i) => new THREE.Vector3(Math.sin(i * 0.5) * 0.25, (altura * i) / 5, 0));
  const tronco = pts.slice(1).map((p, i) => galho(pts[i], p, 0.2 - i * 0.014, 0.19 - i * 0.014));
  for (let i = 0; i < 17; i++) {
    const ang = i * 2.399, inc = 0.75 - (i / 17) * 0.95;
    const nerv = 2.7 + r() * 0.5;
    for (let k = 0; k < 20; k++) {
      const t = 0.12 + (k / 20) * 0.88, lado = k % 2 ? 1 : -1;
      const f = tiraFolha(0.85 * Math.sin(Math.PI * (0.15 + t * 0.8)), 0.05, 0.55, 2, k % 3 ? '#557436' : '#6f8d45');
      f.rotateY(lado * 1.0).translate(nerv * t, nerv * (0.35 * t - 0.62 * t * t), 0);
      folhas.push(f.rotateZ(inc).rotateY(ang).translate(pts[5].x, altura, 0));
    }
  }
  grupo.add(malha(juntar(tronco), mat.casca), malha(juntar(folhas), mat.folha));
  return grupo;
}

// Lâminas de grama instanciadas dentro de uma área, evitando os vazios dados.
export function gramado(mat, area, quantidade, vazios = [], semente = 8, alturaBase = 0.09) {
  const r = sorteio(semente), lista = [];
  const lamina = juntar([0, 1, 2].map((i) => tiraFolha(0.3, 0.018, 0.5, 2, ['#7f9648', '#5f7d3a', '#8ea354'][i]).rotateZ(0.6).rotateY(i * 2.1)));
  let guarda = 0;
  while (lista.length < quantidade && guarda++ < quantidade * 6) {
    const x = misturar(area[0], area[1], r()), z = misturar(area[2], area[3], r());
    if (vazios.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue;
    const margem = Math.min(x - area[0], area[1] - x, z - area[2], area[3] - z);
    if (r() * 4.5 > margem) continue;
    lista.push([x, alturaBase, z, r() * 6.28, (0.45 + r() * 0.7) * Math.min(1, 0.4 + margem * 0.16)]);
  }
  return copias(lamina, mat.folha, lista, false);
}

/* ------------------------------------------------------- linhas de desenho */

// Arestas de caixas como traço de espessura constante na tela.
// uAltura achata o desenho no chão (planta) ou levanta (perspectiva).
export function linhasDeCaixas(caixas, corTinta) {
  const a = [], b = [], t = [];
  caixas.forEach((c, i) => {
    const [x0, x1, y0, y1, z0, z1] = c, fase = i / caixas.length;
    const P = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i0, i1]) => {
      a.push(...P[i0]); b.push(...P[i1]); t.push(fase);
    });
  });
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aIni', new THREE.InstancedBufferAttribute(new Float32Array(a), 3));
  g.setAttribute('aFim', new THREE.InstancedBufferAttribute(new Float32Array(b), 3));
  g.setAttribute('aFase', new THREE.InstancedBufferAttribute(new Float32Array(t), 1));
  g.instanceCount = t.length;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      uTela: { value: new THREE.Vector2(1, 1) }, uLargura: { value: 1.6 }, uCor: { value: new THREE.Color(corTinta) },
      uTraco: { value: 0 }, uAltura: { value: 0 }, uOpaco: { value: 1 },
    },
    vertexShader: `
      attribute vec3 aIni, aFim; attribute float aFase;
      uniform vec2 uTela; uniform float uLargura, uTraco, uAltura;
      varying float vPos; varying float vLim;
      void main() {
        vec3 i = aIni, f = aFim; i.y = 0.04 + i.y * uAltura; f.y = 0.04 + f.y * uAltura;
        vec4 ci = projectionMatrix * modelViewMatrix * vec4(i, 1.0);
        vec4 cf = projectionMatrix * modelViewMatrix * vec4(f, 1.0);
        if (ci.w < 0.2 || cf.w < 0.2) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        vec2 si = ci.xy / ci.w * uTela, sf = cf.xy / cf.w * uTela;
        vec2 d = sf - si; float n = length(d); d = n > 0.001 ? d / n : vec2(1.0, 0.0);
        vec4 c = mix(ci, cf, position.x);
        c.xy += vec2(-d.y, d.x) * position.y * uLargura / uTela * c.w;
        c.z -= 0.0004 * c.w;
        gl_Position = c; vPos = position.x; vLim = clamp(uTraco * 1.6 - aFase * 0.6, 0.0, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uCor; uniform float uOpaco; varying float vPos, vLim;
      void main() { if (vPos > vLim) discard; gl_FragColor = vec4(uCor, uOpaco); }`,
  });
  const linha = new THREE.Mesh(g, m);
  linha.frustumCulled = false; linha.renderOrder = 5;
  return linha;
}
