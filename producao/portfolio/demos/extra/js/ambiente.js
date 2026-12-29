// Céu, posição real do sol e água com reflexo.
import * as THREE from 'three';
import { suave } from './kit.js';

const LAT = (23.5 * Math.PI) / 180, DEC = (23.4 * Math.PI) / 180;

// Direção do sol em 21 de junho, latitude 23,5 sul. x = oeste, z = norte.
export function direcaoSol(hora, alvo = new THREE.Vector3()) {
  const H = ((hora - 12) * 15 * Math.PI) / 180;
  return alvo.set(
    Math.cos(DEC) * Math.sin(H),
    Math.cos(DEC) * Math.cos(LAT) * Math.cos(H) - Math.sin(DEC) * Math.sin(LAT),
    Math.cos(DEC) * Math.sin(LAT) * Math.cos(H) + Math.sin(DEC) * Math.cos(LAT),
  );
}

// [altura do sol em graus, cor do sol, força, céu alto, horizonte, luz ambiente, exposição]
const PALETA = [
  [-24, '#8fa3ff', 0.0, '#0e1538', '#3a3563', 1.25, 1.15],
  [-12, '#8fa3ff', 0.0, '#18204f', '#5f4676', 1.25, 1.14],
  [-5, '#ff8f66', 0.0, '#2b3a72', '#c0708c', 1.05, 1.06],
  [0, '#ff8a55', 0.5, '#4d659c', '#eb9a86', 0.9, 1.0],
  [5, '#ffa765', 3.2, '#6f8fb8', '#f0bf9f', 0.85, 0.96],
  [14, '#ffd3a1', 4.2, '#7ea5c4', '#e6d6c8', 0.8, 0.94],
  [30, '#fff0dc', 4.4, '#6fa5cb', '#d3e0e5', 0.8, 0.94],
  [60, '#fff6ea', 4.4, '#7fabc8', '#d6e0e2', 0.8, 0.92],
].map((l) => [l[0], new THREE.Color(l[1]), l[2], new THREE.Color(l[3]), new THREE.Color(l[4]), l[5], l[6]]);

export function luzDaHora(hora, s) {
  direcaoSol(hora, s.dir);
  const graus = (Math.asin(s.dir.y) * 180) / Math.PI;
  let i = 0;
  while (i < PALETA.length - 2 && graus > PALETA[i + 1][0]) i++;
  const a = PALETA[i], b = PALETA[i + 1], t = Math.min(1, Math.max(0, (graus - a[0]) / (b[0] - a[0])));
  s.cor.lerpColors(a[1], b[1], t); s.forca = a[2] + (b[2] - a[2]) * t;
  s.alto.lerpColors(a[3], b[3], t); s.horizonte.lerpColors(a[4], b[4], t);
  s.ambiente = a[5] + (b[5] - a[5]) * t; s.exposicao = a[6] + (b[6] - a[6]) * t;
  s.noite = 1 - suave(-9, 5, graus);
  s.graus = graus;
  return s;
}
export const novoEstadoDeLuz = () => ({
  dir: new THREE.Vector3(), cor: new THREE.Color(), alto: new THREE.Color(), horizonte: new THREE.Color(),
  forca: 0, ambiente: 1, exposicao: 1, noite: 0, graus: 0,
});

export function criarCeu(raio = 180) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uAlto: { value: new THREE.Color() }, uHorizonte: { value: new THREE.Color() }, uSol: { value: new THREE.Vector3(0, 1, 0) },
      uCorSol: { value: new THREE.Color() }, uForca: { value: 0 }, uNoite: { value: 0 }, uChao: { value: new THREE.Color(0x8b9186) }, uReflexo: { value: 0 },
    },
    vertexShader: `varying vec3 vDir; void main() { vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 uAlto, uHorizonte, uSol, uCorSol, uChao; uniform float uForca, uNoite, uReflexo;
      float serra(float a, float s, float h) {
        return h * (0.55 + 0.28 * sin(a * 3.0 + s) + 0.2 * sin(a * 7.0 + s * 2.3) + 0.09 * sin(a * 17.0 + s * 4.1) + 0.03 * sin(a * 41.0 + s));
      }
      float sorte(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec3 d = normalize(vDir);
        float y = max(d.y, 0.0);
        vec3 c = mix(uHorizonte, uAlto, pow(smoothstep(0.0, 0.75, y), 0.62));
        float s = max(dot(d, normalize(uSol)), 0.0);
        c += uCorSol * (pow(s, 7.0) * 0.16 + pow(s, 60.0) * 0.35) * smoothstep(-0.25, 0.1, uSol.y) * (0.35 + 0.65 * step(0.001, uForca));
        if (d.y > 0.08) {
          vec2 q = vec2(atan(d.x, d.z) * 90.0, d.y * 110.0), cel = floor(q);
          float e = sorte(cel);
          float r = length(fract(q) - 0.5 - (vec2(sorte(cel + 3.1), sorte(cel + 7.7)) - 0.5) * 0.7);
          c += vec3(0.9, 0.93, 1.0) * step(0.985, e) * smoothstep(0.13, 0.0, r) * uNoite * smoothstep(0.08, 0.4, d.y) * 0.9;
        }
        float a = atan(d.x, d.z);
        vec3 morro = mix(uAlto * 0.62, uAlto * 0.3, 0.35 + 0.3 * uNoite);
        c = mix(c, mix(uHorizonte, morro, 0.22), smoothstep(-0.0012, 0.0012, serra(a, 1.0, 0.085) - d.y));
        c = mix(c, mix(uHorizonte, morro, 0.42), smoothstep(-0.0012, 0.0012, serra(a, 4.2, 0.052) - d.y));
        c = mix(c, mix(uHorizonte, morro, 0.62), smoothstep(-0.0012, 0.0012, serra(a, 7.9, 0.026) - d.y) * (1.0 - uReflexo));
        if (d.y < 0.0) c = mix(uHorizonte, uChao * (uHorizonte * 0.6 + uCorSol * uForca * 0.12), uReflexo);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(raio, 48, 32), m);
  ceu.frustumCulled = false; ceu.renderOrder = -10;
  return ceu;
}

export function aplicarLuz(ceu, luz) {
  const u = ceu.material.uniforms;
  u.uAlto.value.copy(luz.alto); u.uHorizonte.value.copy(luz.horizonte); u.uSol.value.copy(luz.dir);
  u.uCorSol.value.copy(luz.cor); u.uForca.value = luz.forca; u.uNoite.value = luz.noite;
}

/* Água: reflexo planar com ondulação leve sobre a cuba de pastilhas. */
export class Agua extends THREE.Mesh {
  constructor(largura, fundo, tamanho = 512) {
    const alvo = new THREE.WebGLRenderTarget(tamanho, tamanho, { type: THREE.HalfFloatType, samples: 0 });
    super(new THREE.PlaneGeometry(largura, fundo).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: {
        uReflexo: { value: alvo.texture }, uMatriz: { value: new THREE.Matrix4() }, uTempo: { value: 0 },
        uTinta: { value: new THREE.Color(0x1d7f86) }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uCorSol: { value: new THREE.Color() }, uForca: { value: 0 },
      },
      vertexShader: `
        uniform mat4 uMatriz; varying vec4 vProj; varying vec3 vMundo;
        void main() { vec4 w = modelMatrix * vec4(position, 1.0); vMundo = w.xyz; vProj = uMatriz * w; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        uniform sampler2D uReflexo; uniform float uTempo, uForca; uniform vec3 uTinta, uSol, uCorSol;
        varying vec4 vProj; varying vec3 vMundo;
        vec2 onda(vec2 p) {
          float t = uTempo;
          return vec2(
            cos(p.x * 1.7 + p.y * 0.8 + t * 0.9) * 0.5 + cos(p.x * 3.9 - p.y * 2.7 - t * 1.3) * 0.3 + cos(p.x * 9.1 + p.y * 7.3 + t * 2.1) * 0.12,
            cos(p.y * 2.1 - p.x * 0.6 + t * 0.7) * 0.5 + cos(p.y * 4.7 + p.x * 3.1 - t * 1.1) * 0.3 + cos(p.y * 10.3 - p.x * 6.1 - t * 1.9) * 0.12);
        }
        void main() {
          vec2 o = onda(vMundo.xz);
          vec3 n = normalize(vec3(o.x * 0.035, 1.0, o.y * 0.035));
          vec3 v = normalize(cameraPosition - vMundo);
          float f = 0.06 + 0.94 * pow(1.0 - max(dot(n, v), 0.0), 3.4);
          vec2 uv = vProj.xy / vProj.w + n.xz * 0.32;
          vec3 r = texture2D(uReflexo, clamp(uv, 0.002, 0.998)).rgb;
          float brilho = pow(max(dot(reflect(-v, normalize(vec3(o.x * 0.09, 1.0, o.y * 0.09))), uSol), 0.0), 420.0) * uForca * 3.0;
          float a = clamp(f + 0.12, 0.0, 0.96);
          vec3 c = mix(uTinta * (0.25 + uForca * 0.08), r, f / a);
          gl_FragColor = vec4(c + uCorSol * brilho, clamp(a + brilho, 0.0, 1.0));
        }`,
    }));
    this.alvo = alvo; this.camReflexo = new THREE.PerspectiveCamera(); this.renderOrder = 2;
  }

  atualizarReflexo(renderer, cena, camera, esconder = []) {
    const h = this.position.y, cr = this.camReflexo;
    camera.updateMatrixWorld();
    if (camera.position.y <= h + 0.05) return;
    const pos = camera.position, frente = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const cima = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    cr.position.set(pos.x, 2 * h - pos.y, pos.z);
    cr.up.set(-cima.x, cima.y, -cima.z);
    cr.lookAt(cr.position.x + frente.x, cr.position.y - frente.y, cr.position.z + frente.z);
    cr.near = camera.near; cr.far = camera.far;
    cr.projectionMatrix.copy(camera.projectionMatrix);
    cr.projectionMatrix.elements[9] *= -1; // a imagem espelhada inverte o deslocamento vertical
    cr.updateMatrixWorld(); cr.matrixWorldInverse.copy(cr.matrixWorld).invert();
    this.material.uniforms.uMatriz.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(cr.projectionMatrix).multiply(cr.matrixWorldInverse);
    // recorta tudo o que está abaixo da água
    const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -h + 0.02).applyMatrix4(cr.matrixWorldInverse);
    const clip = new THREE.Vector4(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
    const e = cr.projectionMatrix.elements, q = new THREE.Vector4();
    q.x = (Math.sign(clip.x) + e[8]) / e[0]; q.y = (Math.sign(clip.y) + e[9]) / e[5]; q.z = -1; q.w = (1 + e[10]) / e[14];
    clip.multiplyScalar(2 / clip.dot(q));
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    cr.projectionMatrixInverse.copy(cr.projectionMatrix).invert();

    const antes = [this, ...esconder].map((o) => [o, o.visible]);
    antes.forEach(([o]) => { o.visible = false; });
    const alvoAntes = renderer.getRenderTarget();
    renderer.setRenderTarget(this.alvo); renderer.clear(); renderer.render(cena, cr);
    renderer.setRenderTarget(alvoAntes);
    antes.forEach(([o, v]) => { o.visible = v; });
  }
}
