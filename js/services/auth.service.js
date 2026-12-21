/**
 * auth.service.js — login e permissões.
 *
 * PROTÓTIPO: qualquer usuário ativo entra com a senha 1234.
 * NA VERSÃO REAL: a senha vai para o back-end, que compara com o
 * hash (bcrypt) guardado no banco e devolve um token. O navegador
 * nunca decide sozinho quem pode o quê; o servidor confere de novo
 * em cada pedido.
 */
import { storage } from './storage.js';
import { tabela, espera } from './api.js';

const SENHA_DEMO = '1234';

export async function entrar(usuario, senha) {
  await espera(300);
  const u = tabela.ler('usuarios').find((x) => x.usuario === String(usuario).trim().toLowerCase());
  if (!u || senha !== SENHA_DEMO) throw new Error('Usuário ou senha incorretos.');
  if (!u.ativo) throw new Error('Este acesso está bloqueado. Fale com o professor.');
  const usuarios = tabela.ler('usuarios').map((x) => (x.id === u.id ? { ...x, ultimoAcesso: new Date().toISOString() } : x));
  tabela.gravar('usuarios', usuarios);
  const sessao = { id: u.id, nome: u.nome, papel: u.papel, desde: Date.now() };
  storage.gravar('sessao', sessao);
  return sessao;
}

export function sair() {
  storage.gravar('sessao', null);
  location.href = raizDoSite() + 'index.html';
}

export const sessaoAtual = () => storage.ler('sessao');
export const ehAdmin = () => sessaoAtual()?.papel === 'admin';

/** Caminho até a raiz do site (funciona dentro de /pages e no GitHub Pages). */
export function raizDoSite() {
  return location.pathname.includes('/pages/') ? '../' : './';
}

/**
 * Coloque no começo de cada tela protegida.
 * apenasAdmin: true -> equipe é mandada para o Início.
 */
export function exigirLogin({ apenasAdmin = false } = {}) {
  const s = sessaoAtual();
  if (!s) {
    location.replace(raizDoSite() + 'index.html');
    throw new Error('Sem login: indo para a tela de entrada.');
  }
  const u = tabela.ler('usuarios').find((x) => x.id === s.id);
  if (!u || !u.ativo) {
    sair();
    throw new Error('acesso bloqueado');
  }
  if (apenasAdmin && s.papel !== 'admin') {
    location.replace('inicio.html');
    throw new Error('Sem permissão: indo para o Início.'); // para o resto da página não rodar
  }
  return s;
}
