/**
 * equipe.service.js — logins de quem ajuda a cadastrar.
 * Só o professor (admin) usa estas funções.
 */
import { tabela, espera, copia } from './api.js';
import { novoId } from '../utils/id.js';

export async function listar() {
  await espera();
  const contatos = tabela.ler('contatos');
  return copia(
    tabela.ler('usuarios').map((u) => ({
      ...u,
      cadastros: contatos.filter((c) => c.cadastradoPor === u.id).length,
    })),
  );
}

export function nomesPorId() {
  return Object.fromEntries(tabela.ler('usuarios').map((u) => [u.id, u.nome]));
}

export async function criar({ nome, usuario }) {
  await espera(250);
  const lista = tabela.ler('usuarios');
  const login = String(usuario).trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(login)) throw new Error('Usuário: use de 3 a 30 letras minúsculas, números, ponto ou traço.');
  if (lista.some((u) => u.usuario === login)) throw new Error('Esse usuário já existe.');
  // Na versão real a senha provisória vai para o back-end (com hash) e
  // a pessoa é obrigada a trocar no primeiro acesso.
  const novo = { id: novoId('u'), nome: nome.trim(), usuario: login, papel: 'equipe', ativo: true, ultimoAcesso: null };
  tabela.gravar('usuarios', [...lista, novo]);
  return copia(novo);
}

export async function alternarAcesso(id) {
  await espera(150);
  const lista = tabela.ler('usuarios').map((u) => (u.id === id && u.papel !== 'admin' ? { ...u, ativo: !u.ativo } : u));
  tabela.gravar('usuarios', lista);
}
