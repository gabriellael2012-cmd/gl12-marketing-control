// Planta baixa desenhada em canvas e deitada no terreno.
import * as THREE from 'three';
import { PISCINA } from './casa-balanco.js';

const ESC = 52, X0 = -14, X1 = 23, Z0 = -9, Z1 = 11;

export function criarPlanta(tinta) {
  const c = document.createElement('canvas');
  c.width = (X1 - X0) * ESC; c.height = (Z1 - Z0) * ESC;
  const g = c.getContext('2d');
  const X = (x) => (x - X0) * ESC, Z = (z) => (z - Z0) * ESC;
  g.strokeStyle = g.fillStyle = tinta; g.lineCap = 'butt';
  const linha = (x0, z0, x1, z1, l = 3, traco = []) => { g.lineWidth = l; g.setLineDash(traco); g.beginPath(); g.moveTo(X(x0), Z(z0)); g.lineTo(X(x1), Z(z1)); g.stroke(); };
  const ret = (x0, z0, x1, z1, l = 3, traco = []) => { g.lineWidth = l; g.setLineDash(traco); g.strokeRect(X(x0), Z(z0), (x1 - x0) * ESC, (z1 - z0) * ESC); };
  const cheio = (x0, z0, x1, z1) => g.fillRect(X(x0), Z(z0), (x1 - x0) * ESC, (z1 - z0) * ESC);
  const texto = (t, x, z, tam = 26, giro = 0) => { g.save(); g.translate(X(x), Z(z)); g.rotate(giro); g.font = `500 ${tam}px "Mona Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); };

  // eixos com balões
  [[-7.2, 'A'], [-0.4, 'B'], [5.5, 'C'], [12.5, 'D']].forEach(([x, n]) => {
    linha(x, -7.3, x, 8.6, 1.6, [26, 8, 5, 8]); g.setLineDash([]); g.lineWidth = 3; g.beginPath(); g.arc(X(x), Z(9.2), 30, 0, 7); g.stroke(); texto(n, x, 9.22, 32);
  });
  [[-3.75, '1'], [2.75, '2']].forEach(([z, n]) => {
    linha(-11.4, z, 20, z, 1.6, [26, 8, 5, 8]); g.setLineDash([]); g.lineWidth = 3; g.beginPath(); g.arc(X(-12), Z(z), 30, 0, 7); g.stroke(); texto(n, -12, z + 0.02, 32);
  });
  // base e projeção da laje
  ret(-8.5, -4.6, 7, 5, 3); ret(-7.5, -4, 12.5, 3.4, 4, [24, 14]);
  // paredes
  cheio(-7.2, -3.6, -3.4, -3.3); cheio(-7.2, 2.3, -3.4, 2.6); cheio(-7.2, -3.6, -6.9, 2.6); cheio(-3.7, -3.6, -3.4, 2.6); cheio(-3.4, -3.65, 2, -3.4);
  [[2, -3.4, 5.6, -3.4], [5.6, -3.4, 5.6, 2.2], [-3.4, 2.2, 5.6, 2.2]].forEach((l) => { linha(...l, 7); });
  [[5.5, 2.75], [-0.4, 2.75], [5.5, -3.75], [-0.4, -3.75]].forEach(([x, z]) => cheio(x - 0.4, z - 0.18, x + 0.4, z + 0.18));
  // escada
  ret(-6.36, 3.5, -1.6, 4.7, 3); for (let i = 1; i < 17; i++) linha(-1.6 - i * 0.28, 3.5, -1.6 - i * 0.28, 4.7, 2);
  linha(-1.8, 4.1, -5.9, 4.1, 3); g.beginPath(); g.moveTo(X(-6.2), Z(4.1)); g.lineTo(X(-5.8), Z(3.95)); g.lineTo(X(-5.8), Z(4.25)); g.fill();
  // móveis
  ret(-2.4, -2.35, 0.9, -1.25, 2.4); ret(-2.4, -1.25, -1.5, 0.3, 2.4); ret(-0.9, -0.5, 0.6, 0.5, 2.4); ret(3.1, -1.7, 5.1, 0.7, 2.4);
  // piscina e deque
  const P = PISCINA; ret(P.x0, P.z0, P.x1, P.z1, 6); ret(P.x0 - 0.45, P.z0 - 0.45, P.x1 + 0.45, P.z1 + 0.45, 2);
  for (let i = 0; i < 4; i++) linha(P.x0 + 6 + i * 0.7, P.z1 - 0.8, P.x0 + 8.6 + i * 0.35, P.z1 - 3.4 + i * 0.7, 2);
  // cotas
  const cota = (a, b, z, t) => { linha(a, z, b, z, 2); [a, b].forEach((x) => linha(x - 0.14, z + 0.14, x + 0.14, z - 0.14, 4)); texto(t, (a + b) / 2, z - 0.38, 30); };
  cota(-7.2, -0.4, 7.4, '6,80'); cota(-0.4, 5.5, 7.4, '5,90'); cota(5.5, 12.5, 7.4, '7,00');
  // norte: a frente da casa olha para ele
  g.setLineDash([]); g.lineWidth = 3; g.beginPath(); g.arc(X(20.6), Z(8), 48, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(X(20.6), Z(9.3)); g.lineTo(X(20.25), Z(7.6)); g.lineTo(X(20.95), Z(7.6)); g.fill(); texto('N', 20.6, 9.75, 34);

  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(X1 - X0, Z1 - Z0).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { t: { value: t }, uTraco: { value: 0 }, uOpaco: { value: 1 }, uCor: { value: new THREE.Color(tinta) } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform float uTraco, uOpaco; uniform vec3 uCor;
        void main() { float d = distance(vUv * vec2(1.85, 1.0), vec2(0.85, 0.5)); float a = texture2D(t, vUv).a * smoothstep(uTraco * 1.4, uTraco * 1.4 - 0.12, d);
          gl_FragColor = vec4(uCor, a * uOpaco); if (a < 0.01) discard; }`,
    }),
  );
  m.position.set((X0 + X1) / 2, 0.05, (Z0 + Z1) / 2); m.renderOrder = 4;
  return m;
}
