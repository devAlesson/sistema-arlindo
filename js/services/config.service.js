/**
 * config.service.js — ajustes do professor (mensagem, aviso, meta, localidades).
 */
import { tabela, espera, copia } from './api.js';
import { CONFIG_INICIAL, MODELOS } from '../data/seed.js';

export { MODELOS };

export async function obter() {
  await espera(60);
  const salvo = tabela.ler('config');
  return copia({ ...CONFIG_INICIAL, ...(Array.isArray(salvo) ? {} : salvo) });
}

export async function salvar(mudancas) {
  await espera(200);
  const atual = await obter();
  const novo = { ...atual, ...mudancas };
  tabela.gravar('config', novo);
  return copia(novo);
}
