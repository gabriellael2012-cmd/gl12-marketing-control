// Navegação entre páginas, abertura 3D, estudo de sol, projetos e formulário.
import { PROJETOS } from './projetos.js';
import { ligarFormulario } from './formulario.js';
import { desenharMapa } from './mapa.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement;
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movel = matchMedia('(max-width: 860px), (pointer: coarse)').matches;
const ROTAS = ['inicio', 'projetos', 'escritorio', 'servicos', 'contato'];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------- projetos */
$('#galeria').innerHTML = PROJETOS.map((p) => `
  <a class="obra-item" href="#projetos/${p.id}">
    <div class="obra-foto"><img src="img/${p.id}.webp" alt="${p.alt}" loading="lazy" width="1600" height="1000" data-foto="${p.id}"></div>
    <div class="obra-legenda"><h2>${p.nome}</h2><p>${p.resumo}</p></div>
  </a>`).join('');

function montarDetalhe(p) {
  const prox = PROJETOS[(PROJETOS.indexOf(p) + 1) % PROJETOS.length];
  $('#detalhe').innerHTML = `
    <div class="detalhe-foto"><img src="img/${p.id}.webp" alt="${p.alt}" width="1600" height="1000"></div>
    <div class="detalhe-topo">
      <div><a class="volta" href="#projetos">Todos os projetos</a><h1 tabindex="-1">${p.nome}</h1></div>
      <div>${p.texto.map((t) => `<p>${t}</p>`).join('')}</div>
    </div>
    <div class="detalhe-corpo">
      <img src="img/${p.id}-perto.webp" alt="${p.alt2}" loading="lazy" width="1000" height="1250">
      <div>
        <figure class="planta"><img src="img/planta-${p.id}.svg" alt="Planta baixa simplificada da ${p.nome}." loading="lazy"><figcaption>Planta simplificada, tirada do mesmo modelo 3D das imagens.</figcaption></figure>
        <section class="ficha"><h2>Ficha de exemplo</h2><p>Projeto conceito. Os valores servem só para ilustrar.</p>
          <dl>${p.ficha.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
      </div>
    </div>
    <a class="proximo" href="#projetos/${prox.id}"><span>Próxima casa</span><strong>${prox.nome}</strong></a>`;
}

/* ----------------------------------------------------- abertura e cena 3D */
const obra = $('#obra'), telaObra = $('#obra-tela'), telaSol = $('#sol-tela'), topo = $('#topo');
const carimbo = $('#carimbo'), abertura = $('#abertura'), acesa = $('#acesa');
const sai = Object.fromEntries($$('[data-carimbo]').map((e) => [e.dataset.carimbo, e]));
const canvas = document.createElement('canvas');
let cena = null, promessa = null, rota = 'inicio', visivel = true, etapaAtual = -1;

const ETAPAS = [
  [0.045, 'Planta', 'Marcamos no chão por onde se anda e de onde vem o sol.'],
  [0.15, 'Estrutura', 'Quatro pilares e uma parede de pedra seguram a casa inteira.'],
  [0.27, 'Laje', 'O concreto avança apoiado nas escoras cor-de-rosa.'],
  [0.43, 'Balanço', 'As escoras saem. Sete metros de laje ficam no ar.'],
  [0.59, 'Vidro e madeira', 'A sala abre para o jardim. O ripado filtra o sol.'],
  [0.76, 'Fim de tarde', 'O sol baixa pelo oeste e entra pelo quarto do balanço.'],
];
// altura da parte mais alta já construída, em metros
const COTAS = [[0.05, 0], [0.12, 0.3], [0.2, 3.35], [0.41, 3.75], [0.5, 6.75], [0.59, 7.1], [0.62, 7.65]];
const cotaEm = (p) => {
  if (p <= COTAS[0][0]) return 0;
  for (let i = 1; i < COTAS.length; i++) if (p < COTAS[i][0]) { const [a, b] = [COTAS[i - 1], COTAS[i]]; return a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0]); }
  return 7.65;
};
const escreverHora = (h) => { const m = Math.round((h * 60) / 5) * 5; return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };

function lerProgresso() {
  const r = obra.getBoundingClientRect(), curso = r.height - innerHeight;
  return curso > 0 ? Math.min(1, Math.max(0, -r.top / curso)) : 0;
}

function aoRolar() {
  const naObra = rota === 'inicio' && !raiz.classList.contains('parada');
  if (rota === 'inicio') {
    const fim = obra.getBoundingClientRect().bottom;
    const passou = fim < innerHeight * 0.55;
    topo.classList.toggle('solido', passou);
    const p = lerProgresso();
    if (naObra) {
      if (cena) cena.alvoP = p;
      const s = Math.min(1, p / 0.045);
      abertura.style.opacity = 1 - s; abertura.style.transform = `translateY(${-s * 60}px)`;
      abertura.style.display = s >= 1 ? 'none' : '';
      if (s >= 1) abertura.classList.add('vista'); // a entrada só acontece uma vez
      acesa.classList.toggle('visivel', p > 0.925);
      carimbo.classList.toggle('visivel', p > 0.05 && p < 0.905);
    }
    raiz.classList.toggle('noturno', !passou && (!naObra || p > 0.86));
  } else {
    raiz.classList.remove('noturno');
    const detalhe = !$('#detalhe').hidden && rota === 'projetos';
    topo.classList.toggle('solido', movel || detalhe || scrollY > 30);
  }
}

let trocaId = 0;
function aoQuadro(p, hora) {
  if (cena.modo !== 'obra') return;
  let e = 0;
  while (e < ETAPAS.length - 1 && p >= ETAPAS[e + 1][0]) e++;
  if (e !== etapaAtual) {
    const primeira = etapaAtual < 0; etapaAtual = e;
    const escrever = () => { sai.nome.textContent = ETAPAS[e][1]; sai.texto.textContent = ETAPAS[e][2]; carimbo.classList.remove('troca'); };
    clearTimeout(trocaId);
    if (primeira) escrever(); else { carimbo.classList.add('troca'); trocaId = setTimeout(escrever, 160); }
  }
  const cota = `${cotaEm(p).toFixed(2).replace('.', ',')} m`, h = escreverHora(hora);
  if (sai.cota.textContent !== cota) sai.cota.textContent = cota;
  if (sai.hora.textContent !== h) sai.hora.textContent = h;
  sai.barra.style.transform = `scaleX(${Math.min(1, p / 0.9)})`;
}

const semCena = () => { raiz.classList.add('parada'); canvas.remove(); cena = null; aoRolar(); };

function carregarCena() {
  promessa ||= import('./cena.js').then(({ Cena }) => {
    const c = new Cena(canvas, { movel });
    c.aoQuadro = aoQuadro; canvas.cena = c;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); c.parar(); semCena(); });
    return c;
  });
  return promessa;
}

function ajustarTela() {
  if (!cena || !canvas.parentNode) return;
  const r = canvas.parentNode.getBoundingClientRect();
  if (r.width && r.height) cena.redimensionar(Math.round(r.width), Math.round(r.height));
}

function decidirRender() {
  if (!cena) return;
  if (visivel && !document.hidden && canvas.isConnected) cena.iniciar(); else cena.parar();
}

// A mesma cena serve a abertura e o estudo de sol: o canvas muda de lugar.
async function posicionarCena() {
  const destino = rota === 'inicio' && !parado ? telaObra : rota === 'escritorio' ? telaSol : null;
  if (!destino) { if (cena) { canvas.remove(); decidirRender(); } return; }
  try { cena = await carregarCena(); } catch (erro) { semCena(); return; }
  if (rota !== (destino === telaObra ? 'inicio' : 'escritorio')) return;
  destino.append(canvas);
  cena.modo = destino === telaSol ? 'estudo' : 'obra';
  cena.horaEstudo = Number($('#hora-sol').value);
  if (cena.modo === 'estudo') cena.intro = 1;
  ajustarTela(); observador.disconnect(); observador.observe(destino);
  if (cena.modo === 'obra') { cena.alvoP = cena.p = lerProgresso(); if (cena.p > 0.05) cena.intro = 1; }
  visivel = true; decidirRender();
  requestAnimationFrame(() => destino.classList.add('pronta'));
}

const observador = new IntersectionObserver((l) => { visivel = l[l.length - 1].isIntersecting; decidirRender(); });
document.addEventListener('visibilitychange', decidirRender);
new ResizeObserver(ajustarTela).observe(telaObra);
new ResizeObserver(ajustarTela).observe(telaSol);
addEventListener('scroll', aoRolar, { passive: true });
addEventListener('resize', aoRolar);
addEventListener('pointermove', (e) => {
  if (cena && e.pointerType === 'mouse' && !parado) cena.pontAlvo.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
}, { passive: true });

const regua = $('#hora-sol'), horaSaida = $('#hora-saida');
regua.addEventListener('input', () => {
  const h = Number(regua.value), t = escreverHora(h);
  horaSaida.textContent = t; regua.setAttribute('aria-valuetext', t.replace('h', ' horas e ') + ' minutos');
  if (cena) cena.horaEstudo = h;
});

/* ----------------------------------------------------------- navegação */
const laje = $('#laje'), nomeLaje = $('span', laje), aviso = $('#aviso');
const rolagens = new Map();
let chaveAtual = null, vez = 0;

function lerHash() {
  const [r, id] = location.hash.replace(/^#\/?/, '').split('/');
  const rotaLida = ROTAS.includes(r) ? r : 'inicio';
  return { rota: rotaLida, projeto: rotaLida === 'projetos' ? PROJETOS.find((p) => p.id === id) || null : null };
}

function mostrar(alvo, voltando) {
  rota = alvo.rota; raiz.dataset.rotaAtual = rota;
  $$('.pagina').forEach((s) => s.classList.toggle('ativa', s.dataset.pagina === rota));
  $$('[data-rota]').forEach((a) => (a.dataset.rota === rota ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  if (rota === 'projetos') {
    if (alvo.projeto) montarDetalhe(alvo.projeto);
    $('#detalhe').hidden = !alvo.projeto; $('#lista-projetos').hidden = !!alvo.projeto;
  }
  const nome = alvo.projeto ? alvo.projeto.nome : $(`#p-${rota}`).dataset.nome;
  document.title = rota === 'inicio' ? 'Vão Livre | Arquitetura de casas' : `${nome} | Vão Livre`;
  scrollTo({ top: voltando || 0, behavior: 'instant' });
  aoRolar(); observarChegadas();
  return nome;
}

async function navegar() {
  const alvo = lerHash(), chave = alvo.rota + (alvo.projeto ? `/${alvo.projeto.id}` : ''), minhaVez = ++vez;
  fecharMenu();
  if (chave === chaveAtual) return;
  const primeira = chaveAtual === null, antes = chaveAtual;
  if (!primeira) rolagens.set(antes, scrollY);
  chaveAtual = chave;
  // de volta do detalhe, a lista reaparece onde estava
  const voltaLista = antes && antes.startsWith('projetos/') && chave === 'projetos' ? rolagens.get('projetos') : 0;
  let nome;
  if (primeira) nome = mostrar(alvo, 0);
  else if (alvo.rota === 'projetos' && rota === 'projetos') nome = await trocarFoto(alvo, antes, voltaLista);
  else if (parado) nome = mostrar(alvo, 0);
  else {
    nomeLaje.textContent = alvo.projeto ? alvo.projeto.nome : $(`#p-${alvo.rota}`).dataset.nome;
    laje.classList.remove('sai'); void laje.offsetWidth; laje.classList.add('entra');
    await espera(470);
    if (minhaVez !== vez) return;
    nome = mostrar(alvo, 0);
    await espera(130);
    laje.classList.replace('entra', 'sai'); setTimeout(() => laje.classList.remove('sai'), 520);
  }
  posicionarCena();
  if (!primeira && minhaVez === vez) {
    aviso.textContent = `Página ${nome}`;
    const h = $(alvo.projeto ? '#detalhe h1' : `#p-${rota} h1`);
    if (h) h.focus({ preventScroll: true });
  }
}

// Entre a lista e o detalhe, a própria foto cresce ou encolhe.
async function trocarFoto(alvo, antes, volta) {
  if (!document.startViewTransition || parado) return mostrar(alvo, volta);
  const id = alvo.projeto ? alvo.projeto.id : antes.split('/')[1];
  const marcar = (e) => { if (e) e.style.viewTransitionName = 'foto'; return e; };
  const naLista = () => $(`[data-foto="${id}"]`), noDetalhe = () => $('#detalhe .detalhe-foto img');
  const daLista = antes === 'projetos';
  const origem = marcar(daLista ? naLista() : chaveAtual === 'projetos' ? noDetalhe() : null);
  let nome;
  const t = document.startViewTransition(() => {
    if (origem) origem.style.viewTransitionName = '';
    nome = mostrar(alvo, volta);
    marcar(alvo.projeto ? noDetalhe() : naLista());
  });
  t.finished.finally(() => $$('[data-foto], .detalhe-foto img').forEach((e) => { e.style.viewTransitionName = ''; })).catch(() => {});
  await t.updateCallbackDone;
  return nome;
}

/* ---------------------------------------------------------------- menu */
const abreMenu = $('.abre-menu'), menu = $('#menu');
function fecharMenu() { raiz.classList.remove('menu-aberto'); abreMenu.setAttribute('aria-expanded', 'false'); $('span', abreMenu).textContent = 'Menu'; }
abreMenu.addEventListener('click', () => {
  const abre = !raiz.classList.contains('menu-aberto');
  if (!abre) return fecharMenu();
  raiz.classList.add('menu-aberto'); abreMenu.setAttribute('aria-expanded', 'true'); $('span', abreMenu).textContent = 'Fechar';
});
menu.addEventListener('click', (e) => { if (e.target.closest('a')) fecharMenu(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && raiz.classList.contains('menu-aberto')) { fecharMenu(); abreMenu.focus(); } });
$('[data-pular]').addEventListener('click', (e) => { e.preventDefault(); $('#conteudo').focus(); });
$$('[data-ir]').forEach((b) => b.addEventListener('click', () => $(`#${b.dataset.ir}`).scrollIntoView({ behavior: 'instant' })));

/* ------------------------------------------------------- vãos e chegadas */
const vaos = $$('.vao');
const abrirVao = (v) => vaos.forEach((o) => o.classList.toggle('aberto', o === v));
vaos.forEach((v) => { v.addEventListener('pointerenter', () => abrirVao(v)); v.addEventListener('focus', () => abrirVao(v)); });

const chegadas = new IntersectionObserver((l) => l.forEach((i) => { if (i.isIntersecting) { i.target.classList.add('veio'); chegadas.unobserve(i.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.chamada-topo > *, .etapas > h2, .etapas-intro, .escada li, .jeito > h2, .jeito-item > div, .duvidas dl > div, .convite > *').forEach((e) => e.classList.add('chega'));
function observarChegadas() { $$('.chega:not(.veio)').forEach((e) => chegadas.observe(e)); }
if (!parado) raiz.classList.add('anima'); else raiz.classList.add('parada');

ligarFormulario($('#formulario'), aviso);
desenharMapa($('#mapa'));
addEventListener('hashchange', navegar);
navegar();
