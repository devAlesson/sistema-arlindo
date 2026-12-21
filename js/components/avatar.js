/** avatar.js — foto da pessoa ou as iniciais num círculo colorido. */
import { html } from '../utils/dom.js';

export function iniciais(nome) {
  const p = String(nome ?? '').trim().split(/\s+/);
  return ((p[0]?.[0] ?? '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}

/** Cor fixa por pessoa (a mesma pessoa sempre tem a mesma cor). */
function tom(id) {
  let n = 0;
  for (const ch of String(id)) n = (n + ch.charCodeAt(0)) % 3;
  return n;
}

export function avatar(pessoa, tamanho = '') {
  const cls = `avatar ${tamanho ? 'avatar--' + tamanho : ''} tint-${tom(pessoa.id ?? pessoa.nome)}`;
  if (pessoa.foto) return html`<span class="${cls}" aria-hidden="true"><img src="${pessoa.foto}" alt=""></span>`;
  return html`<span class="${cls}" aria-hidden="true">${iniciais(pessoa.nome)}</span>`;
}
