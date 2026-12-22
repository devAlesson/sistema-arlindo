/**
 * config.js — constantes do sistema num lugar só.
 * Quando o back-end existir, a URL da API entra aqui.
 */
export const APP = {
  nome: 'Profº Arlindo Calandrini',
  nomeCurto: 'Profº Arlindo',
  ddi: '55',                // Brasil, para o link do WhatsApp
  zonaEleitoral: '10',      // todo mundo daqui é da zona 10, por isso o cadastro só pede a seção
  versaoDados: 1,           // mude para apagar os dados fictícios antigos
  latenciaFalsa: 120,       // ms: simula o tempo de resposta de uma API
  // apiUrl: 'https://sua-api.com/v1', // usado na fase do back-end
};

/** Tokens que a pessoa pode usar no texto da mensagem */
export const TOKENS = {
  nome: '[nome]',
  idade: '[idade]',
};
