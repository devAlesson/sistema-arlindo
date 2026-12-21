/**
 * storage.js — guarda os dados FICTÍCIOS no navegador (localStorage).
 *
 * ATENÇÃO: isto é só para o protótipo. localStorage não é seguro
 * para dados reais de pessoas. Na versão final, tudo vai para o
 * banco (MySQL na Aiven) através do back-end em Node.js.
 */
import { APP } from '../config.js';

const PREFIXO = `arlindo:v${APP.versaoDados}:`;

export const storage = {
  ler(chave, padrao = null) {
    try {
      const txt = localStorage.getItem(PREFIXO + chave);
      return txt ? JSON.parse(txt) : padrao;
    } catch {
      return padrao;
    }
  },
  gravar(chave, valor) {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
  },
  apagarTudo() {
    Object.keys(localStorage).filter((k) => k.startsWith('arlindo:')).forEach((k) => localStorage.removeItem(k));
  },
};
