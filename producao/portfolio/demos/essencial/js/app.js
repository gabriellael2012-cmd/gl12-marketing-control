// Página: liga o scroll às poses da xícara, ao cardápio e ao painel de WhatsApp.
const raiz = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = t => t * t * (3 - 2 * t);

const retrato = matchMedia('(max-aspect-ratio: 4/5)');
const secoes = $$('[data-fundo]');
const botoes = $$('#bebidas button');
const el = {
  menu: $('#cardapio'), torra: $('#torra'), hora: $('#horario'), fim: $('#contato'),
  graus: $('#graus'), relogio: $('#relogio'), acao: $('.fim-acao'), zap: $('.zap'), topo: $('.topo')
};
let bebidaAtiva = 'coado';
let bebidaEspiada = null;

/* ---------- navegação por âncora ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const alvo = $(a.getAttribute('href'));
  if (!alvo) return;
  e.preventDefault();
  alvo.scrollIntoView({ behavior: raiz.classList.contains('vivo') ? 'smooth' : 'auto' });
  alvo.setAttribute('tabindex', '-1');
  alvo.focus({ preventScroll: true });
});

/* ---------- painel de WhatsApp (demonstração) ---------- */
const painel = $('#painel');
let origem = null;
function abrePainel(de) {
  origem = de;
  const nome = $(`[data-bebida="${bebidaAtiva}"] .nome`).textContent.toLowerCase();
  $('#mensagem').textContent = mexeuNoCardapio
    ? `Oi! Vi o cardápio e fiquei com vontade de um ${nome}.`
    : 'Oi! Quero saber do café de hoje.';
  painel.hidden = false;
  el.zap.setAttribute('aria-expanded', 'true');
  $('#fechar').focus({ preventScroll: true });
}
function fechaPainel() {
  if (painel.hidden) return;
  painel.hidden = true;
  el.zap.setAttribute('aria-expanded', 'false');
  if (origem) origem.focus({ preventScroll: true });
}
let mexeuNoCardapio = false;
$$('[data-zap]').forEach(b => b.addEventListener('click', () => (painel.hidden ? abrePainel(b) : fechaPainel())));
$('#fechar').addEventListener('click', fechaPainel);
document.addEventListener('keydown', e => { if (e.key === 'Escape') fechaPainel(); });
document.addEventListener('pointerdown', e => {
  if (!painel.hidden && !painel.contains(e.target) && !e.target.closest('[data-zap]')) fechaPainel();
});

/* ---------- cardápio ---------- */
function marcaBebida(nome) {
  if (nome === bebidaAtiva) return;
  bebidaAtiva = nome;
  botoes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bebida === nome)));
}
const trecho = s => Math.max(1, s.offsetHeight - innerHeight);
botoes.forEach((b, i) => {
  b.addEventListener('click', () => {
    mexeuNoCardapio = true;
    if (!raiz.classList.contains('vivo')) return marcaBebida(b.dataset.bebida);
    bebidaEspiada = null;
    // leva a página até o ponto do scroll em que essa bebida está servida
    scrollTo({ top: el.menu.offsetTop + trecho(el.menu) * ((i + 0.5) / botoes.length), behavior: 'smooth' });
  });
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') bebidaEspiada = b.dataset.bebida; });
  b.addEventListener('pointerleave', () => { bebidaEspiada = null; });
});

/* ---------- cores do topo e do botão conforme a seção embaixo deles ---------- */
function corEm(y) {
  let s = secoes[0];
  for (const x of secoes) if (x.getBoundingClientRect().top <= y) s = x;
  return s;
}
const TINTA = { vinho: 'var(--vinho)', rosa: 'var(--rosa)', louca: 'var(--louca)' };
function pintaFixos() {
  const cima = corEm(32), baixo = corEm(innerHeight - 50);
  raiz.style.setProperty('--topo-tinta', TINTA[cima.dataset.tinta]);
  raiz.style.setProperty('--zap-fundo', TINTA[baixo.dataset.tinta]);
  raiz.style.setProperty('--zap-tinta', baixo.dataset.fundo);
  const acaoVisivel = baixo === el.fim && el.acao.getBoundingClientRect().top < innerHeight;
  const some = acaoVisivel && (!raiz.classList.contains('vivo') || el.acao.classList.contains('ativo'));
  el.zap.classList.toggle('some', some);
}

/* ---------- textos que andam com o scroll ---------- */
const progresso = s => limita((scrollY - s.offsetTop) / trecho(s));
const passos = $$('#passos li'), horas = $$('#horas li');
const TEMPERATURA = [[0, 25], [0.24, 150], [0.5, 196], [0.7, 212], [0.92, 30], [1, 25]];
function interpola(tabela, p) {
  for (let i = 1; i < tabela.length; i++) {
    if (p <= tabela[i][0]) {
      const [a, va] = tabela[i - 1], [b, vb] = tabela[i];
      return va + (vb - va) * ((p - a) / (b - a));
    }
  }
  return tabela[tabela.length - 1][1];
}
const ativa = (lista, n) => lista.forEach((li, i) => li.classList.toggle('ativo', i === n));
const texto = (no, t) => { if (no.textContent !== t) no.textContent = t; };

function atualizaTextos() {
  if (!raiz.classList.contains('vivo')) return pintaFixos();
  marcaBebida(botoes[Math.min(botoes.length - 1, Math.floor(progresso(el.menu) * botoes.length))].dataset.bebida);

  const pt = progresso(el.torra);
  texto(el.graus, String(Math.round(interpola(TEMPERATURA, pt))));
  ativa(passos, pt < 0.17 ? 0 : pt < 0.42 ? 1 : pt < 0.74 ? 2 : 3);

  const min = Math.round((7 + 12 * faseRelogio(progresso(el.hora))) * 6) * 10;
  texto(el.relogio, `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`);
  ativa(horas, min < 570 ? 0 : min < 840 ? 1 : min < 1080 ? 2 : 3);

  el.acao.classList.toggle('ativo', progresso(el.fim) > 0.8);
  // na saída, o texto apaga antes de cruzar com a xícara
  $('.hero-pe').classList.toggle('saiu', scrollY > innerHeight * 0.14);
  $('.torra-texto').classList.toggle('saiu', scrollY > el.torra.offsetTop + trecho(el.torra) + innerHeight * 0.08);
  // solta o palco final do sticky: o Chromium apagava parte do canvas na chegada do rodapé
  el.fim.classList.toggle('solto', scrollY >= el.fim.offsetTop + trecho(el.fim));
  pintaFixos();
}
const faseRelogio = p => limita((p - 0.06) / 0.86);

// o menu sai da frente ao descer e volta ao subir
let ultimo = scrollY;
addEventListener('scroll', () => {
  if (Math.abs(scrollY - ultimo) > 6) {
    el.topo.classList.toggle('some', scrollY > ultimo && scrollY > innerHeight * 0.5);
    ultimo = scrollY;
  }
  atualizaTextos();
}, { passive: true });
addEventListener('resize', atualizaTextos);
atualizaTextos();

/* ================================================================== */
/* Poses da xícara ao longo da página                                 */
/* ================================================================== */

const GRAU = Math.PI / 180;
const alcaNaHora = h => (90 - 30 * h) * GRAU;

const BASE = {
  el: 24, az: 0, d: 9, alvo: 0.55, ox: 0, oy: 0, x: 0, y: 0, tx: 0, tz: 0, rot: alcaNaHora(3.8),
  nivel: 1, pires: 0, graos: 0, torra: 0, volta: 0, vapor: 1, fio: 0, sombra: 1, recado: 0, ptr: 1
};

// Celular: a xícara vista de cima ocupa exatamente o vão acima do texto da seção.
function encaixeNoTopo(secao, bloco) {
  const teto = 56;
  const base = $(bloco).getBoundingClientRect().top - $('.palco', secao).getBoundingClientRect().top - 12;
  const tam = Math.max(120, Math.min(base - teto, innerWidth * 0.885));
  const centro = Math.max(teto + tam / 2, base - tam / 2 - 14);
  return { d: 7.2 * innerHeight / tam, oy: 1 - 2 * centro / innerHeight };
}

function poses(emPe) {
  const p = (extra, de = BASE) => ({ ...de, ...extra });
  const hero = p(emPe
    ? { el: 27, d: 15.5, ox: 0.02, oy: limita(-0.1 + (844 - innerHeight) * 0.00115, -0.16, 0.12) }
    : { el: 25, d: 8.5, ox: 0.62, oy: -0.26, az: -4, rot: alcaNaHora(4.7) });
  const menu = p(emPe
    ? { el: 85, ...encaixeNoTopo(el.menu, '.cardapio-lista'), vapor: 0, alvo: 0.4, rot: alcaNaHora(4.2) }
    : { el: 85, d: 7.7, ox: 0.5, oy: -0.02, vapor: 0, alvo: 0.4, rot: alcaNaHora(4.2) });
  const grao = p(emPe
    ? { el: 12, d: 19, oy: 0.18, tx: 0.5, tz: 0.38, nivel: 0, pires: -10, vapor: 0, sombra: 0, rot: alcaNaHora(3.4) }
    : { el: 12, d: 10.5, ox: 0.3, oy: -0.06, tx: 0.5, tz: 0.38, nivel: 0, pires: -5, vapor: 0, sombra: 0, rot: alcaNaHora(3.4) });
  const relogio = p(emPe
    ? { el: 88, ...encaixeNoTopo(el.hora, '.horario-texto h2'), vapor: 0, rot: alcaNaHora(7), alvo: 0.3, ptr: 0.5 }
    : { el: 88, d: 8.6, ox: 0.44, vapor: 0, rot: alcaNaHora(7), alvo: 0.3, ptr: 0.5 });
  const fim = p({ el: 40, d: emPe ? 18 : 9.5, oy: emPe ? 0.1 : -0.02, rot: alcaNaHora(20), recado: 1 }, BASE);
  return { hero, menu, grao, relogio, fim, emPe };
}

function monteRoteiro(emPe) {
  const P = poses(emPe);
  const H = innerHeight;
  const topo = s => s.offsetTop;
  const em = (s, f) => topo(s) + trecho(s) * f;
  const q = [];
  const add = (s, pose, linear) => q.push({ s, pose, linear });

  add(0, P.hero);
  add(topo(el.menu), P.menu);
  add(em(el.menu, 1), { ...P.menu, rot: alcaNaHora(4.8), el: 88 });

  // torra: a faixa rosa cobre a troca de cena
  const antes = topo(el.torra) - H * 0.9;
  const g = P.grao;
  add(antes, { ...g, tx: 0.1, tz: 0.05, oy: g.oy - 0.5 });
  add(em(el.torra, 0.0), { ...g, graos: 0.25 });
  add(em(el.torra, 0.16), { ...g, graos: 1, torra: 0.04, volta: 0.5, tz: 0.55, rot: alcaNaHora(3) });
  add(em(el.torra, 0.5), { ...g, graos: 1, torra: 0.56, volta: 1.7, tx: 0.62, tz: -0.12, rot: alcaNaHora(2.4) }, true);
  add(em(el.torra, 0.8), { ...g, graos: 1, torra: 1, volta: 2.7, tx: 0.45, tz: 0.3, rot: alcaNaHora(3) }, true);
  add(em(el.torra, 1), { ...g, graos: 0, torra: 1, volta: 3.2, tx: 0.1, tz: 0, pires: -1.6, el: 20 });

  // passagem amarelo > cereja: o café cai e enche a xícara
  // fio: 0 antes de cair, 1 tocando o fundo, 2 já terminou
  const r = { ...P.relogio, fio: 2 }, t0 = topo(el.hora);
  const cai = { ...g, el: 24, tx: 0, tz: 0, pires: 0, torra: 1, volta: 3.3, sombra: 1, rot: alcaNaHora(4) };
  add(t0 - H * 0.72, { ...cai, fio: 0 });
  add(t0 - H * 0.5, { ...cai, fio: 1 });
  add(t0 - H * 0.18, { ...cai, fio: 1.15, nivel: 0.92, el: 40, rot: alcaNaHora(5) });
  add(t0 - H * 0.02, { ...r, el: 70, rot: alcaNaHora(6.4) });
  add(em(el.hora, 0.06), { ...r });
  add(em(el.hora, 0.92), { ...r, rot: alcaNaHora(19) }, true);
  add(em(el.hora, 1), { ...r, rot: alcaNaHora(19) });

  // fim: a câmera mergulha e o café acaba
  const f = { ...P.fim, fio: 2 }, tf = topo(el.fim);
  const dentro = { ...f, el: 87, alvo: 0.2, ptr: 0.45, vapor: 0, recado: 1, rot: alcaNaHora(21), oy: emPe ? 0.1 : 0.12 };
  add(tf - H * 0.6, { ...f, oy: f.oy - 0.3 });
  add(tf + H * 0.1, { ...f, el: 44 });
  add(em(el.fim, 0.42), { ...dentro, d: emPe ? 9.5 : 4.6, nivel: 0.8 });
  add(em(el.fim, 0.8), { ...dentro, d: emPe ? 5.6 : 3.7, nivel: 0 });
  add(em(el.fim, 1), { ...dentro, d: emPe ? 5.3 : 3.6, nivel: 0 });
  // e sobe junto com a página quando o rodapé chega
  add(tf + el.fim.offsetHeight, { ...dentro, d: emPe ? 5.3 : 3.6, nivel: 0, oy: dentro.oy + 2 }, true);
  return q;
}

const NUMEROS = Object.keys(BASE);
const saida = { ...BASE };
function poseEm(q, s) {
  let i = 1;
  while (i < q.length - 1 && q[i].s < s) i++;
  const a = q[i - 1], b = q[i];
  let t = limita((s - a.s) / Math.max(1, b.s - a.s));
  if (!b.linear) t = suave(t);
  for (const n of NUMEROS) saida[n] = a.pose[n] + (b.pose[n] - a.pose[n]) * t;
  return saida;
}

/* ================================================================== */
/* Liga o 3D                                                          */
/* ================================================================== */

async function ligaCena() {
  const canvas = $('#cena');
  const { criaCena, BEBIDAS } = await import('./cena.js');
  const nitido = new URLSearchParams(location.search).has('nitido');
  const cena = criaCena(canvas, { retrato: retrato.matches, nitido });

  let roteiro = [];
  let visivel = true, quadro = 0, antes = 0, tempo = 0, chegada = 0;
  let rolagem = scrollY;
  const ponteiro = { x: 0, y: 0 };

  const mede = () => {
    cena.redimensiona(canvas.clientWidth, canvas.clientHeight, retrato.matches);
    roteiro = monteRoteiro(retrato.matches);
  };
  mede();
  addEventListener('resize', mede);
  // o canvas muda quando o iframe muda; o body muda quando o texto quebra diferente
  const olho = new ResizeObserver(mede);
  olho.observe(canvas);
  olho.observe(document.body);

  addEventListener('pointermove', e => {
    ponteiro.x = (e.clientX / innerWidth) * 2 - 1;
    ponteiro.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  raiz.addEventListener('pointerleave', () => { ponteiro.x = ponteiro.y = 0; });
  addEventListener('pointerdown', () => cena.toque(0.7, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6), { passive: true });

  function desenha(agora) {
    quadro = requestAnimationFrame(desenha);
    const dtReal = Math.min(0.25, (agora - antes) / 1000 || 0.016);
    const dt = Math.min(0.05, dtReal);
    antes = agora;
    // uma faixa opaca cobrindo a tela inteira esconde a xícara: nem desenha
    if (coberta()) return;
    tempo += dt;
    chegada += dtReal;

    rolagem += (scrollY - rolagem) * (1 - Math.exp(-dtReal * 9));
    if (Math.abs(scrollY - rolagem) < 0.3) rolagem = scrollY;
    const pose = poseEm(roteiro, rolagem);
    entrada(pose, chegada);

    const nome = bebidaEspiada || (scrollY < el.torra.offsetTop - innerHeight ? bebidaAtiva : 'coado');
    cena.desenha(pose, BEBIDAS[nome], ponteiro, corEm(innerHeight * 0.6).dataset.fundo, tempo, dt);
  }

  // Entrada: a xícara gira para dentro da página enquanto o café cai e enche.
  function entrada(pose, t) {
    const perto = 1 - limita(rolagem / (innerHeight * 0.4));
    if (t > 3 || perto <= 0) return;
    const c = 1 - Math.pow(1 - limita(t / 1.05), 4);
    const falta = (1 - c) * perto;
    pose.rot += falta * 3.4;
    pose.oy -= falta * 1.5;
    pose.tz += falta * 0.5;
    pose.el += falta * 24;
    pose.fio = t < 0.75 ? limita((t - 0.35) / 0.35) : 1 + limita((t - 1.05) / 0.35);
    if (perto < 1) pose.fio = 0;
    pose.nivel *= 1 - perto * (1 - suave(limita((t - 0.68) / 0.62)));
    pose.vapor *= 1 - perto * (1 - limita((t - 1.2) / 1.4));
  }

  const faixas = $$('.faixa');
  const coberta = () => faixas.some(f => {
    const r = f.getBoundingClientRect();
    return r.top <= 0 && r.bottom >= innerHeight;
  });

  const liga = () => {
    cancelAnimationFrame(quadro);
    antes = performance.now();
    if (visivel && !document.hidden) quadro = requestAnimationFrame(desenha);
  };
  document.addEventListener('visibilitychange', liga);
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; liga(); }).observe(canvas);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(quadro); versaoCartaz(); });
  liga();
}

function versaoCartaz() {
  raiz.classList.remove('vivo');
  atualizaTextos();
}

if (raiz.classList.contains('vivo')) {
  ligaCena().catch(erro => { console.warn('Sem 3D, usando a versão em cartaz.', erro); versaoCartaz(); });
}
