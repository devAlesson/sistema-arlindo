/**
 * telefone.js — WhatsApp guardado só com números: "91900000001".
 * Na tela mostramos formatado: (91) 90000-0001.
 */
export const soDigitos = (v) => String(v ?? '').replace(/\D/g, '');

export function formatar(valor) {
  const d = soDigitos(valor).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Celular brasileiro: DDD (2) + 9 + 8 dígitos = 11 números. */
export function ehCelularValido(valor) {
  const d = soDigitos(valor);
  return d.length === 11 && d[2] === '9';
}

/** Máscara enquanto digita, mantendo o cursor no fim. */
export function aplicarMascara(input) {
  input.addEventListener('input', () => {
    input.value = formatar(input.value);
  });
}
