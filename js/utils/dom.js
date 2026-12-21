/**
 * dom.js — ajudantes para montar HTML com SEGURANÇA.
 *
 * Por que isso importa: o nome de uma pessoa é digitado por alguém.
 * Se alguém cadastrar o nome  <img src=x onerror=alert(1)>  e a gente
 * jogar isso direto no innerHTML, o navegador EXECUTA o código (ataque XSS).
 *
 * Regra do projeto: todo HTML dinâmico passa pela função html``.
 * Ela escapa (neutraliza) tudo que vem de variável, a não ser que
 * você marque de propósito com raw() — só para HTML que NÓS escrevemos,
 * como ícones.
 */
const RAW = Symbol('raw');

export function esc(valor) {
  return String(valor ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Marca um texto como HTML confiável (não será escapado). */
export function raw(texto) {
  return { [RAW]: true, value: String(texto ?? '') };
}

function paraHtml(v) {
  if (v === null || v === undefined || v === false) return '';
  if (Array.isArray(v)) return v.map(paraHtml).join('');
  if (typeof v === 'object' && v[RAW]) return v.value;
  return esc(v);
}

/** Template seguro: html`<p>${nome}</p>` */
export function html(partes, ...valores) {
  let saida = '';
  partes.forEach((parte, i) => {
    saida += parte;
    if (i < valores.length) saida += paraHtml(valores[i]);
  });
  return raw(saida);
}

/** Coloca o resultado de html`` dentro de um elemento. */
export function render(el, conteudo) {
  if (!el) return;
  el.innerHTML = paraHtml(conteudo);
}

export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

/** Lê ?id=... da URL */
export function param(nome) {
  return new URLSearchParams(location.search).get(nome);
}
