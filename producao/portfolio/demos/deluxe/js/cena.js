// Cena 3D: fitas de corda náutica entram em espiral e se tramam no aro de um balanço.
// Cada corda percorre um caminho próprio (gravado em textura) e desliza por ele no vertex shader.

import * as THREE from 'three';

export const CORES_CORDA = {
  champanhe: { corda: '#b99a6d', almofada: '#e9d8bb' },
  verde: { corda: '#3f5a38', almofada: '#dcc49a' },
  preta: { corda: '#20262f', almofada: '#8d8a88' },
  laranja: { corda: '#cf5210', almofada: '#d8bd92' },
};

const CENTRO = new THREE.Vector3(0, 1.0, 0.1);
const GANCHO = new THREE.Vector3(0, 2.05, 0);
const RAIO = 0.56;
const ACHATA = 0.92;
const INCLINA = -0.3;
const FIOS_POR_LADO = 32;
const AMOSTRAS = 160;
const PHI_ARO = THREE.MathUtils.degToRad(97);
const PHI_FUNDO = THREE.MathUtils.degToRad(10.5);

const suave = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mistura = (a, b, t) => a + (b - a) * t;

/* ---------- Caminhos da trama ---------- */

// Ponto na casca do ninho. phi é medido a partir do fundo.
function pontoCasca(phi, theta, raio, alvo = new THREE.Vector3()) {
  return alvo.set(
    raio * Math.sin(phi) * Math.cos(theta),
    raio * Math.sin(phi) * Math.sin(theta),
    -raio * ACHATA * Math.cos(phi),
  );
}

// Loxodromias nos dois sentidos, com a corda passando por cima e por baixo a cada cruzamento.
function criarMapaDeCaminhos() {
  const total = FIOS_POR_LADO * 2;
  const dados = new Float32Array(AMOSTRAS * total * 4);
  const giro = new THREE.Euler(INCLINA, 0, 0);
  const abertura = 0.8;
  const logTan = (phi) => Math.log(Math.tan(phi / 2));
  const fino = 900;

  for (let fio = 0; fio < total; fio++) {
    const lado = fio < FIOS_POR_LADO ? 1 : -1;
    const base = ((fio % FIOS_POR_LADO) / FIOS_POR_LADO) * Math.PI * 2;
    const pontos = [];
    const comprimentos = [0];
    for (let k = 0; k <= fino; k++) {
      const phi = mistura(PHI_ARO, PHI_FUNDO, k / fino);
      const delta = abertura * (logTan(PHI_ARO) - logTan(phi));
      const cruzamento = (delta * FIOS_POR_LADO) / Math.PI;
      const relevo = lado * 0.0105 * Math.cos(Math.PI * cruzamento);
      pontos.push(pontoCasca(phi, base + lado * delta, RAIO + relevo));
      if (k) comprimentos.push(comprimentos[k - 1] + pontos[k].distanceTo(pontos[k - 1]));
    }
    let j = 0;
    const p = new THREE.Vector3();
    for (let s = 0; s < AMOSTRAS; s++) {
      const alvo = (s / (AMOSTRAS - 1)) * comprimentos[fino];
      while (j < fino - 1 && comprimentos[j + 1] < alvo) j++;
      const trecho = comprimentos[j + 1] - comprimentos[j];
      p.lerpVectors(pontos[j], pontos[j + 1], (alvo - comprimentos[j]) / trecho);
      p.applyEuler(giro).add(CENTRO);
      dados.set([p.x, p.y, p.z, 1], (fio * AMOSTRAS + s) * 4);
    }
  }
  const textura = new THREE.DataTexture(dados, AMOSTRAS, total, THREE.RGBAFormat, THREE.FloatType);
  textura.needsUpdate = true;
  return textura;
}

/* ---------- Cordas ---------- */

const GLSL_CORDA = /* glsl */ `
  attribute vec4 aFio; // indice, fita, posicao na fita, atraso
  attribute vec2 aTubo; // comprimento 0..1, angulo
  uniform highp sampler2D uMapa;
  uniform float uTempo, uTrama, uEntrada, uGrossura;
  varying vec2 vTubo;
  varying float vAltura;
  varying vec3 vTangente;

  const vec3 CENTRO = vec3(${CENTRO.x.toFixed(2)}, ${CENTRO.y.toFixed(2)}, ${CENTRO.z.toFixed(2)});

  vec3 amostra(float u) {
    float x = clamp(u, 0.0, 1.0) * ${(AMOSTRAS - 1).toFixed(1)};
    int a = min(int(floor(x)), ${AMOSTRAS - 2});
    int fio = int(aFio.x + 0.5);
    vec3 p = texelFetch(uMapa, ivec2(a, fio), 0).xyz;
    vec3 q = texelFetch(uMapa, ivec2(a + 1, fio), 0).xyz;
    return mix(p, q, x - float(a));
  }

  // Fitas largas que giram em volta do ninho, torcidas como o simbolo da marca.
  vec3 fita(float d) {
    float s = aFio.y;
    float sentido = s < 1.5 ? 1.0 : -1.0;
    float a = 0.6 + s * 1.62 - sentido * d * 0.98 + sin(uTempo * 0.22 + s) * 0.12;
    float r = 0.62 + 0.3 * d;
    float sobe = s < 0.5 ? 0.34 : s < 1.5 ? -0.02 : s < 2.5 ? 0.42 : 0.16;
    float y = sobe * d + 0.3 * sin(d * 1.25 + s * 1.9 + uTempo * 0.35);
    vec3 fora = vec3(cos(a), 0.0, sin(a));
    float torce = d * 1.35 + s * 1.3 + sin(uTempo * 0.3 + d * 0.8) * 0.45;
    vec3 largura = vec3(0.0, 1.0, 0.0) * cos(torce) + fora * sin(torce);
    return CENTRO + fora * r + vec3(0.0, y, 0.0) + largura * aFio.z * 0.42;
  }

  vec3 caminho(float u) {
    if (u >= 0.0) return amostra(u);
    vec3 p0 = amostra(0.0);
    vec3 t0 = normalize(amostra(0.02) - p0);
    float d = -u * 3.2;
    vec3 saida = p0 - t0 * 0.4 * (1.0 - exp(-d / 0.4));
    return mix(saida, fita(d), smoothstep(0.02, 1.35, d));
  }

  vec3 cordaNormal;
  vec3 cordaPonto() {
    float avanco = clamp((uTrama * 1.75 - aFio.w) / 1.0, 0.0, 1.0);
    avanco = avanco * avanco * (3.0 - 2.0 * avanco);
    float u = aTubo.x - (1.0 - avanco) * 1.3 - (1.0 - uEntrada) * 1.5;
    vec3 c = caminho(u);
    vec3 t = normalize(caminho(u + 0.006) - caminho(u - 0.006));
    vec3 ref = normalize(c - CENTRO + vec3(0.003, 0.007, 0.002));
    vec3 n = normalize(ref - t * dot(ref, t));
    vec3 b = cross(t, n);
    float ponta = smoothstep(0.0, 0.008, aTubo.x) * smoothstep(0.0, 0.008, 1.0 - aTubo.x);
    cordaNormal = n * cos(aTubo.y) + b * sin(aTubo.y);
    vTubo = aTubo;
    vTangente = normalMatrix * t;
    vec3 p = c + cordaNormal * uGrossura * ponta;
    vAltura = p.y;
    return p;
  }
`;

const GLSL_COR = /* glsl */ `
  uniform vec3 uCorA, uCorB;
  uniform float uOnda;
  vec3 corDaCorda(float altura) {
    return mix(uCorA, uCorB, smoothstep(0.0, 0.14, uOnda * 2.6 - altura));
  }
`;

function criarCordas(uniformes, leve) {
  const segmentos = leve ? 110 : 170;
  const lados = leve ? 5 : 7;
  const geo = new THREE.InstancedBufferGeometry();
  const tubo = [];
  const indices = [];
  for (let i = 0; i <= segmentos; i++) {
    for (let j = 0; j <= lados; j++) tubo.push(i / segmentos, (j / lados) * Math.PI * 2);
  }
  const w = lados + 1;
  for (let i = 0; i < segmentos; i++) {
    for (let j = 0; j < lados; j++) {
      const a = i * w + j;
      indices.push(a, a + 1, a + w, a + w, a + 1, a + w + 1);
    }
  }
  const total = FIOS_POR_LADO * 2;
  const fio = new Float32Array(total * 4);
  const meia = FIOS_POR_LADO / 2;
  for (let i = 0; i < total; i++) {
    const faixa = Math.floor(i / meia);
    const naFaixa = (i % meia) / (meia - 1);
    const atraso = [0, 0.16, 0.36, 0.5][faixa] + naFaixa * 0.25;
    fio.set([i, faixa, naFaixa - 0.5, atraso], i * 4);
  }
  const vazio = new Float32Array((tubo.length / 2) * 3);
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.BufferAttribute(vazio, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(vazio.slice().fill(0.5), 3));
  geo.setAttribute('aTubo', new THREE.Float32BufferAttribute(tubo, 2));
  geo.setAttribute('aFio', new THREE.InstancedBufferAttribute(fio, 4));
  geo.instanceCount = total;

  const material = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0 });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformes);
    s.vertexShader = GLSL_CORDA + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 pontoFio = cordaPonto();\nvec3 objectNormal = cordaNormal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = pontoFio;');
    s.fragmentShader = `varying vec2 vTubo; varying float vAltura; varying vec3 vTangente;\n${GLSL_COR}${s.fragmentShader}`
      .replace('#include <color_fragment>', /* glsl */ `
        diffuseColor.rgb = corDaCorda(vAltura);
        float torcao = vTubo.x * 420.0 + vTubo.y * 2.0;
        float nitidez = 1.0 - smoothstep(0.6, 2.4, fwidth(torcao));
        diffuseColor.rgb *= mix(0.9, 0.72 + 0.36 * (0.5 + 0.5 * sin(torcao)), nitidez);
      `)
      .replace('#include <normal_fragment_maps>', /* glsl */ `
        #include <normal_fragment_maps>
        normal = normalize(normal + normalize(vTangente) * cos(torcao) * 0.38 * nitidez);
      `);
  };
  const profundidade = new THREE.MeshDepthMaterial();
  profundidade.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformes);
    s.vertexShader = (GLSL_CORDA + s.vertexShader)
      .replace('#include <begin_vertex>', 'vec3 transformed = cordaPonto();');
  };
  const malha = new THREE.Mesh(geo, material);
  malha.customDepthMaterial = profundidade;
  malha.frustumCulled = false;
  malha.castShadow = malha.receiveShadow = true;
  return malha;
}

/* ---------- Aro, almofadas, suporte ---------- */

// Material que acompanha a troca de cor das cordas.
function materialCorda(uniformes, extra = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.8, ...extra });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformes);
    s.vertexShader = `varying float vAltura;\n${s.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAltura = (modelMatrix * vec4(position, 1.0)).y;');
    s.fragmentShader = `varying float vAltura;\n${GLSL_COR}${s.fragmentShader}`
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= corDaCorda(vAltura);');
  };
  return m;
}

// Une as normais da primeira e da última coluna, para a emenda não aparecer na luz.
function fecharEmenda(geo, colunas, linhas) {
  const n = geo.attributes.normal;
  for (let i = 0; i <= linhas; i++) {
    const a = i * (colunas + 1);
    const b = a + colunas;
    const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z);
    n.setXYZ(b, v.x, v.y, v.z);
  }
}

// Aro enrolado por uma corda contínua: o relevo helicoidal é esculpido na malha.
function criarAro(uniformes, leve) {
  const voltas = 96;
  const passos = leve ? 480 : 768;
  const lados = 12;
  const raioAro = RAIO * Math.sin(PHI_ARO);
  const pos = [];
  const cor = [];
  const idx = [];
  for (let i = 0; i <= passos; i++) {
    const a = (i / passos) * Math.PI * 2 + Math.PI / 2;
    for (let j = 0; j <= lados; j++) {
      const b = (j / lados) * Math.PI * 2;
      const gomo = Math.abs(Math.sin((i / passos) * voltas * Math.PI + b * 0.5));
      const r = 0.021 + 0.0085 * Math.sqrt(gomo);
      const luz = 0.5 + 0.5 * gomo;
      pos.push(Math.cos(a) * (raioAro + r * Math.cos(b)), Math.sin(a) * (raioAro + r * Math.cos(b)), r * Math.sin(b));
      cor.push(luz, luz, luz);
    }
  }
  for (let i = 0; i < passos; i++) {
    for (let j = 0; j < lados; j++) {
      const a = i * (lados + 1) + j;
      idx.push(a, a + lados + 1, a + 1, a + 1, a + lados + 1, a + lados + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  fecharEmenda(geo, lados, passos);
  const aro = new THREE.Mesh(geo, materialCorda(uniformes, { vertexColors: true }));
  aro.userData.indices = idx.length;
  aro.userData.fatia = lados * 6;
  return aro;
}

// Fecho do fundo: a mesma corda enrolada em caracol.
function criarFundo(uniformes) {
  const grossura = 0.0105;
  const pontos = [];
  const voltas = (RAIO * Math.sin(PHI_FUNDO)) / (grossura * 1.85);
  for (let i = 0; i <= 260; i++) {
    const t = i / 260;
    const a = Math.sqrt(t) * voltas * Math.PI * 2;
    pontos.push(pontoCasca(PHI_FUNDO * Math.sqrt(t), a, RAIO));
  }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 520, grossura, 7);
  return new THREE.Mesh(geo, materialCorda(uniformes));
}

function geometriaDeGrade(colunas, linhas, funcao) {
  const pos = [];
  const idx = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= linhas; i++) {
    for (let j = 0; j <= colunas; j++) {
      funcao(i / linhas, (j % colunas) / colunas, p);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < linhas; i++) {
    for (let j = 0; j < colunas; j++) {
      const a = i * (colunas + 1) + j;
      idx.push(a, a + 1, a + colunas + 1, a + 1, a + colunas + 2, a + colunas + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  fecharEmenda(geo, colunas, linhas);
  return geo;
}

// Assento em gomos, moldado na curva do ninho.
function criarAssento() {
  const eixo = new THREE.Vector3(0, -Math.sin(0.98), -Math.cos(0.98));
  const u = new THREE.Vector3(1, 0, 0);
  const v = new THREE.Vector3().crossVectors(eixo, u);
  const limite = THREE.MathUtils.degToRad(47);
  return geometriaDeGrade(112, 44, (t, s, p) => {
    const cima = t < 0.5;
    const q = cima ? t * 2 : (1 - t) * 2;
    const b = s * Math.PI * 2;
    const alfa = limite * Math.sin((q * Math.PI) / 2) * (0.96 + 0.04 * Math.cos(b * 7));
    const borda = Math.sqrt(Math.max(0, 1 - Math.sin((q * Math.PI) / 2) ** 5));
    const gomo = Math.abs(Math.cos(b * 3.5));
    const botao = Math.exp(-((q / 0.16) ** 2));
    const vinco = suave(0.05, 0.4, q) * (1 - Math.sqrt(gomo)) * 0.6;
    const altura = 0.185 * borda * (1 - 0.42 * botao - 0.34 * vinco);
    const r = (cima ? RAIO - 0.03 - altura : RAIO - 0.03 - 0.02 * borda);
    p.copy(eixo).multiplyScalar(Math.cos(alfa));
    p.addScaledVector(u, Math.sin(alfa) * Math.cos(b)).addScaledVector(v, Math.sin(alfa) * Math.sin(b));
    p.multiplyScalar(r);
    p.z *= ACHATA;
  });
}

function criarAlmofadaRedonda() {
  return geometriaDeGrade(80, 40, (t, s, p) => {
    const frente = t < 0.5;
    const q = Math.sin((frente ? t * 2 : (1 - t) * 2) * (Math.PI / 2));
    const b = s * Math.PI * 2;
    const prega = 1 - 0.1 * (1 - q) * (0.5 + 0.5 * Math.cos(b * 14)) * suave(0.03, 0.2, q);
    const h = 0.078 * Math.sqrt(Math.max(0, 1 - q ** 3.2)) * prega * (1 - 0.62 * Math.exp(-((q / 0.13) ** 2)));
    p.set(Math.cos(b) * q * 0.235, Math.sin(b) * q * 0.235, frente ? h : -h);
  });
}

function criarSuporte(material) {
  const grupo = new THREE.Group();
  const tubo = (pontos, raio, seg = 90) => {
    const curva = new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const m = new THREE.Mesh(new THREE.TubeGeometry(curva, seg, raio, 12), material);
    m.castShadow = m.receiveShadow = true;
    grupo.add(m);
    for (const extremo of [0, 1]) {
      const tampa = new THREE.Mesh(new THREE.SphereGeometry(raio, 12, 8), material);
      tampa.position.copy(curva.getPoint(extremo));
      grupo.add(tampa);
    }
  };
  tubo([[0, 0.04, -0.62], [0, 0.7, -0.68], [0, 1.4, -0.66], [0, 1.82, -0.5], [0, 2.06, -0.22], [0, 2.1, 0.03]], 0.024);
  tubo([[-0.56, 0.028, 0.62], [-0.55, 0.028, 0.1], [-0.42, 0.028, -0.38], [0, 0.028, -0.62], [0.42, 0.028, -0.38], [0.55, 0.028, 0.1], [0.56, 0.028, 0.62]], 0.026, 120);
  tubo([[0, 0.72, -0.68], [-0.24, 0.36, -0.6], [-0.42, 0.04, -0.38]], 0.012, 30);
  tubo([[0, 0.72, -0.68], [0.24, 0.36, -0.6], [0.42, 0.04, -0.38]], 0.012, 30);
  return grupo;
}

// Mola e mosquetões entre o gancho e o aro.
function criarMola(material) {
  const pontos = [];
  for (let i = 0; i <= 220; i++) {
    const t = i / 220;
    const a = t * Math.PI * 2 * 11;
    pontos.push(new THREE.Vector3(Math.cos(a) * 0.021, 1.95 - t * 0.2, Math.sin(a) * 0.021));
  }
  const grupo = new THREE.Group();
  const parte = (geo, x, y, z, giro = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.rotation.y = giro;
    m.castShadow = true;
    grupo.add(m);
    return m;
  };
  parte(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 420, 0.005, 6), 0, 0, 0);
  const elo = new THREE.TorusGeometry(0.028, 0.0065, 8, 28);
  parte(elo, 0, 2.05, 0, Math.PI / 2).scale.y = 1.5;
  parte(elo, 0, 1.975, 0);
  parte(elo, 0, 1.725, 0).scale.y = 1.4;
  parte(elo, 0, 1.655, 0, Math.PI / 2).scale.y = 1.4;
  parte(elo, 0, 1.59, 0).scale.set(1.25, 1.5, 1.2);
  return grupo;
}

/* ---------- Ambiente ---------- */

function criarParede() {
  const material = new THREE.MeshStandardMaterial({ color: '#e4bd87', roughness: 1, side: THREE.BackSide });
  const piso = new THREE.MeshStandardMaterial({ color: '#e4bd87', roughness: 1 });
  const reboco = (s) => {
    s.vertexShader = `varying vec3 vMundo;\n${s.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMundo = position;');
    s.fragmentShader = `varying vec3 vMundo;
      float h3(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float ruido(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      ${s.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        float reb = ruido(vMundo * 1.7 + 9.0) * 0.55 + ruido(vMundo * vec3(6.0, 4.0, 6.0) + 3.0) * 0.3 + ruido(vMundo * 26.0) * 0.15;
        diffuseColor.rgb *= 0.9 + 0.2 * reb;`);
  };
  material.onBeforeCompile = reboco;
  piso.onBeforeCompile = reboco;

  const perfil = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * (Math.PI / 2);
    perfil.push(new THREE.Vector2(2.1 + Math.sin(a) * 0.9, 0.002 + (1 - Math.cos(a)) * 0.9));
  }
  perfil.push(new THREE.Vector2(3.0, 7));
  const parede = new THREE.Mesh(new THREE.LatheGeometry(perfil, 128), material);
  const chao = new THREE.Mesh(new THREE.CircleGeometry(16, 64).rotateX(-Math.PI / 2), piso);
  parede.receiveShadow = chao.receiveShadow = true;
  const grupo = new THREE.Group();
  grupo.add(parede, chao);
  return grupo;
}

// Folhas fora de quadro. Só a sombra delas aparece.
function criarFolhas() {
  const grupo = new THREE.Group();
  const invisivel = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  const forma = new THREE.Shape();
  forma.moveTo(0, 0);
  forma.quadraticCurveTo(0.035, 0.22, 0, 0.62);
  forma.quadraticCurveTo(-0.035, 0.22, 0, 0);
  const lamina = new THREE.ShapeGeometry(forma, 6);
  for (let f = 0; f < 3; f++) {
    const folha = new THREE.Group();
    const m = new THREE.InstancedMesh(lamina, invisivel, 44);
    const o = new THREE.Object3D();
    for (let i = 0; i < 44; i++) {
      const lado = i % 2 ? 1 : -1;
      const t = Math.floor(i / 2) / 21;
      o.position.set(0, t * 1.35, 0);
      o.rotation.set(0, 0, lado * mistura(1.45, 0.35, t));
      o.scale.setScalar(mistura(0.95, 0.4, t * t));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.castShadow = true;
    m.frustumCulled = false;
    folha.add(m);
    grupo.add(folha);
  }
  return grupo;
}

function criarReflexos(renderer) {
  const s = new THREE.Scene();
  const esfera = new THREE.SphereGeometry(8, 24, 16);
  const cores = [];
  const p = esfera.attributes.position;
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 8;
    c.set(h > 0 ? '#e9b06a' : '#8f5f2e').lerp(new THREE.Color('#b79fa3'), Math.max(0, h));
    cores.push(c.r, c.g, c.b);
  }
  esfera.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  s.add(new THREE.Mesh(esfera, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const sol = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc98a').multiplyScalar(14) }));
  sol.position.set(4.5, 3, 3.5);
  s.add(sol);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const alvo = pmrem.fromScene(s, 0.04);
  pmrem.dispose();
  return alvo.texture;
}

function criarPoeira() {
  const n = 90;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos.set([(Math.random() - 0.5) * 3.6, Math.random() * 2.6, (Math.random() - 0.5) * 3.6], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({
    color: '#fff0cf', size: 0.011, transparent: true, opacity: 0.55, depthWrite: false,
  }));
}

/* ---------- Câmera ---------- */

// p, azimute, altura, distância, mira y, deslocamento horizontal do quadro
const ROTEIRO = [
  [0.0, 0.42, 1.32, 4.55, 1.06, 1],
  [0.28, 1.75, 1.1, 3.9, 1.05, 1],
  [0.52, 2.86, 1.35, 3.1, 1.0, 0.85],
  [0.76, 4.95, 1.5, 3.5, 1.02, 0.85],
  [1.0, 6.62, 1.3, 4.35, 1.07, 1],
];

function lerRoteiro(p) {
  let i = 0;
  while (i < ROTEIRO.length - 2 && p > ROTEIRO[i + 1][0]) i++;
  const a = ROTEIRO[i];
  const b = ROTEIRO[i + 1];
  const ant = ROTEIRO[Math.max(0, i - 1)];
  const seg = ROTEIRO[Math.min(ROTEIRO.length - 1, i + 2)];
  const t = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0])));
  return a.map((_, k) => {
    // Hermite com tangentes por diferença finita, para a órbita não ter quinas.
    const passo = b[0] - a[0];
    const m0 = i ? ((b[k] - ant[k]) / (b[0] - ant[0])) * passo : 0;
    const m1 = i < ROTEIRO.length - 2 ? ((seg[k] - a[k]) / (seg[0] - a[0])) * passo : 0;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b[k] + (t3 - t2) * m1;
  });
}

/* ---------- Montagem ---------- */

export function criarCena(canvas, { reduzido = false, corInicial = 'champanhe' } = {}) {
  const leve = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const cena = new THREE.Scene();
  cena.background = new THREE.Color('#dba963');
  cena.environment = criarReflexos(renderer);
  cena.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);

  const sol = new THREE.DirectionalLight('#ffc385', 4.3);
  const azimuteSol = 0.98;
  sol.position.set(Math.sin(azimuteSol) * 5, 3.15, Math.cos(azimuteSol) * 5);
  sol.target.position.set(0, 0.9, 0);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(leve ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.4, bottom: -2.4, near: 0.5, far: 11 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.006;
  sol.shadow.radius = 2.2;
  cena.add(sol, sol.target, new THREE.HemisphereLight('#b9a3bd', '#b88a63', 1.25));

  const uniformes = {
    uMapa: { value: criarMapaDeCaminhos() },
    uTempo: { value: 0 },
    uTrama: { value: reduzido ? 1 : 0 },
    uEntrada: { value: reduzido ? 1 : 0 },
    uGrossura: { value: 0.0112 },
    uCorA: { value: new THREE.Color(CORES_CORDA[corInicial].corda) },
    uCorB: { value: new THREE.Color(CORES_CORDA[corInicial].corda) },
    uOnda: { value: 1 },
  };

  cena.add(criarParede());
  const folhas = criarFolhas();
  cena.add(folhas);
  const poeira = criarPoeira();
  if (!reduzido) cena.add(poeira);

  const metal = new THREE.MeshStandardMaterial({ color: '#2b2523', roughness: 0.42, metalness: 0.55 });
  const cromo = new THREE.MeshStandardMaterial({ color: '#b9aca0', roughness: 0.28, metalness: 0.95 });
  const suporte = criarSuporte(metal);
  cena.add(suporte);

  // Tudo que balança gira em torno do gancho.
  const pendulo = new THREE.Group();
  pendulo.position.copy(GANCHO);
  const corpo = new THREE.Group();
  corpo.position.copy(GANCHO).negate();
  pendulo.add(corpo);
  cena.add(pendulo);
  corpo.add(criarCordas(uniformes, leve), criarMola(cromo));

  const ninho = new THREE.Group();
  ninho.position.copy(CENTRO);
  ninho.rotation.x = INCLINA;
  corpo.add(ninho);

  const planoAro = -RAIO * ACHATA * Math.cos(PHI_ARO);
  const nucleo = new THREE.Mesh(new THREE.TorusGeometry(RAIO * Math.sin(PHI_ARO), 0.014, 10, 160), metal);
  const aro = criarAro(uniformes, leve);
  const fundo = new THREE.Mesh(new THREE.TorusGeometry(RAIO * Math.sin(PHI_FUNDO), 0.017, 10, 48), materialCorda(uniformes));
  const disco = criarFundo(uniformes);
  nucleo.position.z = aro.position.z = planoAro;
  fundo.position.z = -RAIO * ACHATA * Math.cos(PHI_FUNDO);
  const couro = new THREE.MeshStandardMaterial({ color: CORES_CORDA[corInicial].almofada, roughness: 0.62 });
  const assento = new THREE.Mesh(criarAssento(), couro);
  const encosto = new THREE.Mesh(criarAlmofadaRedonda(), couro);
  encosto.position.set(0, 0.03, -0.29);
  encosto.rotation.x = -0.02;
  for (const m of [nucleo, aro, fundo, disco, assento, encosto]) {
    m.castShadow = m.receiveShadow = true;
    ninho.add(m);
  }
  couro.side = THREE.DoubleSide;

  // Folhas na linha do sol, fora do campo de visão.
  const rumo = sol.position.clone().sub(sol.target.position).normalize();
  const lateral = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), rumo).normalize();
  const acima = new THREE.Vector3().crossVectors(rumo, lateral);
  [[1.55, 1.5, 2.35], [2.15, 0.95, 1.75], [-1.9, 1.75, -2.5]].forEach(([x, y, giro], i) => {
    const f = folhas.children[i];
    f.position.copy(sol.target.position).addScaledVector(rumo, 3).addScaledVector(lateral, x).addScaledVector(acima, y);
    f.lookAt(f.position.clone().add(rumo));
    f.userData.giro = giro;
    f.rotateZ(giro);
    f.userData.base = f.quaternion.clone();
  });

  const estado = {
    alvo: 0, p: reduzido ? 1 : 0, modo: 'abertura', rodando: false, quadro: 0, antes: 0, tempo: 0, inicio: 0,
    mx: 0, my: 0, sx: 0, sy: 0, balX: 0, balZ: 0, velX: 0, velZ: 0, largura: 1, altura: 1,
    corAlvo: new THREE.Color(CORES_CORDA[corInicial].almofada), dpr: 1, lentos: 0, medidos: 0,
  };

  function ajustarTamanho() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    estado.largura = w;
    estado.altura = h;
    const teto = Math.min(devicePixelRatio || 1, leve ? 1.5 : 2);
    if (!estado.fixo) estado.dpr = teto;
    renderer.setPixelRatio(estado.dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Mudar o tamanho limpa o canvas, então redesenha na hora.
    desenhar();
  }

  function posicionarCamera() {
    const retrato = estado.largura / estado.altura < 0.85;
    let [, az, alt, dist, mira, desvio] = lerRoteiro(estado.p);
    let dx = retrato ? 0 : 0.2 * desvio;
    let dy = retrato ? -0.172 : 0;
    camera.fov = 30;
    if (estado.modo === 'macro') {
      az = 1.62 + estado.p * 1.1 + Math.sin(estado.tempo * 0.12) * 0.1;
      alt = 1.12;
      dist = retrato ? 1.75 : 1.5;
      mira = 1.0;
      dx = retrato ? 0 : 0.16;
      dy = 0;
    } else if (retrato) dist *= 1.95;
    else dist *= Math.max(1, 1.55 / camera.aspect);
    az += estado.sx * 0.12;
    alt += estado.sy * 0.1;
    camera.position.set(Math.sin(az) * dist, alt, Math.cos(az) * dist);
    camera.lookAt(0, mira, 0.03);
    camera.setViewOffset(estado.largura, estado.altura, -dx * estado.largura, -dy * estado.altura, estado.largura, estado.altura);
    camera.updateProjectionMatrix();
  }

  function aplicar() {
    const t = estado.tempo;
    const p = estado.modo === 'macro' ? 1 : estado.p;
    if (!reduzido) {
      const entrada = estado.modo === 'macro' ? 1 : 1 - (1 - Math.min(1, t / 1.45)) ** 3;
      uniformes.uEntrada.value = entrada;
      uniformes.uTrama.value = estado.modo === 'macro' ? 1 : mistura(0.36 * entrada, 1, suave(0.0, 0.6, p));
    }
    const trama = uniformes.uTrama.value;
    aro.geometry.setDrawRange(0, Math.floor((aro.userData.indices / aro.userData.fatia) * Math.min(1, trama * 1.9)) * aro.userData.fatia);
    disco.visible = fundo.visible = trama > 0.3;

    suporte.visible = estado.modo !== 'macro';
    const cai = estado.modo === 'macro' || reduzido ? 1 : suave(0.6, 0.8, p);
    const mola = cai < 1 ? 1 + Math.sin(cai * Math.PI) * 0.12 : 1;
    assento.visible = encosto.visible = cai > 0.001 && estado.modo !== 'macro';
    const escala = Math.max(0.001, suave(0, 0.5, cai));
    assento.scale.setScalar(escala * mola);
    assento.position.set(0, (1 - cai) * 0.42, (1 - cai) * 0.5);
    encosto.scale.setScalar(escala);
    encosto.position.set(0, 0.03 + (1 - cai) * 0.5, -0.29 + (1 - cai) * 0.75);

    uniformes.uTempo.value = t;
    pendulo.rotation.set(estado.balX, Math.sin(t * 0.35) * 0.05, estado.balZ);
    folhas.children.forEach((f, i) => {
      f.quaternion.copy(f.userData.base);
      f.rotateZ(Math.sin(t * 0.6 + i * 2) * 0.05);
      f.rotateX(Math.sin(t * 0.43 + i) * 0.08);
    });
    poeira.position.y = Math.sin(t * 0.1) * 0.12;
    poeira.rotation.y = t * 0.012;
    posicionarCamera();
  }

  function desenhar() {
    aplicar();
    renderer.render(cena, camera);
  }

  function quadro(agora) {
    if (!estado.rodando) return;
    estado.quadro = requestAnimationFrame(quadro);
    const bruto = (agora - estado.antes) / 1000;
    const dt = Math.min(0.05, bruto);
    estado.antes = agora;
    // Tempo real na entrada: em máquina lenta ela dura o mesmo, com menos quadros.
    estado.tempo += Math.min(0.25, bruto);

    estado.p += (estado.alvo - estado.p) * (1 - Math.exp(-Math.min(0.25, bruto) * 7));
    estado.sx += (estado.mx - estado.sx) * (1 - Math.exp(-dt * 4));
    estado.sy += (estado.my - estado.sy) * (1 - Math.exp(-dt * 4));

    // Pêndulo amortecido, com um sopro leve de vento.
    const vento = Math.sin(estado.tempo * 0.8) * 0.035 + Math.sin(estado.tempo * 1.7) * 0.012;
    estado.velX += (-7.5 * estado.balX - 0.9 * estado.velX + vento * 1.4) * dt;
    estado.velZ += (-7.5 * estado.balZ - 0.9 * estado.velZ + vento) * dt;
    estado.balX = Math.max(-0.2, Math.min(0.2, estado.balX + estado.velX * dt));
    estado.balZ = Math.max(-0.2, Math.min(0.2, estado.balZ + estado.velZ * dt));

    if (uniformes.uOnda.value < 1) uniformes.uOnda.value = Math.min(1, uniformes.uOnda.value + bruto / 1.1);
    couro.color.lerp(estado.corAlvo, 1 - Math.exp(-dt * 4));
    ajustarQualidade(bruto);
    desenhar();
  }

  // Se o aparelho não acompanha, baixa a resolução antes de travar.
  function ajustarQualidade(bruto) {
    if (estado.tempo < 1.6 || bruto > 0.4) return;
    estado.medidos++;
    if (bruto > 0.03) estado.lentos++;
    if (estado.medidos < 40) return;
    if (estado.lentos > 26 && estado.dpr > 0.75) {
      estado.fixo = true;
      estado.dpr = Math.max(0.75, estado.dpr * 0.78);
      renderer.setPixelRatio(estado.dpr);
      renderer.setSize(estado.largura, estado.altura, false);
    }
    estado.medidos = estado.lentos = 0;
  }

  const api = {
    iniciar() {
      if (reduzido) return desenhar();
      if (estado.rodando) return;
      estado.rodando = true;
      estado.antes = performance.now();
      estado.quadro = requestAnimationFrame(quadro);
    },
    parar() {
      estado.rodando = false;
      cancelAnimationFrame(estado.quadro);
    },
    progresso(v) {
      estado.alvo = v;
    },
    modo(nome) {
      estado.modo = nome;
      estado.alvo = 0;
      if (!reduzido || nome === 'macro') estado.p = 0;
      else estado.p = 1;
    },
    cor(nome) {
      const c = CORES_CORDA[nome];
      if (!c) return;
      uniformes.uCorA.value.copy(uniformes.uOnda.value > 0.5 ? uniformes.uCorB.value : uniformes.uCorA.value);
      uniformes.uCorB.value.set(c.corda);
      uniformes.uOnda.value = reduzido ? 1 : 0;
      estado.corAlvo.set(c.almofada);
      if (reduzido) couro.color.copy(estado.corAlvo);
      if (!reduzido) estado.velZ += 0.22;
      if (!estado.rodando) desenhar();
    },
    ponteiro(x, y) {
      if (reduzido) return;
      estado.velZ += (x - estado.mx) * 0.5;
      estado.velX += (y - estado.my) * 0.35;
      estado.mx = x;
      estado.my = y;
    },
    ajustarTamanho,
    // Usado nos testes para congelar um instante.
    congelar(p, tempo = 6) {
      api.parar();
      estado.p = estado.alvo = p;
      estado.tempo = tempo;
      uniformes.uOnda.value = 1;
      couro.color.copy(estado.corAlvo);
      desenhar();
    },
  };
  if (reduzido) estado.p = 1;
  ajustarTamanho();
  return api;
}
