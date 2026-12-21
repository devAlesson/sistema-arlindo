/** id.js — gera ids únicos (no back-end quem gera é o banco). */
export const novoId = (prefixo = 'c') =>
  `${prefixo}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
