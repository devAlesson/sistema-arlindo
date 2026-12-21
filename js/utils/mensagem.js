/**
 * mensagem.js — troca [nome] e [idade] pelos dados da pessoa.
 */
import { TOKENS } from '../config.js';
import { idadeNoAno } from './datas.js';

export const primeiroNome = (nome) => String(nome ?? '').trim().split(/\s+/)[0] || '';

export function montarMensagem(modelo, contato) {
  return String(modelo ?? '')
    .split(TOKENS.nome).join(primeiroNome(contato.nome))
    .split(TOKENS.idade).join(String(idadeNoAno(contato.nascimento)));
}
