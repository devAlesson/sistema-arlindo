/**
 * api.js — a "API de mentira".
 *
 * As telas NUNCA mexem no localStorage direto: elas chamam os serviços
 * (contatos.service, equipe.service...), que chamam esta camada.
 * Quando o back-end ficar pronto, só ESTE arquivo e os serviços mudam
 * (trocando por fetch()), e as telas continuam iguais.
 */
import { APP } from '../config.js';
import { storage } from './storage.js';
import { gerarContatos, USUARIOS_INICIAIS, CONFIG_INICIAL } from '../data/seed.js';
import { hoje } from '../utils/datas.js';

export const espera = (ms = APP.latenciaFalsa) => new Promise((ok) => setTimeout(ok, ms));
export const copia = (obj) => structuredClone(obj);

/** Cria os dados de exemplo na primeira vez que o sistema abre. */
export function garantirDados() {
  if (storage.ler('contatos')) return;
  storage.gravar('contatos', gerarContatos(hoje()));
  storage.gravar('usuarios', USUARIOS_INICIAIS);
  storage.gravar('config', CONFIG_INICIAL);
}

export function restaurarDemo() {
  const sessao = storage.ler('sessao');
  storage.apagarTudo();
  garantirDados();
  if (sessao) storage.gravar('sessao', sessao);
}

export const tabela = {
  ler: (nome) => { garantirDados(); return storage.ler(nome, []); },
  gravar: (nome, dados) => storage.gravar(nome, dados),
};
