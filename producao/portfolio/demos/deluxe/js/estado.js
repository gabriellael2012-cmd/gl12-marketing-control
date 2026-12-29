// Favoritos e sacola: em memória, com cópia no localStorage quando ele existe.

import { PRODUTOS } from './dados.js';

const CHAVE = 'gl12-conceito-surgilar';
const porId = new Map(PRODUTOS.map((p) => [p.id, p]));
const favoritos = new Set();
const sacola = new Map();
const ouvintes = new Set();
export const MAXIMO = 20;

try {
  const salvo = JSON.parse(localStorage.getItem(CHAVE)) || {};
  for (const id of salvo.favoritos || []) if (porId.has(id)) favoritos.add(id);
  for (const [id, n] of salvo.sacola || []) {
    if (porId.has(id) && Number.isInteger(n) && n > 0) sacola.set(id, Math.min(n, MAXIMO));
  }
} catch { /* sem armazenamento, segue só em memória */ }

function mudou() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ favoritos: [...favoritos], sacola: [...sacola] }));
  } catch { /* idem */ }
  ouvintes.forEach((f) => f());
}

export const produto = (id) => porId.get(Number(id));
export const aoMudar = (f) => ouvintes.add(f);

export const ehFavorito = (id) => favoritos.has(id);
export const listaFavoritos = () => [...favoritos].map(produto);
export function alternarFavorito(id) {
  if (!favoritos.delete(id)) favoritos.add(id);
  mudou();
  return favoritos.has(id);
}

export const itensSacola = () => [...sacola].map(([id, quantidade]) => ({ produto: produto(id), quantidade }));
export const contarSacola = () => [...sacola.values()].reduce((a, b) => a + b, 0);
export const totalSacola = () => itensSacola().reduce((s, i) => s + i.produto.preco * i.quantidade, 0);
export function porNaSacola(id, soma = 1) {
  sacola.set(id, Math.min(MAXIMO, Math.max(1, (sacola.get(id) || 0) + soma)));
  mudou();
}
// Remove e devolve uma função que desfaz, na mesma posição da lista.
export function tirarDaSacola(id) {
  const antes = [...sacola];
  sacola.delete(id);
  mudou();
  return () => {
    const agora = new Map(sacola);
    sacola.clear();
    for (const [i, n] of antes) if (i === id || agora.has(i)) sacola.set(i, agora.get(i) ?? n);
    for (const [i, n] of agora) if (!sacola.has(i)) sacola.set(i, n);
    mudou();
  };
}
