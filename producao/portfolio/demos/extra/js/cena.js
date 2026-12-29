// Cena da abertura: monta a casa, controla luz, câmera e pós-processamento.
import * as THREE from 'three';
import { criarMateriais, linhasDeCaixas, oclusao, limitar, misturar, suave } from './kit.js';
import { construirCasa, andamento, TRACO, PISCINA } from './casa-balanco.js';
import { criarCeu, aplicarLuz, luzDaHora, novoEstadoDeLuz, Agua } from './ambiente.js';
import { criarPlanta } from './planta.js';

const TINTA = '#c2126a';

// Hora do dia ao longo do scroll.
const HORAS = [[0, 9.2], [0.3, 11.2], [0.55, 14.4], [0.74, 16.35], [0.84, 17.15], [0.93, 17.95], [1, 18.35]];

// Câmera: [p, ângulo, altura angular, distância, alvo x, y, z, lente, deslocamento x, y]
// O deslocamento empurra a casa para o lado e abre espaço para o texto.
const CAMERA = [
  [0.00, 33, 30, 63, 4.5, 1.5, -0.5, 27, 0.07, 0.17],
  [0.16, 14, 28, 52, 3.5, 1.0, -0.5, 27, 0.10, 0.04],
  [0.32, 44, 13, 42, 4.0, 2.4, 0.0, 28, 0.12, 0.00],
  [0.47, 74, 5.5, 35, 6.5, 2.6, 0.0, 30, 0.10, -0.02],
  [0.60, 50, 9, 37, 5.0, 2.6, 0.0, 30, 0.12, 0.00],
  [0.74, 22, 7, 36, 3.5, 2.8, 0.0, 30, 0.12, 0.00],
  [0.88, 42, 5, 39, 5.2, 2.6, 0.0, 30, 0.08, 0.00],
  [1.00, 54, 4, 41, 6.4, 2.9, 0.0, 30, 0.02, -0.03],
];
const CAMERA_ESTUDO = [0, 36, 21, 47, 4.4, 1.8, 0, 28, 0, 0];

function tabela(t, p, coluna) {
  let i = 0;
  while (i < t.length - 2 && p > t[i + 1][0]) i++;
  const a = t[i], b = t[i + 1], h = b[0] - a[0], u = limitar((p - a[0]) / h);
  // Hermite com tangentes por diferenças: curva contínua entre os quadros.
  const ant = t[i - 1] || a, pos = t[i + 2] || b;
  const ma = i ? ((b[coluna] - ant[coluna]) / (b[0] - ant[0])) * h : 0;
  const mb = t[i + 2] ? ((pos[coluna] - a[coluna]) / (pos[0] - a[0])) * h : 0;
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[coluna] + (u3 - 2 * u2 + u) * ma + (-2 * u3 + 3 * u2) * b[coluna] + (u3 - u2) * mb;
}

const TELA = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

function passe(fragmentShader, uniforms, extra = {}) {
  const cena = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new THREE.ShaderMaterial({ vertexShader: TELA, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  m.frustumCulled = false; cena.add(m);
  return { u: uniforms, desenhar(r, alvo) { r.setRenderTarget(alvo); r.render(cena, cam); } };
}

export class Cena {
  constructor(canvas, { movel = false } = {}) {
    this.canvas = canvas; this.movel = movel;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
    const r = this.renderer;
    r.toneMapping = THREE.AgXToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.shadowMap.autoUpdate = false; r.info.autoReset = true;
    this.escala = 1; this.comOclusao = !movel;

    this.cena = new THREE.Scene();
    this.cena.fog = new THREE.Fog(0xffffff, 46, 150);
    this.camera = new THREE.PerspectiveCamera(28, 1, 1, 400);
    this.mat = criarMateriais();
    const casa = construirCasa(this.mat, { simples: movel });
    this.partes = casa.partes; this.cena.add(casa.grupo);

    this.luz = novoEstadoDeLuz();
    this.ceu = criarCeu(); this.cena.add(this.ceu);
    this.cenaCeu = new THREE.Scene(); this.ceuReflexo = criarCeu(50);
    this.ceuReflexo.material.uniforms.uReflexo.value = 1; this.cenaCeu.add(this.ceuReflexo);
    this.pmrem = new THREE.PMREMGenerator(r); this.chaveCeu = null;

    this.sol = new THREE.DirectionalLight(0xffffff, 3);
    this.sol.castShadow = true;
    const cs = this.sol.shadow; cs.mapSize.setScalar(movel ? 1536 : 2048); cs.bias = -0.0004; cs.normalBias = 0.05; cs.radius = 2.2;
    Object.assign(cs.camera, { left: -23, right: 23, top: 17, bottom: -17, near: 1, far: 110 });
    this.cena.add(this.sol, this.sol.target); this.sol.target.position.set(3.5, 1, 0);

    // luzes da casa: acendem quando o sol baixa
    this.internas = [
      [-0.5, 2.7, -0.8, 1], [4.1, 1.9, -0.5, 0.9], [-4.6, 5.9, 0.4, 0.75], [1, 5.9, 0.4, 0.75], [8.4, 5.9, 0.2, 1],
    ].map(([x, y, z, k]) => { const l = new THREE.PointLight(0xffb26b, 0, 13, 1.7); l.position.set(x, y, z); l.userData.k = k; this.cena.add(l); return l; });
    this.foco = new THREE.SpotLight(0xffd9e6, 0, 18, 0.9, 1, 0.9);
    this.foco.position.set(13.2, 0.3, -2.6); this.foco.target.position.set(16.3, 7.6, -6.2); this.cena.add(this.foco, this.foco.target);

    const { x0, x1, z0, z1, nivel } = PISCINA;
    this.agua = new Agua(x1 - x0, z1 - z0, movel ? 384 : 768);
    this.agua.position.set((x0 + x1) / 2, nivel, (z0 + z1) / 2); this.cena.add(this.agua);

    this.linhas = linhasDeCaixas(TRACO, TINTA); this.cena.add(this.linhas);
    this.planta = criarPlanta(TINTA); this.cena.add(this.planta);

    oclusao.uOclMin.value[0].set(-7.5, 0, -4); oclusao.uOclMax.value[0].set(12.5, 3.4, 3.4);
    oclusao.uOclMin.value[1].set(-7.3, 3.7, -3.9); oclusao.uOclMax.value[1].set(12.3, 6.8, 2.5);

    this.p = 0; this.alvoP = 0; this.intro = 0; this.modo = 'obra'; this.horaEstudo = 15;
    this.pont = new THREE.Vector2(); this.pontAlvo = new THREE.Vector2();
    this.tempo = 0; this.rodando = false; this.chaveSombra = ''; this.quadros = []; this.aoQuadro = null;
    this.criarPos();
  }

  criarPos() {
    const hf = { type: THREE.HalfFloatType };
    this.rt = new THREE.WebGLRenderTarget(4, 4, { ...hf, samples: 4 });
    this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.rtB = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, { ...hf, depthBuffer: false }));
    this.rtAO = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }));
    this.brilho = passe(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
      void main() { vec3 c = vec3(0.0);
        for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) c += min(texture2D(t, vUv + (vec2(x, y) - 0.5) * px).rgb, vec3(12.0));
        c *= 0.25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.9, 2.2, l), 1.0); }`,
      { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.borrao = passe(`varying vec2 vUv; uniform sampler2D t; uniform vec2 d;
      void main() { vec3 c = texture2D(t, vUv).rgb * 0.196;
        c += (texture2D(t, vUv + d * 1.41).rgb + texture2D(t, vUv - d * 1.41).rgb) * 0.297;
        c += (texture2D(t, vUv + d * 3.29).rgb + texture2D(t, vUv - d * 3.29).rgb) * 0.094;
        c += (texture2D(t, vUv + d * 5.2).rgb + texture2D(t, vUv - d * 5.2).rgb) * 0.011;
        gl_FragColor = vec4(c, 1.0); }`,
      { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.ao = passe(`varying vec2 vUv; uniform sampler2D tProf; uniform mat4 inv, mundo; uniform vec2 px; uniform float esc;
      vec3 pos(vec2 uv) { vec4 q = inv * vec4(vec3(uv, texture2D(tProf, uv).x) * 2.0 - 1.0, 1.0); return q.xyz / q.w; }
      void main() {
        if (texture2D(tProf, vUv).x > 0.99995) { gl_FragColor = vec4(1.0); return; }
        vec3 p = pos(vUv);
        vec3 dx1 = pos(vUv + vec2(px.x, 0.0)) - p, dx2 = p - pos(vUv - vec2(px.x, 0.0));
        vec3 dy1 = pos(vUv + vec2(0.0, px.y)) - p, dy2 = p - pos(vUv - vec2(0.0, px.y));
        vec3 n = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2));
        float giro = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
        float raio = 1.25, soma = 0.0, escTela = esc / -p.z;
        for (int i = 0; i < 12; i++) {
          float k = (float(i) + 0.5) / 12.0, ang = giro + float(i) * 2.39996;
          vec2 o = vec2(cos(ang), sin(ang)) * sqrt(k) * raio * escTela * vec2(px.x / px.y, 1.0);
          vec3 v = pos(vUv + o) - p; float dd = dot(v, v);
          soma += max(dot(v, n) - 0.02 + 0.0014 * p.z - 0.15 * sqrt(dd), 0.0) / (dd + 0.06) * smoothstep(raio * raio * 1.6, 0.0, dd);
        }
        float a = clamp(1.0 - soma * 0.26, 0.0, 1.0);
        // fora do lote o chão é liso e não precisa de oclusão
        float longe = distance((mundo * vec4(p, 1.0)).xz, vec2(3.5, 0.0));
        gl_FragColor = vec4(mix(a, 1.0, smoothstep(15.0, 21.0, longe)), 0.0, 0.0, 1.0);
      }`,
      { tProf: { value: null }, inv: { value: new THREE.Matrix4() }, mundo: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() }, esc: { value: 1 } });
    this.aoBorrao = passe(`varying vec2 vUv; uniform sampler2D t, tProf; uniform vec2 px; uniform vec2 nf;
      float z(vec2 uv) { float d = texture2D(tProf, uv).x * 2.0 - 1.0; return 2.0 * nf.x * nf.y / (nf.y + nf.x - d * (nf.y - nf.x)); }
      void main() { float z0 = z(vUv), s = 0.0, w = 0.0;
        for (int x = -2; x < 2; x++) for (int y = -2; y < 2; y++) {
          vec2 uv = vUv + (vec2(x, y) + 0.5) * px; float k = exp(-abs(z(uv) - z0) * 1.6) + 0.001; s += texture2D(t, uv).r * k; w += k; }
        gl_FragColor = vec4(s / w, 0.0, 0.0, 1.0); }`,
      { t: { value: null }, tProf: { value: null }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(1, 400) } });
    this.final = passe(`varying vec2 vUv; uniform sampler2D t, b1, b2, tAO; uniform float usaAO, forcaB, grao, tempo;
      void main() {
        vec3 c = texture2D(t, vUv).rgb;
        float ao = mix(1.0, texture2D(tAO, vUv).r, usaAO);
        c *= mix(vec3(ao), vec3(1.0), smoothstep(1.0, 3.0, max(c.r, max(c.g, c.b))));
        c += (texture2D(b1, vUv).rgb * 0.35 + texture2D(b2, vUv).rgb * 0.5) * forcaB;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 q = gl_FragColor.rgb; float l = dot(q, vec3(0.2126, 0.7152, 0.0722));
        q = mix(vec3(l), q, 1.16); q = mix(q, q * q * (3.0 - 2.0 * q), 0.42);
        float r = fract(sin(dot(gl_FragCoord.xy + tempo, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        gl_FragColor.rgb = q + r * grao;
      }`,
      { t: { value: null }, b1: { value: null }, b2: { value: null }, tAO: { value: null }, usaAO: { value: 1 }, forcaB: { value: 1 }, grao: { value: 0.022 }, tempo: { value: 0 } });
  }

  redimensionar(largura, altura) {
    if (!largura || !altura) return;
    this.largura = largura; this.altura = altura;
    const dpr = Math.min(window.devicePixelRatio || 1, this.movel ? 1.5 : 2) * this.escala;
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(largura, altura, false);
    const w = Math.max(2, Math.floor(largura * dpr)), h = Math.max(2, Math.floor(altura * dpr));
    this.rt.setSize(w, h);
    this.rtB.forEach((t, i) => { const d = i < 2 ? 4 : 12; t.setSize(Math.max(2, w / d | 0), Math.max(2, h / d | 0)); });
    this.rtAO.forEach((t) => t.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)));
    this.camera.aspect = largura / altura;
    this.linhas.material.uniforms.uTela.value.set(largura / 2, altura / 2);
    this.sujo = true;
  }

  horaAtual() { return this.modo === 'estudo' ? this.horaEstudo : tabela(HORAS, this.p, 1); }

  posicionarCamera(p) {
    const q = this.modo === 'estudo' ? CAMERA_ESTUDO : CAMERA[0].map((_, i) => tabela(CAMERA, p, i));
    const estreito = suave(1.25, 0.62, this.camera.aspect), cam = this.camera;
    const ang = ((q[1] + this.pont.x * 3.2) * Math.PI) / 180;
    const alt = (Math.max(2.2, q[2] + this.pont.y * 1.6 + estreito * 3) * Math.PI) / 180;
    const dist = q[3] * misturar(1, misturar(2.0, 1.72, suave(0, 0.3, p)), estreito) * (1 + (1 - this.intro) * 0.1);
    const alvo = new THREE.Vector3(q[4], q[5], q[6]);
    cam.position.set(Math.sin(ang) * Math.cos(alt), Math.sin(alt), Math.cos(ang) * Math.cos(alt)).multiplyScalar(dist).add(alvo);
    cam.fov = q[7]; cam.lookAt(alvo);
    const dx = q[8] * (1 - estreito), dy = misturar(q[9], this.modo === 'estudo' ? 0 : 0.1, estreito);
    cam.setViewOffset(1000 * cam.aspect, 1000, -dx * 1000 * cam.aspect, -dy * 1000, 1000 * cam.aspect, 1000);
    // névoa acompanha a distância para o fundo sumir sempre no mesmo ponto
    this.cena.fog.near = dist + 4; this.cena.fog.far = dist + 78;
  }

  iluminar(hora) {
    const l = luzDaHora(hora, this.luz), u = this.agua.material.uniforms;
    aplicarLuz(this.ceu, l); aplicarLuz(this.ceuReflexo, l);
    this.cena.fog.color.copy(l.horizonte);
    this.sol.color.copy(l.cor); this.sol.intensity = l.forca;
    this.sol.castShadow = true;
    this.sol.position.copy(l.dir).multiplyScalar(50).add(this.sol.target.position);
    this.sol.position.y = Math.max(this.sol.position.y, 2);
    this.renderer.toneMappingExposure = l.exposicao * 1.18;
    this.cena.environmentIntensity = l.ambiente;
    const chave = Math.round(hora * 9);
    if (chave !== this.chaveCeu) {
      this.chaveCeu = chave;
      const novo = this.pmrem.fromScene(this.cenaCeu, 0, 0.5, 100);
      if (this.env) this.env.dispose();
      this.env = novo; this.cena.environment = novo.texture;
    }
    u.uSol.value.copy(l.dir); u.uCorSol.value.copy(l.cor); u.uForca.value = l.forca;
    this.mat.terreno.color.set(0xc4c8c0).multiplyScalar(1 - 0.55 * l.noite);
    const casaPronta = this.modo === 'estudo' ? 1 : suave(0.74, 0.8, this.p);
    const aceso = suave(17.0, 17.9, hora) * casaPronta;
    // cada ambiente acende em um momento
    this.internas.forEach((q, i) => { q.intensity = q.userData.k * 34 * suave(17.0 + i * 0.13, 17.35 + i * 0.13, hora) * casaPronta; });
    this.foco.intensity = 70 * aceso;
    this.mat.lampada.emissiveIntensity = 7 * suave(17.0, 17.4, hora) * casaPronta;
    this.mat.pastilha.emissiveIntensity = 0.55 * aceso;
    this.noite = l.noite; this.final.u.forcaB.value = 0.5 + 0.9 * l.noite;
  }

  montar(p) {
    andamento(this.partes, p);
    const lin = this.linhas.material.uniforms, pla = this.planta.material.uniforms;
    lin.uTraco.value = suave(0, 0.62, this.intro);
    lin.uAltura.value = suave(0.34, 1, this.intro);
    lin.uOpaco.value = 0.85 * (1 - suave(0.4, 0.62, p));
    this.linhas.visible = lin.uOpaco.value > 0.01;
    pla.uTraco.value = this.intro * 1.15; pla.uOpaco.value = 1 - suave(0.08, 0.2, p);
    this.planta.visible = pla.uOpaco.value > 0.01;
    const enche = suave(0.52, 0.64, p);
    this.agua.visible = enche > 0.001; this.agua.position.y = misturar(-1.3, PISCINA.nivel, enche);
    const laje = suave(0.25, 0.41, p), teto = suave(0.47, 0.59, p);
    oclusao.uOclMax.value[0].x = misturar(-7.5, 12.5, laje); oclusao.uOclForca.value[0] = 0.72 * suave(0, 0.2, laje);
    oclusao.uOclMax.value[1].x = misturar(-7.3, 12.3, teto); oclusao.uOclForca.value[1] = 0.62 * suave(0, 0.2, teto);
  }

  quadro(dt) {
    const r = this.renderer;
    if (!this.largura) return;
    this.tempo += dt; oclusao.uVento.value = this.tempo; this.agua.material.uniforms.uTempo.value = this.tempo;
    if (this.intro < 1) this.intro = Math.min(1, this.intro + dt / 1.35);
    this.p += (this.alvoP - this.p) * (1 - Math.exp(-dt * 7));
    if (Math.abs(this.alvoP - this.p) < 0.0002) this.p = this.alvoP;
    this.pont.lerp(this.pontAlvo, 1 - Math.exp(-dt * 3.5));
    const p = this.modo === 'estudo' ? 1 : this.p, hora = this.horaAtual();
    this.montar(p); this.posicionarCamera(p); this.iluminar(hora);
    const chave = `${p.toFixed(4)}|${hora.toFixed(3)}`;
    if (chave !== this.chaveSombra) { this.chaveSombra = chave; r.shadowMap.needsUpdate = true; }

    this.camera.updateProjectionMatrix();
    if (this.agua.visible) this.agua.atualizarReflexo(r, this.cena, this.camera, [this.linhas, this.planta]);
    r.setRenderTarget(this.rt); r.clear(); r.render(this.cena, this.camera);
    const w = this.rt.width, h = this.rt.height;
    if (this.comOclusao) {
      const a = this.ao.u; a.tProf.value = this.rt.depthTexture; a.inv.value.copy(this.camera.projectionMatrixInverse); a.mundo.value.copy(this.camera.matrixWorld);
      a.px.value.set(1 / w, 1 / h); a.esc.value = this.camera.projectionMatrix.elements[5] * 0.5;
      this.ao.desenhar(r, this.rtAO[0]);
      const b = this.aoBorrao.u; b.t.value = this.rtAO[0].texture; b.tProf.value = this.rt.depthTexture; b.px.value.set(2 / w, 2 / h);
      this.aoBorrao.desenhar(r, this.rtAO[1]);
    }
    const [b0, b1, b2, b3] = this.rtB;
    this.brilho.u.t.value = this.rt.texture; this.brilho.u.px.value.set(2 / w, 2 / h); this.brilho.desenhar(r, b0);
    const borrar = (de, para, x, y) => { this.borrao.u.t.value = de.texture; this.borrao.u.d.value.set(x / para.width, y / para.height); this.borrao.desenhar(r, para); };
    borrar(b0, b1, 1, 0); borrar(b1, b0, 0, 1); borrar(b0, b2, 1, 0); borrar(b2, b3, 0, 1); borrar(b3, b2, 1.8, 0); borrar(b2, b3, 0, 1.8);
    const f = this.final.u; f.t.value = this.rt.texture; f.b1.value = b0.texture; f.b2.value = b3.texture;
    f.tAO.value = this.rtAO[1].texture; f.usaAO.value = this.comOclusao ? 0.9 : 0; f.tempo.value = this.tempo % 7;
    this.final.desenhar(r, null);
    if (this.aoQuadro) this.aoQuadro(p, hora);
  }

  // Reduz a resolução se a placa de vídeo não acompanhar.
  medir(dt) {
    if (document.hidden) return;
    this.quadros.push(dt);
    if (this.quadros.length < 45) return;
    const media = this.quadros.slice(8).reduce((a, b) => a + b, 0) / (this.quadros.length - 8);
    this.quadros = [];
    if (media > 0.026 && this.escala > 0.62) {
      if (this.comOclusao) this.comOclusao = false; else this.escala *= 0.8;
      this.redimensionar(this.largura, this.altura);
    }
  }

  iniciar() {
    if (this.rodando) return;
    this.rodando = true; let antes = performance.now();
    const passo = (agora) => {
      if (!this.rodando) return;
      const dt = Math.min(0.1, (agora - antes) / 1000); antes = agora;
      this.medir(dt); this.quadro(dt);
      this.id = requestAnimationFrame(passo);
    };
    this.id = requestAnimationFrame(passo);
  }

  parar() { this.rodando = false; cancelAnimationFrame(this.id); }
}
