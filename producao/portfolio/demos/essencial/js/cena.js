// Cena 3D da Primeira Xícara: uma xícara, um pires que também é relógio,
// café com receitas diferentes, grãos que torram e vapor. Tudo modelado em código.
import * as THREE from 'three';

const CORES = {
  cereja: 0xd90f1c,
  louca: 0xfff0e2,
  vinho: 0x3a0a12
};

const RAD = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = t => t * t * (3 - 2 * t);

/* ------------------------------------------------------------------ */
/* Perfis (raio, altura)                                              */
/* ------------------------------------------------------------------ */

const curva = (pontos, n) =>
  new THREE.SplineCurve(pontos.map(p => new THREE.Vector2(...p))).getPoints(n);

const PERFIL_FORA = curva([
  [0.36, 0.03], [0.4, 0.0], [0.47, 0.0], [0.5, 0.045], [0.49, 0.09], [0.55, 0.135],
  [0.72, 0.235], [0.87, 0.42], [0.965, 0.68], [1.01, 0.95], [1.025, 1.09],
  [1.012, 1.125], [0.985, 1.132]
], 88);

const PERFIL_DENTRO = curva([
  [0.985, 1.132], [0.958, 1.12], [0.945, 1.08], [0.925, 0.92], [0.88, 0.68],
  [0.79, 0.45], [0.66, 0.28], [0.5, 0.185], [0.3, 0.155], [0.001, 0.15]
], 64);

const PERFIL_PIRES = curva([
  [0.001, 0.03], [0.3, 0.03], [0.54, 0.032], [0.74, 0.056], [0.95, 0.09],
  [1.25, 0.14], [1.55, 0.2], [1.7, 0.243], [1.735, 0.25], [1.742, 0.232],
  [1.7, 0.205], [1.4, 0.125], [1.0, 0.045], [0.72, 0.0], [0.66, -0.045], [0.6, -0.045],
  [0.56, 0.0], [0.3, 0.0]
], 120);

// Raio interno da xícara em uma dada altura: é o que define o tamanho do disco de café.
function raioInterno(y) {
  const p = PERFIL_DENTRO;
  for (let i = 1; i < p.length; i++) {
    if (p[i].y <= y) {
      const t = (y - p[i].y) / Math.max(1e-5, p[i - 1].y - p[i].y);
      return lerp(p[i].x, p[i - 1].x, limita(t));
    }
  }
  return 0.3;
}

/* ------------------------------------------------------------------ */
/* Geometrias                                                         */
/* ------------------------------------------------------------------ */

// Alça: varredura de uma elipse ao longo de uma curva, mais larga nas emendas.
function geometriaAlca() {
  const caminho = new THREE.CatmullRomCurve3([
    [0.965, 0.87], [1.12, 0.925], [1.3, 0.925], [1.45, 0.83], [1.49, 0.66],
    [1.41, 0.48], [1.24, 0.35], [1.03, 0.3], [0.8, 0.33]
  ].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const passos = 72, lados = 24;
  const pos = [], idx = [];
  for (let i = 0; i <= passos; i++) {
    const t = i / passos;
    const c = caminho.getPointAt(t);
    const tg = caminho.getTangentAt(t);
    const ponta = Math.pow(Math.abs(t * 2 - 1), 3.2);
    const largura = 0.112 + ponta * 0.07;
    const grossura = 0.07 + ponta * 0.03;
    for (let j = 0; j < lados; j++) {
      const a = (j / lados) * Math.PI * 2;
      const n = Math.cos(a) * grossura;
      pos.push(c.x - tg.y * n, c.y + tg.x * n, Math.sin(a) * largura);
    }
  }
  for (let i = 0; i < passos; i++) {
    for (let j = 0; j < lados; j++) {
      const a = i * lados + j, b = i * lados + ((j + 1) % lados);
      idx.push(a, b, a + lados, b, b + lados, a + lados);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Escurece vértices para simular a sombra de contato, sem mapa de sombra.
function pintaVertices(g, fn) {
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const [r, gg, b] = fn(p.getX(i), p.getY(i), p.getZ(i));
    c.set([r, gg, b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

// Grão de café: elipsoide com uma face achatada e o sulco em S.
function geometriaGrao() {
  const g = new THREE.SphereGeometry(1, 30, 22);
  const p = g.attributes.position;
  const cor = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const s = 0.1 * Math.sin(x * 2.6);
    let sombra = 1;
    if (z > 0) {
      const sulco = Math.exp(-Math.pow((y - s) / 0.14, 2)) * (1 - Math.pow(Math.abs(x), 6));
      z = z * 0.42 + 0.05 * (1 - y * y) - sulco * 0.24;
      sombra = 1 - sulco * 0.72;
    } else {
      z *= 0.78;
    }
    p.setXYZ(i, x * 1.0, y * 0.72, z * 0.72);
    cor.set([sombra, sombra, sombra], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  g.computeVertexNormals();
  return g;
}

// Cubo de gelo: caixa subdividida e empurrada para um formato arredondado.
function geometriaGelo() {
  const g = new THREE.BoxGeometry(1, 1, 1, 8, 8, 8);
  const p = g.attributes.position, n = g.attributes.normal;
  const v = new THREE.Vector3(), nucleo = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    nucleo.copy(v).clampScalar(-0.34, 0.34);
    v.sub(nucleo).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    v.multiplyScalar(0.16).add(nucleo);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/* Texturas desenhadas em canvas                                      */
/* ------------------------------------------------------------------ */

function texturaPires() {
  const c = document.createElement('canvas');
  c.width = 4096; c.height = 384;
  const x = c.getContext('2d');
  x.fillStyle = '#fff0e2';
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#d90f1c';
  x.fillRect(0, 22, c.width, 13);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '158px "Gasoek One", sans-serif';
  for (let h = 1; h <= 12; h++) {
    const cx = ((0.5 + h / 12) % 1) * c.width;
    x.fillStyle = '#3a0a12';
    // desenhado duas vezes para o 6 fechar na emenda da textura
    for (const d of [0, c.width, -c.width]) x.fillText(String(h), cx + d, 148);
    x.fillStyle = '#d90f1c';
    x.beginPath();
    x.arc((cx + c.width / 24) % c.width, 148, 15, 0, 7);
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

// O "1ª" pintado à mão na lateral da xícara
function texturaXicara() {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#d90f1c';
  x.fillRect(0, 0, c.width, c.height);
  x.translate(c.width * 0.045, 0);
  x.translate(0, 26);
  x.scale(0.8, 0.8);
  x.fillStyle = '#ff8db8';
  x.textBaseline = 'alphabetic';
  x.textAlign = 'center';
  x.font = '330px "Gasoek One", sans-serif';
  for (const d of [0, 2048 / 0.8]) {
    x.fillText('1', 70 + d, 352);
    x.save();
    x.font = '150px "Gasoek One", sans-serif';
    x.fillText('a', 212 + d, 206);
    x.fillRect(162 + d, 226, 100, 24);
    x.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

function texturaFundo() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d');
  x.translate(512, 512);
  // Marca de café seco: anéis irregulares
  for (let k = 0; k < 3; k++) {
    x.beginPath();
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const r = 470 - k * 13 + Math.sin(a * 3 + k) * 7 + Math.sin(a * 7 + k * 2) * 3;
      x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    x.strokeStyle = `rgba(110,48,20,${[0.5, 0.2, 0.1][k]})`;
    x.lineWidth = [5, 16, 26][k];
    x.stroke();
  }
  x.fillStyle = '#3a0a12';
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  x.font = '196px "Gasoek One", sans-serif';
  x.fillText('até', 0, -46);
  x.fillText('amanhã', 0, 118);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Estúdio de luz: caixas emissivas viram o mapa de reflexo da louça.
function ambiente(renderer) {
  const cena = new THREE.Scene();
  const caixa = (cor, forca, w, h, x, y, z) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca), side: THREE.DoubleSide })
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    cena.add(m);
  };
  const sala = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 p; void main(){
        vec3 baixo = vec3(.5,.2,.24), meio = vec3(.3,.24,.26), alto = vec3(.2,.17,.18);
        vec3 c = mix(meio, alto, smoothstep(-.05,.9,p.y));
        c = mix(c, baixo, smoothstep(.0,-.5,p.y));
        gl_FragColor = vec4(c,1.); }`
    })
  );
  cena.add(sala);
  caixa(0xffffff, 13, 5, 8, -9, 7, 4);     // janela grande à esquerda
  caixa(0xfff1e0, 9, 1.4, 11, 10, 3, 3);  // tira fina à direita
  caixa(0xffffff, 7, 6, 2.6, -2.5, 11, -8);  // claraboia: é ela que brilha no café
  caixa(0xffd0dc, 3, 8, 2.5, 3, 2, -12);  // contraluz rosada
  const pmrem = new THREE.PMREMGenerator(renderer);
  const alvo = pmrem.fromScene(cena, 0.018);
  pmrem.dispose();
  return alvo.texture;
}

/* ------------------------------------------------------------------ */
/* Bebidas                                                            */
/* ------------------------------------------------------------------ */

// base e borda: cor do café. leite: mistura uniforme. crema: espuma do espresso.
// coracao: arte de leite. redemoinho: chocolate. gelo: cubos.
const receita = (base, borda, extra = {}) => ({
  base: new THREE.Color(base), borda: new THREE.Color(borda),
  leite: 0, crema: 0, coracao: 0, redemoinho: 0, gelo: 0, brilho: 0.08, ...extra
});

export const BEBIDAS = {
  coado: receita('#1d0703', '#7a2e0b'),
  espresso: receita('#5a2408', '#9a4a15', { crema: 1, brilho: 0.22 }),
  pingado: receita('#a9683a', '#c98c58', { leite: 1, brilho: 0.2 }),
  cappuccino: receita('#8a4214', '#7a3a12', { coracao: 1, brilho: 0.34 }),
  mocaccino: receita('#3a1409', '#55200c', { redemoinho: 1, brilho: 0.3 }),
  gelado: receita('#2a0b04', '#8a3a10', { gelo: 1 })
};

function materialCafe(uniformes) {
  const m = new THREE.MeshPhysicalMaterial({ roughness: 0.08, envMapIntensity: 0.42, ior: 1.33 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniformes);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vDisco;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDisco = position.xy;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', /* glsl */`#include <common>
        varying vec2 vDisco;
        uniform float uT, uLeite, uCrema, uCoracao, uRedemoinho, uOnda, uRaio;
        uniform vec3 uBase, uBorda;
        uniform vec2 uToque;
        float hash2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
        float ruido(vec2 p){
          vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
          return mix(mix(hash2(i), hash2(i+vec2(1,0)), f.x), mix(hash2(i+vec2(0,1)), hash2(i+1.), f.x), f.y);
        }
        float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*ruido(p); p = p*2.03+7.1; a *= .5; } return s; }
        float q2(vec2 v){ return dot(v,v); }
        float cora(vec2 p){
          p.x = abs(p.x);
          if (p.y + p.x > 1.) return sqrt(q2(p - vec2(.25,.75))) - sqrt(2.)/4.;
          return sqrt(min(q2(p - vec2(0.,1.)), q2(p - .5*max(p.x+p.y, 0.)))) * sign(p.x - p.y);
        }`)
      .replace('#include <color_fragment>', /* glsl */`
        vec2 d = vDisco;                       // disco unitário
        float r = length(d);
        vec2 fluxo = d + .05*vec2(fbm(d*2.+uT*.05), fbm(d*2.+9.-uT*.05));
        vec3 leite = vec3(.98,.84,.68);
        vec3 c = mix(uBase, uBorda, smoothstep(.86, 1.02, r));
        // espresso: crema tigrada
        float gy = 2.6*(1.-r);
        vec2 gz = mat2(cos(gy), -sin(gy), sin(gy), cos(gy)) * fluxo;
        float tigre = fbm(gz*vec2(3.2,6.) + fbm(gz*4.)*1.8);
        vec3 crema = mix(vec3(.30,.10,.025), vec3(.72,.36,.10), smoothstep(.28,.68,tigre));
        crema = mix(crema, vec3(.80,.47,.18), smoothstep(.86,1.,r)*.7);
        c = mix(c, crema, uCrema);
        // pingado: nuvem de leite
        c = mix(c, leite, uLeite * smoothstep(.42,.72, fbm(fluxo*2.4 + vec2(uT*.03,0.))) * .34);
        // cappuccino: três corações empilhados, um puxando o outro
        float espuma = 0.;
        vec2 q = d*mat2(.985,-.17,.17,.985);
        for (int i=0;i<3;i++){
          float f = float(i);
          float esc = (1.18 - f*.27) * max(uCoracao, .001);
          vec2 h = (q - vec2(0., -.86 + f*.44*uCoracao + (1.-uCoracao)*.7)) / esc;
          h.y += .02*sin(h.x*9.);
          float s = cora(h)*esc;
          espuma = mix(espuma, 0., smoothstep(.035,.015,s));
          espuma = max(espuma, smoothstep(.012,-.012,s));
        }
        c = mix(c, leite, espuma * smoothstep(.02,.2,uCoracao));
        // mocaccino: redemoinho de chocolate
        float ang = atan(d.y,d.x);
        float esp = sin(ang*2. + r*15. + fbm(d*3.)*1.6);
        vec3 moca = mix(vec3(.085,.022,.01), vec3(.86,.62,.42), smoothstep(-.1,.18,esp)*smoothstep(.98,.86,r));
        c = mix(c, moca, uRedemoinho);
        // sombra que a parede da xícara faz na superfície
        c *= mix(1., .5, smoothstep(.9, 1.0, r)*.8);
        float espumoso = max(max(uCrema, uCoracao), uRedemoinho);
        c *= 1. - espumoso * .10 * ruido(d*70.);
        diffuseColor.rgb = c;`)
      .replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
        {
          float dt = length(vDisco - uToque);
          vec2 dir = (vDisco - uToque) / max(dt, .001);
          float anel = sin(dt*26. - uT*9.) * exp(-dt*2.4) * uOnda;
          vec2 calma = vec2(fbm(vDisco*3. + uT*.22), fbm(vDisco*3. + 5. - uT*.2)) - .47;
          vec2 g = dir*anel*.22 + calma*.07;
          // menisco: a borda do líquido sobe um pouco na louça
          g -= normalize(vDisco + 1e-4) * smoothstep(.93,1.,length(vDisco)) * .7;
          normal = normalize(normal + (viewMatrix * vec4(g.x, 0., -g.y, 0.)).xyz);
        }`);
  };
  return m;
}

/* ------------------------------------------------------------------ */
/* Cena                                                               */
/* ------------------------------------------------------------------ */

export function criaCena(canvas, { retrato = false, nitido = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0, 0);

  const cena = new THREE.Scene();
  cena.environment = ambiente(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

  const chave = new THREE.DirectionalLight(0xfff4ea, 1.9);
  chave.position.set(-4, 6, 4);
  const rebate = new THREE.HemisphereLight(0xffffff, 0xff8db8, 1.15);
  cena.add(chave, rebate);

  // Louça
  const esmalte = extra => new THREE.MeshPhysicalMaterial({
    roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06, vertexColors: true, ...extra
  });

  const conjunto = new THREE.Group();       // tudo
  const inclina = new THREE.Group();        // inclinação da xícara
  const gira = new THREE.Group();           // rotação da alça
  conjunto.add(inclina);
  inclina.add(gira);
  cena.add(conjunto);

  const matCereja = esmalte({ color: CORES.cereja });
  const matPintado = esmalte({ color: CORES.cereja });   // vira branco quando a textura chega
  const gFora = new THREE.LatheGeometry(PERFIL_FORA, 128);
  for (let i = 0, uv = gFora.attributes.uv; i < uv.count; i++) uv.setY(i, gFora.attributes.position.getY(i) / 1.132);
  const fora = new THREE.Mesh(
    pintaVertices(gFora, (x, y) => {
      const s = 0.42 + 0.58 * suave(limita(y / 0.42));
      return [s, s, s];
    }), matPintado);
  const alca = new THREE.Mesh(pintaVertices(geometriaAlca(), () => [1, 1, 1]), matCereja);
  const matDentro = esmalte({ color: CORES.louca, side: THREE.DoubleSide });
  const dentro = new THREE.Mesh(
    pintaVertices(new THREE.LatheGeometry(PERFIL_DENTRO, 128), (x, y) => {
      const s = 0.66 + 0.34 * suave(limita((y - 0.15) / 0.9));
      return [s, s * lerp(0.94, 1, s), s * lerp(0.9, 1, s)];
    }), matDentro);
  gira.add(fora, alca, dentro);

  // Fundo da xícara com o recado final
  const recado = new THREE.Mesh(
    new THREE.CircleGeometry(0.5, 64),
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })
  );
  recado.rotation.x = -Math.PI / 2;
  recado.position.y = 0.19;
  recado.visible = false;
  inclina.add(recado);

  // Pires, com o v da textura guiado pelo raio
  const gPires = new THREE.LatheGeometry(PERFIL_PIRES, 144);
  {
    const p = gPires.attributes.position, uv = gPires.attributes.uv;
    const porAnel = PERFIL_PIRES.length;
    const topo = PERFIL_PIRES.reduce((m, v, i) => (v.x > PERFIL_PIRES[m].x ? i : m), 0);
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getZ(i));
      uv.setXY(i, 1 - uv.getX(i), i % porAnel <= topo ? limita((r - 1.04) / 0.69, 0.002, 0.998) : 0.002);
    }
    pintaVertices(gPires, (x, y, z) => {
      const r = Math.hypot(x, z);
      const s = 0.36 + 0.64 * suave(limita((r - 0.4) / 0.62));
      return [lerp(s, 1, 0.14), s, s];
    });
  }
  const matPires = esmalte({ color: 0xffffff, side: THREE.DoubleSide, clearcoat: 0.1, specularIntensity: 0.35 });
  const pires = new THREE.Mesh(gPires, matPires);
  conjunto.add(pires);

  // Sombra no "papel"
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 6.4),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uF: { value: 1 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 u; uniform float uF; void main(){ float r = length(u); float a = smoothstep(.98,.3,r); gl_FragColor = vec4(.2,.02,.05, a*a*.5*uF); }'
    })
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.set(0.3, -0.06, 0.18);
  sombra.renderOrder = -1;
  conjunto.add(sombra);

  // Café
  const uCafe = {
    uT: { value: 0 }, uLeite: { value: 0 }, uCrema: { value: 0 }, uCoracao: { value: 0 },
    uRedemoinho: { value: 0 }, uOnda: { value: 0 }, uRaio: { value: 1 },
    uBase: { value: BEBIDAS.coado.base.clone() }, uBorda: { value: BEBIDAS.coado.borda.clone() },
    uToque: { value: new THREE.Vector2(0.1, 0.1) }
  };
  const matCafe = materialCafe(uCafe);
  const cafe = new THREE.Mesh(new THREE.CircleGeometry(1, 96), matCafe);
  const eixoCafe = new THREE.Group();
  cafe.rotation.x = -Math.PI / 2;
  eixoCafe.add(cafe);
  inclina.add(eixoCafe);

  // Gelo
  const gelos = new THREE.Group();
  const matGelo = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.66, clearcoat: 1, envMapIntensity: 2.2
  });
  const gGelo = geometriaGelo();
  [[-0.3, 0.16, 0.5], [0.27, 0.3, -0.4], [0.12, -0.33, 1.1]].forEach(([x, z, a]) => {
    const m = new THREE.Mesh(gGelo, matGelo);
    m.position.set(x, 0, z);
    m.rotation.set(0.14 * Math.sign(x), a, 0.1);
    m.userData = { a, y: 0 };
    gelos.add(m);
  });
  eixoCafe.add(gelos);

  // Fio de café caindo
  const gFio = new THREE.CylinderGeometry(0.05, 0.05, 1, 20, 40, true);
  gFio.translate(0, 0.5, 0);
  const uFio = { uT: uCafe.uT };
  const matFio = new THREE.MeshPhysicalMaterial({ color: 0x2b0b04, roughness: 0.08, clearcoat: 1 });
  matFio.onBeforeCompile = s => {
    s.uniforms.uT = uFio.uT;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float k = 1. + .16*sin(position.y*34. + uT*17.) + .5*smoothstep(.06,0.,position.y);
        transformed.xz *= k * (1. + position.y*.5);
        transformed.x += .012*sin(position.y*16. + uT*11.);`);
  };
  const fio = new THREE.Mesh(gFio, matFio);
  fio.visible = false;
  conjunto.add(fio);

  // Vapor
  const uVapor = { uT: uCafe.uT, uF: { value: 0 } };
  const vapor = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 2.7),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: uVapor,
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: /* glsl */`
        varying vec2 u; uniform float uT, uF;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.98,78.2)))*43758.5); }
        float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
        float fita(vec2 p, float fase, float larg){
          float sobe = p.y*2.1 - uT*.34 + fase;
          float eixo = (n(vec2(sobe, fase))-.5)*.75*p.y + (n(vec2(sobe*2.3, fase+4.))-.5)*.3*p.y;
          float w = larg*(.35 + p.y*1.5);
          float d = abs(p.x - eixo)/w;
          float corpo = exp(-d*d*1.6);
          float borda = exp(-pow((d-.85)*3.4,2.))*.65;
          return (corpo*.5 + borda) * (.45 + .75*n(vec2(p.x*3.+fase, sobe*1.7)));
        }
        void main(){
          vec2 p = vec2((u.x-.5)*2., u.y);
          float a = fita(p + vec2(.16,0.), 1.3, .13) + .8*fita(p - vec2(.17,0.), 7.7, .10) + .5*fita(p, 13.1, .22);
          a *= smoothstep(0.,.16,u.y) * pow(1.-u.y, 1.25) * smoothstep(1.,.62,abs(p.x));
          gl_FragColor = vec4(1.,.985,.97, clamp(a*uF, 0., .92));
        }`
    })
  );
  vapor.renderOrder = 5;
  conjunto.add(vapor);

  // Grãos
  const QTD = retrato ? 46 : 78;
  const matGrao = new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, vertexColors: true });
  const graos = new THREE.InstancedMesh(geometriaGrao(), matGrao, QTD);
  graos.frustumCulled = false;
  const sorteio = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const dados = Array.from({ length: QTD }, (_, i) => ({
    ang: sorteio() * Math.PI * 2, raio: 1.5 + Math.pow(sorteio(), 0.8) * 1.9, alt: (sorteio() - 0.42) * 3.0,
    vel: 0.6 + sorteio() * 0.7, tam: 0.15 + sorteio() * 0.055, atraso: sorteio(),
    eixo: new THREE.Vector3(sorteio() - 0.5, sorteio() - 0.5, sorteio() - 0.5).normalize(),
    giro: sorteio() * 6, vario: (sorteio() - 0.5) * 0.16, x: (sorteio() - 0.5), z: (sorteio() - 0.5)
  }));
  const TORRA = [
    [0, '#a9b06a'], [0.28, '#d9b45a'], [0.5, '#b8702c'], [0.72, '#7a3512'], [1, '#3a1409']
  ].map(([t, c]) => [t, new THREE.Color(c)]);
  graos.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(QTD * 3).fill(1), 3);
  graos.visible = false;
  conjunto.add(graos);

  const corTmp = new THREE.Color(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
  const v3 = new THREE.Vector3(), e3 = new THREE.Vector3();
  function corTorra(t, alvo) {
    t = limita(t);
    for (let i = 1; i < TORRA.length; i++) {
      if (t <= TORRA[i][0]) {
        const k = (t - TORRA[i - 1][0]) / (TORRA[i][0] - TORRA[i - 1][0]);
        return alvo.copy(TORRA[i - 1][1]).lerp(TORRA[i][1], k);
      }
    }
    return alvo.copy(TORRA[TORRA.length - 1][1]);
  }

  function moveGraos(pose, t) {
    graos.visible = pose.graos > 0.002;
    if (!graos.visible) return;
    inclina.updateMatrixWorld();
    dados.forEach((g, i) => {
      const k = suave(limita(pose.graos * 1.7 - g.atraso * 0.7));
      const ang = g.ang + t * 0.12 * g.vel + pose.volta * g.vel;
      // em órbita
      v3.set(Math.cos(ang) * g.raio, 0.6 + g.alt + Math.sin(t * 0.5 + g.giro) * 0.08, Math.sin(ang) * g.raio);
      // dentro da xícara, seguindo a inclinação
      e3.set(g.x * 0.85, 0.32 + g.atraso * 0.42, g.z * 0.85).applyMatrix4(inclina.matrix);
      v3.lerpVectors(e3, v3, k);
      v3.y += Math.sin(k * Math.PI) * 1.1;
      q4.setFromAxisAngle(g.eixo, g.giro + t * 0.35 * g.vel + pose.volta * 2.2);
      // o grão cresce quando estala
      const tam = g.tam * (0.9 + 0.22 * suave(limita((pose.torra - 0.55) / 0.2)));
      m4.compose(v3, q4, e3.set(tam, tam, tam));
      graos.setMatrixAt(i, m4);
      graos.setColorAt(i, corTorra(pose.torra + g.vario * Math.sin(limita(pose.torra) * Math.PI), corTmp));
    });
    graos.instanceMatrix.needsUpdate = true;
    graos.instanceColor.needsUpdate = true;
  }

  /* ---- fontes: as texturas esperam a letra certa ---- */
  document.fonts.load('100px "Gasoek One"').catch(() => {}).then(() => {
    matPires.map = texturaPires();
    matPires.needsUpdate = true;
    matPintado.map = texturaXicara();
    matPintado.color.set(0xffffff);
    matPintado.needsUpdate = true;
    recado.material.map = texturaFundo();
    recado.material.needsUpdate = true;
  });

  /* ---- tamanho e nitidez ---- */
  let largura = 1, altura = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, retrato ? 1.5 : 2);
  function redimensiona(w, h, emPe = retrato) {
    if (!w || !h) return;                    // iframe escondido: espera ter tamanho
    if (emPe !== retrato) {                  // mudou de celular para desktop ou o contrário
      retrato = emPe;
      dpr = Math.min(window.devicePixelRatio || 1, retrato ? 1.5 : 2);
    }
    largura = w; altura = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
  }
  // Se a máquina não acompanha, baixa a nitidez antes de perder fluidez.
  let lentos = 0;
  function mede(ms) {
    if (nitido || dpr <= 1) return;
    lentos = ms > 30 ? lentos + 1 : Math.max(0, lentos - 1);
    if (lentos > 24) { dpr = Math.max(1, dpr - 0.35); lentos = 0; redimensiona(largura, altura); }
  }

  /* ---- estado suavizado ---- */
  const bebida = { ...BEBIDAS.coado, base: BEBIDAS.coado.base.clone(), borda: BEBIDAS.coado.borda.clone() };
  const balanco = { x: 0, z: 0, vx: 0, vz: 0 };
  const ponteiro = { x: 0, y: 0 };

  function toque(forca = 1, x = 0, y = 0) {
    uCafe.uOnda.value = Math.max(uCafe.uOnda.value, forca);
    uCafe.uToque.value.set(x, y);
  }

  function desenha(pose, alvoBebida, ptr, corFundo, t, dt) {
    const k = 1 - Math.exp(-dt * 5.5);
    ponteiro.x = lerp(ponteiro.x, ptr.x, k);
    ponteiro.y = lerp(ponteiro.y, ptr.y, k);

    // Bebida: cada parâmetro caminha até a receita nova
    const kb = 1 - Math.exp(-dt * 4.2);
    bebida.base.lerp(alvoBebida.base, kb);
    bebida.borda.lerp(alvoBebida.borda, kb);
    for (const c of ['leite', 'crema', 'coracao', 'redemoinho', 'gelo', 'brilho']) bebida[c] = lerp(bebida[c], alvoBebida[c], kb);
    uCafe.uBase.value.copy(bebida.base);
    uCafe.uBorda.value.copy(bebida.borda);
    uCafe.uLeite.value = bebida.leite;
    uCafe.uCrema.value = bebida.crema;
    uCafe.uCoracao.value = bebida.coracao;
    uCafe.uRedemoinho.value = bebida.redemoinho;
    matCafe.roughness = bebida.brilho;
    uCafe.uT.value = t;
    uCafe.uOnda.value *= Math.exp(-dt * 1.6);

    rebate.groundColor.lerp(corTmp.set(corFundo), k);

    // Xícara
    const tx = pose.tx + ponteiro.y * 0.05 * pose.ptr;
    const tz = pose.tz - ponteiro.x * 0.07 * pose.ptr;
    inclina.rotation.set(tx, 0, tz);
    inclina.position.set(pose.x, pose.y + 0.03, 0);
    gira.rotation.y = pose.rot;
    inclina.updateMatrix();

    // Líquido: uma mola faz o café chegar atrasado em relação à xícara
    balanco.vx += ((tx - balanco.x) * 60 - balanco.vx * 5) * dt;
    balanco.vz += ((tz - balanco.z) * 60 - balanco.vz * 5) * dt;
    balanco.x += balanco.vx * dt;
    balanco.z += balanco.vz * dt;
    const mexe = limita(Math.abs(balanco.x - tx) + Math.abs(balanco.z - tz), 0, 0.12);
    if (mexe > 0.03) toque(mexe * 5, 0.1, 0.1);
    eixoCafe.rotation.set(limita(balanco.x - tx, -0.08, 0.08), 0, limita(balanco.z - tz, -0.08, 0.08));

    const nivel = lerp(0.16, 0.97, pose.nivel);
    eixoCafe.position.y = nivel;
    eixoCafe.visible = pose.nivel > 0.012;
    const raio = raioInterno(nivel) + 0.006;
    cafe.scale.setScalar(raio);
    recado.visible = pose.recado > 0.01 && !!recado.material.map;
    recado.material.opacity = pose.recado;

    // Gelo sobe do fundo
    gelos.visible = bebida.gelo > 0.02;
    gelos.children.forEach((m, i) => {
      const s = suave(limita(bebida.gelo * 1.3 - i * 0.1));
      m.scale.setScalar(0.44 * s);
      m.position.y = lerp(-0.5, 0.03, s) + Math.sin(t * 1.3 + i * 2) * 0.012;
      m.rotation.y = m.userData.a + Math.sin(t * 0.4 + i) * 0.12;
    });

    // Pires e sombra
    pires.position.y = pose.pires;
    pires.rotation.set(tx * 0.35 * (pose.pires > -0.2 ? 1 : 0), 0, tz * 0.35 * (pose.pires > -0.2 ? 1 : 0));
    pires.visible = pose.pires > -7;
    sombra.position.y = -0.06 + pose.pires;
    sombra.material.uniforms.uF.value = pose.sombra;
    sombra.visible = pose.sombra > 0.01;

    // Fio de café: fio 0..1 desce a ponta, 1..2 some por baixo
    fio.visible = pose.fio > 0.01 && pose.fio < 1.99;
    if (fio.visible) {
      const alto = 9;
      const ponta = pose.fio < 1 ? lerp(alto, nivel, limita(pose.fio * 1.0)) : nivel;
      const cauda = pose.fio < 1 ? alto : lerp(alto, nivel, pose.fio - 1);
      fio.position.set(pose.x, ponta + pose.y, 0);
      fio.scale.set(1, Math.max(0.01, cauda - ponta), 1);
      if (pose.fio > 0.95 && pose.fio < 1.9) toque(1.3, 0, 0);
    }

    // Vapor sempre de frente para a câmera
    uVapor.uF.value = pose.vapor * (1 - bebida.gelo);
    vapor.visible = uVapor.uF.value > 0.01;
    vapor.position.set(pose.x, nivel + 1.38, 0);

    moveGraos(pose, t);

    // Câmera em órbita, com deslocamento de lente para posicionar na página
    const el = (pose.el - ponteiro.y * 3.5 * pose.ptr) * RAD;
    const az = (pose.az + ponteiro.x * 7 * pose.ptr) * RAD;
    const aspecto = largura / altura;
    const dist = pose.d * (retrato ? Math.max(1, (1 / aspecto) / 2.164) : Math.max(1, 1.5 / aspecto));
    v3.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    e3.set(0, pose.alvo, 0);
    camera.position.copy(v3).multiplyScalar(dist).add(e3);
    camera.lookAt(e3);
    camera.aspect = aspecto;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -pose.ox;
    camera.projectionMatrix.elements[9] = -pose.oy;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    vapor.rotation.set(0, az, 0);

    renderer.render(cena, camera);
    mede(dt * 1000);
  }

  return { desenha, redimensiona, toque, info: () => renderer.info.render };
}
