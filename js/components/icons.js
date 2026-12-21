/**
 * icons.js — ícones em SVG desenhados à mão (traço), sem biblioteca.
 * icon('plus', 20) devolve HTML confiável (raw) para usar no html``.
 */
import { raw } from '../utils/dom.js';

const PATHS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  chat: '<path d="M20 11.5a8 8 0 0 1-11.7 7.1L4 20l1.4-4.1A8 8 0 1 1 20 11.5z"/>',
  busca: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  casa: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.6 2.6-6 6-6s6 2.4 6 6M16 5a3.4 3.4 0 0 1 0 6.4M17.5 14.4c2.2.7 3.5 2.8 3.5 5.6"/>',
  bolo: '<path d="M4 20h16v-7H4zM4 16c1.6 1.4 3 1.4 4.6 0 1.6 1.4 3.2 1.4 4.8 0 1.6 1.4 3.2 1.4 6.6 0M12 13V8.5M12 5.5v.01"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  baixar: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  sino: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 21h4"/>',
  seta: '<path d="M5 9l7 7 7-7"/>',
  voltar: '<path d="M15 5l-7 7 7 7"/>',
  enviar: '<path d="M4 12l16-8-6 16-3-7z"/>',
  sair: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  lixo: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  editar: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  compartilhar: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
};

export function icon(nome, tam = 20) {
  return raw(`<svg aria-hidden="true" width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${PATHS[nome] ?? ''}</svg>`);
}

/** A estrela com o sol, igual à da logo. */
export function estrela(tam = 24, classe = '') {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 9.4 : 4;
    const a = (i * Math.PI) / 5;
    pts.push(`${(12 + r * Math.sin(a)).toFixed(2)},${(12.6 - r * Math.cos(a)).toFixed(2)}`);
  }
  return raw(`<svg class="${classe}" aria-hidden="true" width="${tam}" height="${tam}" viewBox="0 0 24 24"><circle cx="12" cy="12.4" r="8.6" fill="#FBE93B"/><polygon points="${pts.join(' ')}" fill="#23C7ED" stroke="#1496B8" stroke-width=".7"/></svg>`);
}
