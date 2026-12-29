// Rotas, páginas e loja.

import { PRODUTOS, TERRA } from './dados.js';
import * as estado from './estado.js';

const $ = (s, raiz = document) => raiz.querySelector(s);
const $$ = (s, raiz = document) => [...raiz.querySelectorAll(s)];
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.toggle('parado', reduzido);

// Cria elementos. Texto sempre entra como nó de texto, nunca como HTML.
function el(tag, props = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') Object.entries(v).forEach(([a, b]) => e.style.setProperty(a, b));
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...filhos.flat().filter((f) => f !== null && f !== undefined));
  return e;
}
const SVG = 'http://www.w3.org/2000/svg';
function svg(tag, props = {}, ...filhos) {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(props)) e.setAttribute(k, v);
  e.append(...filhos);
  return e;
}
const icone = (...ds) => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, ...ds.map((d) => svg('path', { d })));
const CORACAO = 'M12 20s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20Z';

const reais = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

const CATEGORIAS = {
  sofas: { nome: 'Conjuntos de sofá', foto: 1425, tom: '#e9d3ad', w: '104%', dx: '-1%', dy: '-28%' },
  balancos: { nome: 'Balanços', foto: 1738, tom: '#facb69', w: '112%', dx: '-12%', dy: '-4%' },
  espreguicadeiras: { nome: 'Espreguiçadeiras', foto: 1395, tom: '#f3dcc0', w: '82%', dx: '-12%', dy: '-14%' },
  mesas: { nome: 'Conjuntos de mesa', foto: 1743, tom: '#dcdcc2', w: '104%', dx: '-4%', dy: '-10%' },
  chaises: { nome: 'Chaises', foto: 891, tom: '#ecdcc1', w: '128%', dx: '-22%', dy: '-9%' },
  kits: { nome: 'Cadeiras e kits', foto: 1103, tom: '#e2d2ca', w: '106%', dx: '-3%', dy: '-34%' },
  apoio: { nome: 'Mesas de apoio', foto: 952, tom: '#e9d3ad', w: '84%', dx: '-10%', dy: '-17%' },
  puffs: { nome: 'Puffs', foto: 765, tom: '#f0cfae', w: '80%', dx: '-6%', dy: '-13%' },
};
const CORES = { champanhe: 'Champanhe', verde: 'Verde', preta: 'Preta', laranja: 'Laranja', azul: 'Azul', cinza: 'Cinza', ocre: 'Ocre' };
const MATERIAIS = { corda: 'Corda náutica', trico: 'Tricô náutico', fibra: 'Fibra sintética', corano: 'Corano' };
const TONS = { champanhe: '#efe0c6', verde: '#e3e3cd', preta: '#e6dbd3', laranja: '#f5dcbf', azul: '#dfe0e0', cinza: '#e4dfd6', ocre: '#eed6bf' };

const contarMaterial = (rotulo, termo) => PRODUTOS.filter((p) => p.materiais.some(([k, v]) => k === rotulo && semAcento(v).includes(semAcento(termo)))).length;
const contarTipo = (m) => PRODUTOS.filter((p) => p.material === m).length;

/* ---------- Peças de interface ---------- */

function foto(p, grande = false, preguica = true) {
  return el('span', { class: 'foto', style: { '--tom': TONS[p.cor] } },
    el('img', {
      src: `img/${p.id}${grande ? '' : '-m'}.webp`, width: grande ? 900 : 460, height: grande ? 900 : 460,
      alt: `${p.nome}, ${p.variacao.toLowerCase()}`, loading: preguica ? 'lazy' : null, decoding: 'async',
    }));
}

function preco(p, classe) {
  return el('p', { class: classe },
    p.de ? el('del', {}, el('span', { class: 'so-leitor' }, 'De '), reais(p.de)) : null,
    p.de ? el('span', { class: 'so-leitor' }, ' por ') : null,
    el('b', {}, reais(p.preco)));
}

function botaoCoracao(p) {
  return el('button', {
    class: 'coracao', type: 'button', 'data-fav': p.id, 'aria-pressed': String(estado.ehFavorito(p.id)),
    'aria-label': `Favoritar ${p.nome}, ${p.variacao.toLowerCase()}`,
  }, icone(CORACAO));
}

function cartao(p, i = 0) {
  return el('li', { class: 'cartao', style: { 'animation-delay': `${Math.min(i, 8) * 35}ms` } },
    el('a', { class: 'cartao__elo', href: `#produto-${p.id}` },
      foto(p), el('h3', {}, p.nome), el('p', { class: 'cartao__var' }, p.variacao), preco(p, 'cartao__preco')),
    botaoCoracao(p));
}

let relogioAviso;
let desfazer = null;
function avisar(texto, { acao = null, sacola = false } = {}) {
  const caixa = $('[data-aviso]');
  $('span', caixa).textContent = texto;
  const b = $('button', caixa);
  desfazer = acao;
  b.hidden = !acao;
  b.textContent = 'Desfazer';
  $('a', caixa).hidden = !sacola;
  caixa.classList.add('visivel');
  clearTimeout(relogioAviso);
  relogioAviso = setTimeout(fecharAviso, acao ? 8000 : 4500);
}
function fecharAviso() {
  const caixa = $('[data-aviso]');
  if (caixa.matches(':hover') || caixa.contains(document.activeElement)) {
    relogioAviso = setTimeout(fecharAviso, 2000);
    return;
  }
  caixa.classList.remove('visivel');
}

/* ---------- Início ---------- */

const HISTORIA = [
  { titulo: 'Corda náutica', macro: 'corda', fundo: '#46533a', texto: '#f7efe2', frase: 'Esticada lado a lado, ela desenha a peça e deixa o ar passar entre os fios.', n: contarTipo('corda'), destino: 'loja-corda' },
  { titulo: 'Tricô náutico', macro: 'trico', fundo: '#facb69', texto: '#2b2321', frase: 'Aqui a trama é larga e cheia. Cada volta passa por cima da outra e forma gomos macios.', n: contarTipo('trico'), destino: 'loja-trico' },
  { titulo: 'Madeira Cumaru', macro: 'madeira', fundo: '#8a4b24', texto: '#f7efe2', frase: 'Nos tampos, as ripas saem do centro e abrem como raios de sol.', n: contarMaterial('Madeira', 'cumaru'), destino: 'loja-cumaru' },
  { titulo: 'Alumínio', macro: 'aluminio', fundo: '#ecdcc1', texto: '#2b2321', frase: 'É ele que segura tudo. Estrutura soldada, com pintura epóxi eletrostática na maior parte das peças.', n: contarMaterial('Estrutura', 'alumínio'), destino: 'loja-aluminio' },
];

function montarInicio() {
  $('[data-categorias]').append(...Object.entries(CATEGORIAS).map(([id, c]) => el('a', {
    class: 'cat', href: `#loja-${id}`, style: { '--tom': c.tom, '--w': c.w, '--dx': c.dx, '--dy': c.dy },
  },
  el('h3', {}, c.nome),
  el('span', {}, plural(PRODUTOS.filter((p) => p.cat === id).length, 'peça', 'peças')),
  el('img', { src: `img/${c.foto}.webp`, width: 900, height: 900, alt: '', loading: 'lazy' }))));

  const selecao = [1738, 1764, 1515, 891, 1743, 1433, 952, 1103, 661, 1361].map(estado.produto);
  $('[data-selecao]').append(...selecao.map((p) => cartao(p)));
  const trilho = $('[data-selecao]');
  const setas = $$('[data-carrossel]');
  const atualizarSetas = () => {
    setas[0].disabled = trilho.scrollLeft < 8;
    setas[1].disabled = trilho.scrollLeft > trilho.scrollWidth - trilho.clientWidth - 8;
  };
  setas.forEach((b) => b.addEventListener('click', () => {
    const passo = trilho.firstElementChild.getBoundingClientRect().width + 18;
    const quantos = Math.max(1, Math.floor(trilho.clientWidth / passo) - 1);
    trilho.scrollBy({ left: Number(b.dataset.carrossel) * passo * quantos, behavior: reduzido ? 'auto' : 'smooth' });
  }));
  trilho.addEventListener('scroll', atualizarSetas, { passive: true });
  atualizarSetas();

  $('[data-historia]').append(...HISTORIA.map((h, i) => el('article', {
    class: 'fio', style: { '--i': i, '--fundo': h.fundo, '--texto': h.texto },
  },
  el('div', { class: 'fio__imagem' }, el('img', { src: `img/macro-${h.macro}.webp`, alt: `Detalhe: ${h.titulo.toLowerCase()}`, loading: 'lazy' })),
  el('div', { class: 'fio__texto' },
    el('h3', {}, h.titulo),
    el('div', {}, el('p', {}, h.frase),
      el('div', { class: 'fio__pe' }, el('a', { class: 'elo', href: `#${h.destino}` }, `Ver ${plural(h.n, 'peça', 'peças')}`)))))));

  const espiada = $('[data-espiada]');
  $('[data-lugares]').append(...LUGARES.flatMap(({ lugar, produto }) => [el('a', {
    href: `#produto-${produto.id}`,
    onpointerenter: (e) => {
      if (e.pointerType !== 'mouse') return;
      espiada.src = `img/${produto.id}-m.webp`;
      espiada.hidden = false;
    },
    onpointermove: (e) => {
      const x = Math.min(innerWidth - 300, e.clientX + 24);
      const y = Math.min(innerHeight - 290, e.clientY + 20);
      espiada.style.transform = `translate(${x}px, ${y}px)`;
    },
    onpointerleave: () => { espiada.hidden = true; },
  }, lugar.nome), ' ']));
}

// Um registro por destino, na ordem em que aparecem.
const LUGARES = [];
for (const p of PRODUTOS) {
  if (p.lugar && !LUGARES.some((l) => l.lugar.nome === p.lugar.nome)) LUGARES.push({ lugar: p.lugar, produto: p });
}

/* ---------- Loja ---------- */

const filtro = { cat: '', cor: '', material: '', busca: '', ordem: 'selecao' };
const ATALHOS = { corda: ['material', 'corda'], trico: ['material', 'trico'], fibra: ['material', 'fibra'], corano: ['material', 'corano'], cumaru: ['busca', 'Cumaru'], aluminio: ['busca', 'Alumínio'], couro: ['busca', 'Couro náutico'] };

const indice = new Map(PRODUTOS.map((p) => [p.id, semAcento([
  p.nome, p.variacao, CATEGORIAS[p.cat].nome, CORES[p.cor], MATERIAIS[p.material],
  p.lugar?.nome, p.lugar?.pais, p.contem.join(' '), p.materiais.map((m) => m.join(' ')).join(' '),
].join(' '))]));

function filtrar(ignorar = '') {
  const termos = semAcento(filtro.busca).split(/\s+/).filter(Boolean);
  return PRODUTOS.filter((p) => ['cat', 'cor', 'material'].every((k) => k === ignorar || !filtro[k] || p[k] === filtro[k])
    && termos.every((t) => indice.get(p.id).includes(t)));
}

function montarFiltros() {
  const grupo = (chave, opcoes, comConta) => {
    $(`[data-filtro="${chave}"]`).append(...Object.entries(opcoes).map(([valor, nome]) => el('button', {
      type: 'button', 'data-valor': valor, 'data-cor': chave === 'cor' ? valor : null, 'aria-pressed': 'false',
      onclick: () => { filtro[chave] = filtro[chave] === valor ? '' : valor; desenharLoja(); },
    }, chave === 'cor' ? el('i') : null, nome, comConta ? el('span') : null)));
  };
  grupo('cat', { '': 'Todas', ...Object.fromEntries(Object.entries(CATEGORIAS).map(([k, c]) => [k, c.nome])) }, true);
  grupo('cor', CORES);
  grupo('material', MATERIAIS);
  $('[data-busca]').addEventListener('input', (e) => { filtro.busca = e.target.value; desenharLoja(); });
  $('[data-ordem]').addEventListener('change', (e) => { filtro.ordem = e.target.value; desenharLoja(); });
  $$('[data-limpar]').forEach((b) => b.addEventListener('click', () => { limparFiltros(); desenharLoja(); $('[data-busca]').focus(); }));
  const largo = matchMedia('(min-width: 1021px)');
  const abrir = () => { $('[data-filtros]').open = largo.matches; };
  largo.addEventListener('change', abrir);
  abrir();
}

const limparFiltros = () => Object.assign(filtro, { cat: '', cor: '', material: '', busca: '' });

function desenharLoja() {
  const lista = filtrar();
  const ordens = {
    menor: (a, b) => a.preco - b.preco,
    maior: (a, b) => b.preco - a.preco,
    nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  };
  if (ordens[filtro.ordem]) lista.sort(ordens[filtro.ordem]);

  $('[data-loja-titulo]').textContent = filtro.cat ? CATEGORIAS[filtro.cat].nome : 'Loja';
  if ($('[data-busca]').value !== filtro.busca) $('[data-busca]').value = filtro.busca;
  const semCategoria = filtrar('cat');
  $$('[data-filtro] button').forEach((b) => {
    const chave = b.parentElement.dataset.filtro;
    b.setAttribute('aria-pressed', String(filtro[chave] === b.dataset.valor));
    const conta = $('span', b);
    if (conta) conta.textContent = semCategoria.filter((p) => !b.dataset.valor || p.cat === b.dataset.valor).length;
  });
  const ativos = ['cat', 'cor', 'material'].filter((k) => filtro[k]).length;
  $('[data-filtros-ativos]').textContent = ativos ? plural(ativos, 'ativo', 'ativos') : '';
  $('.filtros__corpo [data-limpar]').hidden = !ativos && !filtro.busca;
  $('[data-contagem]').textContent = plural(lista.length, 'peça', 'peças');
  $('[data-grade]').replaceChildren(...lista.map(cartao));
  $('[data-vazio]').hidden = lista.length > 0;
}

/* ---------- Produto ---------- */

function desenharProduto(p) {
  const [tipo, ...resto] = p.nome.split(' ');
  const quadro = el('button', { type: 'button', class: 'foto lente__quadro', 'aria-label': `Ampliar a foto: ${p.nome}`, 'aria-pressed': 'false', style: { '--tom': TONS[p.cor] } },
    el('img', { src: `img/${p.id}.webp`, width: 900, height: 900, alt: '' }));
  const dica = el('span', { class: 'lente__dica' }, icone('M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM16 16l4.5 4.5M8.5 11h5M11 8.5v5'), el('span', {}, 'Ampliar'));
  quadro.append(dica);
  ligarLente(quadro, dica.lastChild);

  const gostei = el('button', { type: 'button', class: 'botao botao--linha gostei', 'data-fav': p.id, 'aria-pressed': String(estado.ehFavorito(p.id)) }, icone(CORACAO), 'Favoritar');
  const par = ([k, v]) => [el('dt', {}, k), el('dd', {}, v)];

  $('[data-produto]').replaceChildren(
    el('nav', { class: 'trilha', 'aria-label': 'Você está em' },
      el('a', { href: '#loja' }, 'Loja'), el('a', { href: `#loja-${p.cat}` }, CATEGORIAS[p.cat].nome)),
    el('article', { class: 'produto' },
      el('div', { class: 'lente' }, quadro),
      el('div', {},
        el('h1', { class: 'titulo-g', tabindex: -1 }, `${tipo} `, el('b', {}, resto.join(' '))),
        el('p', { class: 'produto__var' }, p.variacao),
        preco(p, 'produto__preco'),
        el('p', { class: 'nota' }, 'Preço do site oficial em 29/12/2026.'),
        el('div', { class: 'linha-botoes' },
          el('button', { type: 'button', class: 'botao botao--cafe', 'data-por': p.id }, 'Pôr na sacola'), gostei),
        el('p', { class: 'produto__texto' }, p.texto),
        el('div', { class: 'fatos' },
          el('div', {}, el('h2', {}, 'O que vem'), el('ul', {}, p.contem.map((c) => el('li', {}, c)))),
          el('div', {}, el('h2', {}, 'Materiais'), el('dl', { class: 'pares' }, p.materiais.flatMap(par))),
          p.medidas.length ? el('div', {}, el('h2', {}, 'Medidas'),
            p.medidas.flatMap(([titulo, pares]) => [titulo ? el('h3', {}, titulo) : null, el('dl', { class: 'pares' }, pares.flatMap(par))])) : null),
        el('p', { class: 'nota' }, el('a', { class: 'elo', href: p.url, target: '_blank', rel: 'noopener' }, 'Ver esta peça no site oficial')))));

  const pontos = (o) => (o.cat === p.cat) * 3 + (o.cor === p.cor) * 2 + (o.material === p.material);
  const relacionados = PRODUTOS.filter((o) => o !== p).sort((a, b) => pontos(b) - pontos(a)).slice(0, 4);
  $('[data-relacionados]').replaceChildren(...relacionados.map(cartao));
}

// Lente: clique ou toque amplia, e o ponteiro escolhe onde olhar.
function ligarLente(quadro, rotulo) {
  const mirar = (e) => {
    const r = quadro.getBoundingClientRect();
    quadro.style.setProperty('--x', `${Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))}%`);
    quadro.style.setProperty('--y', `${Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))}%`);
  };
  const alternar = (perto) => {
    quadro.classList.toggle('perto', perto);
    quadro.setAttribute('aria-pressed', String(perto));
    rotulo.textContent = perto ? 'Afastar' : 'Ampliar';
  };
  let arrastou = false;
  quadro.addEventListener('pointerdown', () => { arrastou = false; });
  quadro.addEventListener('pointermove', (e) => {
    if (!quadro.classList.contains('perto')) return;
    if (e.pointerType !== 'mouse') arrastou = true;
    mirar(e);
  });
  quadro.addEventListener('click', (e) => {
    if (arrastou) return;
    if (e.detail) mirar(e);
    alternar(!quadro.classList.contains('perto'));
  });
  quadro.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') alternar(false);
    const passo = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key];
    if (!passo || !quadro.classList.contains('perto')) return;
    e.preventDefault();
    ['--x', '--y'].forEach((v, i) => {
      const atual = parseFloat(quadro.style.getPropertyValue(v)) || 50;
      quadro.style.setProperty(v, `${Math.min(100, Math.max(0, atual + passo[i]))}%`);
    });
  });
  quadro.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') alternar(false); });
}

/* ---------- Materiais ---------- */

function montarMateriais() {
  const lista = [
    ['corda', 'Corda náutica', 'Fios paralelos ou cruzados, em champanhe, verde, preta, laranja, azul e cinza.', contarTipo('corda'), 'corda'],
    ['trico', 'Tricô náutico', 'Trama larga e fechada, com relevo de gomos.', contarTipo('trico'), 'trico'],
    ['madeira', 'Madeira Cumaru', 'Está nos tampos de mesa e em detalhes dos conjuntos.', contarMaterial('Madeira', 'cumaru'), 'cumaru'],
    ['aluminio', 'Alumínio', 'Estrutura soldada, com pintura epóxi eletrostática na maior parte das peças.', contarMaterial('Estrutura', 'alumínio'), 'aluminio'],
    ['couro', 'Couro náutico', 'Reveste as almofadas de assento e encosto.', contarMaterial('Almofadas', 'couro'), 'couro'],
    ['fibra', 'Fibra sintética', 'Polietileno trançado, em tom champanhe nesta seleção.', contarTipo('fibra'), 'fibra'],
    ['corano', 'Corano', 'O revestimento dos puffs. Resistente e fácil de limpar.', contarTipo('corano'), 'corano'],
  ];
  $('[data-materiais]').append(...lista.map(([macro, nome, frase, n, destino]) => el('article', { class: 'material' },
    el('div', { class: 'material__foto' }, el('img', { src: `img/macro-${macro}.webp`, alt: `Detalhe: ${nome.toLowerCase()}`, loading: 'lazy' })),
    el('h3', {}, nome), el('p', {}, frase),
    el('a', { class: 'elo', href: `#loja-${destino}` }, `Ver ${plural(n, 'peça', 'peças')}`))));
}

/* ---------- Sobre: mapa dos nomes ---------- */

function montarMapa() {
  const mapa = $('[data-mapa]');
  const px = (lon) => ((lon - TERRA.lon0) / TERRA.passo) * 10 + 5;
  const py = (lat) => ((TERRA.lat0 - lat) / TERRA.passo) * 10 + 5;
  let terra = '';
  TERRA.linhas.forEach((linha, y) => [...linha].forEach((c, x) => { if (c === '1') terra += `M${x * 10 + 5} ${y * 10 + 5}h0`; }));
  mapa.append(svg('path', { class: 'terra', d: terra }));

  // A linha que liga os destinos de norte a sul.
  const ordem = [...LUGARES].sort((a, b) => b.lugar.lat - a.lugar.lat);
  const pts = ordem.map(({ lugar }) => [px(lugar.lon), py(lugar.lat)]);
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    d += `Q${((x0 + x1) / 2 + (y1 - y0) * 0.22).toFixed(1)} ${((y0 + y1) / 2 - Math.abs(x1 - x0) * 0.16).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  mapa.append(svg('path', { class: 'rota', d }));

  const marcos = [];
  const elos = [];
  const mostrar = (i) => {
    const { lugar, produto } = ordem[i];
    if (marcos[i].classList.contains('ativo')) return;
    mapa.append(marcos[i]);
    marcos.forEach((m, k) => m.classList.toggle('ativo', k === i));
    elos.forEach((a, k) => a.classList.toggle('ativo', k === i));
    $('[data-mapa-ficha]').replaceChildren(el('a', { href: `#produto-${produto.id}`, tabindex: -1 },
      foto(produto), el('strong', {}, `${lugar.nome}, ${lugar.pais}`), el('small', {}, produto.nome)));
  };
  ordem.forEach(({ lugar, produto }, i) => {
    const m = svg('circle', { class: 'marco', cx: pts[i][0], cy: pts[i][1], r: 5.5 });
    m.addEventListener('pointerenter', () => mostrar(i));
    m.addEventListener('click', () => navegar(`produto-${produto.id}`));
    marcos.push(m);
    const a = el('a', { href: `#produto-${produto.id}`, onpointerenter: () => mostrar(i), onfocus: () => mostrar(i) },
      el('b', {}, lugar.nome), el('span', {}, lugar.pais));
    elos.push(a);
  });
  mapa.append(...marcos);
  $('[data-mapa-lista]').append(...elos.map((a) => el('li', {}, a)));
  mostrar(ordem.findIndex(({ produto }) => produto.id === 1738));
}

/* ---------- Favoritos e sacola ---------- */

function desenharFavoritos() {
  const lista = estado.listaFavoritos();
  $('[data-favoritos]').replaceChildren(lista.length
    ? el('ul', { class: 'grade grade--4' }, lista.map(cartao))
    : el('div', { class: 'vazio' }, el('p', {}, 'Toque no coração de uma peça e ela aparece aqui.'), el('a', { class: 'botao botao--cafe', href: '#loja' }, 'Ver a loja')));
}

function desenharSacola() {
  const itens = estado.itensSacola();
  const caixa = $('[data-sacola]');
  if (!itens.length) {
    caixa.replaceChildren(el('div', { class: 'vazio' }, el('p', {}, 'Sua sacola está vazia por enquanto.'), el('a', { class: 'botao botao--cafe', href: '#loja' }, 'Ver a loja')));
    return;
  }
  const linhas = itens.map(({ produto: p, quantidade: n }) => el('li', { class: 'item' },
    foto(p),
    el('div', { class: 'item__info' }, el('h2', {}, el('a', { href: `#produto-${p.id}` }, p.nome)), el('p', {}, p.variacao)),
    el('p', { class: 'item__valor' }, reais(p.preco * n)),
    el('div', { class: 'item__acoes' },
      el('div', { class: 'passo', role: 'group', 'aria-label': `Quantidade de ${p.nome}` },
        el('button', { type: 'button', 'data-passo': '-1', 'data-id': p.id, 'aria-label': 'Diminuir', disabled: n <= 1 }, '\u2212'),
        el('output', {}, String(n)),
        el('button', { type: 'button', 'data-passo': '1', 'data-id': p.id, 'aria-label': 'Aumentar', disabled: n >= estado.MAXIMO }, '+')),
      el('button', { type: 'button', class: 'elo', 'data-tirar': p.id, 'aria-label': `Remover ${p.nome}` }, 'Remover'))));
  const fim = el('div', { class: 'fim', role: 'status', hidden: true });
  const finalizar = el('button', {
    type: 'button', class: 'botao botao--cafe',
    onclick: () => {
      fim.replaceChildren(el('strong', {}, 'Demonstração: aqui entraria o pagamento.'), 'Nenhum pedido foi feito. Para comprar, visite surgilar.com.br.');
      fim.hidden = false;
      finalizar.hidden = true;
    },
  }, 'Finalizar compra');
  caixa.replaceChildren(el('div', { class: 'sacola' },
    el('ul', {}, linhas),
    el('aside', { class: 'resumo', 'aria-label': 'Resumo' },
      el('h2', {}, `Total de ${plural(estado.contarSacola(), 'peça', 'peças')}`),
      el('p', { class: 'resumo__total', 'data-total': estado.totalSacola() }, reais(estado.totalSacola())),
      el('p', { class: 'nota' }, 'Preços do site oficial em 29/12/2026.'),
      finalizar, fim)));
}

function atualizarContas(pulo) {
  for (const [nome, n] of [['favoritos', estado.listaFavoritos().length], ['sacola', estado.contarSacola()]]) {
    const c = $(`[data-conta="${nome}"]`);
    const mudou = c.textContent !== String(n);
    c.textContent = n;
    c.hidden = !n;
    if (pulo && mudou && n) {
      c.classList.remove('pulo');
      void c.offsetWidth;
      c.classList.add('pulo');
    }
  }
  $$('[data-fav]').forEach((b) => b.setAttribute('aria-pressed', String(estado.ehFavorito(Number(b.dataset.fav)))));
}

/* ---------- Cena 3D ---------- */

const canvas = $('.cena');
const palcos = Object.fromEntries($$('[data-palco]').map((p) => [p.dataset.palco, p]));
const NESTA_COR = { champanhe: 649, verde: 891, preta: 661, laranja: 1395 };
let cena = null;
let palcoAtual = 'abertura';
let palcoVisivel = false;

function ligarOuPausar() {
  if (!cena) return;
  const pagina = palcoAtual === 'abertura' ? 'inicio' : 'materiais';
  if (palcoVisivel && !document.hidden && rota.pagina === pagina) cena.iniciar();
  else cena.parar();
}

function usarPalco(nome) {
  if (palcoAtual !== nome) {
    palcoAtual = nome;
    palcos[nome].prepend(canvas);
    cena?.modo(nome);
  }
  cena?.ajustarTamanho();
  medirRolagem();
  ligarOuPausar();
}

function trocarCor(nome) {
  $$('.cores button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cor === nome)));
  cena?.cor(nome);
  const p = estado.produto(NESTA_COR[nome]);
  $('[data-nesta-cor]').replaceChildren(
    el('img', { src: `img/${p.id}-m.webp`, width: 78, height: 78, alt: '', loading: 'lazy' }),
    el('span', {}, el('small', {}, 'Na loja, nesta cor'), el('strong', {}, p.nome), reais(p.preco)));
  $('[data-nesta-cor]').setAttribute('href', `#produto-${p.id}`);
}

const fases = $$('[data-fase]');
function medirRolagem() {
  if (palcoAtual === 'macro') {
    cena?.progresso(Math.min(1, scrollY / innerHeight));
    return;
  }
  const trilho = $('.abertura');
  const curso = trilho.offsetHeight - palcos.abertura.offsetHeight;
  const p = curso > 0 ? Math.min(1, Math.max(0, scrollY / curso)) : 0;
  cena?.progresso(p);
  const faixas = [[-1, 0.13], [0.24, 0.6], [0.8, 2]];
  fases.forEach((f, i) => {
    f.classList.toggle('espera', p < faixas[i][0]);
    f.classList.toggle('ativa', p >= faixas[i][0] && p <= faixas[i][1]);
    f.classList.toggle('fora', p > faixas[i][1]);
  });
}

async function carregarCena() {
  try {
    const { criarCena } = await import('./cena.js');
    cena = criarCena(canvas, { reduzido });
    cena.modo(palcoAtual);
    canvas.addEventListener('webglcontextlost', () => {
      cena?.parar();
      cena = null;
      document.documentElement.classList.add('sem-3d');
    });
    new ResizeObserver(() => cena?.ajustarTamanho()).observe(canvas);
    const olho = new IntersectionObserver((es) => {
      for (const e of es) if (e.target === canvas) palcoVisivel = e.isIntersecting;
      ligarOuPausar();
    });
    olho.observe(canvas);
    addEventListener('pointermove', (e) => cena?.ponteiro((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
    palcoVisivel = canvas.checkVisibility?.() ?? true;
    medirRolagem();
    ligarOuPausar();
    canvas.classList.add('pronta');
  } catch (erro) {
    cena = null;
    document.documentElement.classList.add('sem-3d');
  }
}

/* ---------- Rotas ---------- */

const rota = { pagina: '', valor: '' };
const alturas = new Map();
let porClique = false;

function lerRota(texto) {
  const limpo = /^[a-z0-9-]*$/i.test(texto) ? texto : 'nada';
  const [pagina = 'inicio', ...resto] = (limpo || 'inicio').split('-');
  return { pagina, valor: resto.join('-') };
}

function mostrarPagina({ pagina, valor }, topo) {
  const titulos = { inicio: 'Móveis para área externa', loja: 'Loja', materiais: 'Materiais', sobre: 'Sobre', favoritos: 'Favoritos', sacola: 'Sacola', entrega: 'Entrega e contato' };
  let nome = pagina;
  let titulo = titulos[pagina];

  if (pagina === 'loja' && (topo || !rota.pagina)) {
    limparFiltros();
    if (CATEGORIAS[valor]) filtro.cat = valor;
    else if (ATALHOS[valor]) filtro[ATALHOS[valor][0]] = ATALHOS[valor][1];
  }
  if (pagina === 'loja') desenharLoja();
  if (pagina === 'favoritos') desenharFavoritos();
  if (pagina === 'sacola') desenharSacola();
  if (pagina === 'produto') {
    const p = estado.produto(valor);
    if (p) {
      desenharProduto(p);
      titulo = p.nome;
    } else nome = 'nada';
  } else if (!titulos[pagina]) nome = 'nada';

  const primeira = !rota.pagina;
  Object.assign(rota, { pagina: nome, valor });
  $$('[data-pagina]').forEach((s) => { s.hidden = s.dataset.pagina !== nome; });
  $$('.topo__nav a').forEach((a) => {
    if (a.hash === `#${pagina}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = `SurgiLar | ${titulo || 'Página não encontrada'}`;
  $('[data-espiada]').hidden = true;
  fecharMenu();
  scrollTo(0, topo ? 0 : alturas.get(`${pagina}-${valor}`) || 0);
  if (!primeira) {
    const h1 = $(`[data-pagina="${nome}"] h1`);
    h1?.setAttribute('tabindex', '-1');
    h1?.focus({ preventScroll: true });
  }
  if (nome === 'inicio') usarPalco('abertura');
  else if (nome === 'materiais') usarPalco('macro');
  else ligarOuPausar();
}

let passagem = 0;
function irPara(texto, topo) {
  const nova = lerRota(texto);
  if (rota.pagina) alturas.set(`${rota.pagina}-${rota.valor}`, scrollY);
  clearTimeout(passagem);
  if (reduzido || !rota.pagina || (nova.pagina === rota.pagina && nova.pagina !== 'produto')) {
    mostrarPagina(nova, topo);
    return;
  }
  // Duas fitas, ouro e café, cruzam a tela enquanto a página troca.
  const raiz = document.documentElement;
  raiz.classList.remove('passando');
  void raiz.offsetWidth;
  raiz.classList.add('passando');
  passagem = setTimeout(() => {
    mostrarPagina(nova, topo);
    passagem = setTimeout(() => raiz.classList.remove('passando'), 560);
  }, 400);
}

function navegar(texto) {
  porClique = true;
  let mudou = false;
  try {
    mudou = location.hash !== `#${texto}`;
    if (mudou) location.hash = texto;
  } catch { mudou = false; }
  if (!mudou || location.hash !== `#${texto}`) {
    porClique = false;
    irPara(texto, true);
  }
}

addEventListener('hashchange', () => {
  irPara(location.hash.slice(1), porClique);
  porClique = false;
});

/* ---------- Eventos gerais ---------- */

function fecharMenu() {
  document.body.classList.remove('menu-aberto');
  $('.topo__menu').setAttribute('aria-expanded', 'false');
}
$('.topo__menu').addEventListener('click', () => {
  const aberto = document.body.classList.toggle('menu-aberto');
  $('.topo__menu').setAttribute('aria-expanded', String(aberto));
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-aberto')) {
    fecharMenu();
    $('.topo__menu').focus();
  }
});

document.addEventListener('click', (e) => {
  const alvo = e.target.closest('a, button');
  if (!alvo) return;
  if (alvo.matches('[data-pular]')) {
    e.preventDefault();
    $('#conteudo').focus();
    return;
  }
  const href = alvo.getAttribute('href');
  if (href?.startsWith('#') && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    $('[data-aviso]').classList.remove('visivel');
    navegar(href.slice(1));
    return;
  }
  const { fav, por, passo, id, tirar } = alvo.dataset;
  if (fav) {
    const p = estado.produto(fav);
    const ficou = estado.alternarFavorito(p.id);
    if (!ficou && rota.pagina === 'favoritos') {
      avisar(`${p.nome} saiu dos favoritos.`, { acao: () => estado.alternarFavorito(p.id) });
      $('[data-pagina="favoritos"] h1').focus({ preventScroll: true });
    }
  } else if (por) {
    estado.porNaSacola(Number(por));
    avisar(`${estado.produto(por).nome} está na sacola.`, { sacola: true });
  } else if (passo) {
    estado.porNaSacola(Number(id), Number(passo));
    const mesmo = $(`[data-passo="${passo}"][data-id="${id}"]`);
    (mesmo?.disabled ? $(`[data-passo="${-passo}"][data-id="${id}"]`) : mesmo)?.focus();
  } else if (tirar) {
    const p = estado.produto(tirar);
    avisar(`${p.nome} saiu da sacola.`, { acao: estado.tirarDaSacola(p.id) });
    $('[data-pagina="sacola"] h1').focus({ preventScroll: true });
  } else if (alvo.closest('.cores')) trocarCor(alvo.dataset.cor);
});
$('[data-aviso] button').addEventListener('click', () => {
  desfazer?.();
  desfazer = null;
  document.activeElement?.blur();
  $('[data-aviso]').classList.remove('visivel');
});

estado.aoMudar(() => {
  atualizarContas(true);
  if (rota.pagina === 'favoritos') desenharFavoritos();
  if (rota.pagina === 'sacola') desenharSacola();
});

let agendado = false;
addEventListener('scroll', () => {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(() => {
    agendado = false;
    if (rota.pagina === 'inicio' || rota.pagina === 'materiais') medirRolagem();
  });
}, { passive: true });
addEventListener('resize', medirRolagem);
document.addEventListener('visibilitychange', ligarOuPausar);
try { history.scrollRestoration = 'manual'; } catch { /* alguns iframes não deixam */ }

montarInicio();
montarFiltros();
montarMateriais();
montarMapa();
atualizarContas(false);
trocarCor('champanhe');
irPara(location.hash.slice(1), false);
carregarCena();
