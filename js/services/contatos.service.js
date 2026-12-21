/**
 * contatos.service.js — tudo que se faz com as pessoas cadastradas.
 * Regra de permissão: a equipe só enxerga e corrige quem ela cadastrou.
 */
import { tabela, espera, copia } from './api.js';
import { sessaoAtual } from './auth.service.js';
import { soDigitos } from '../utils/telefone.js';
import { novoId } from '../utils/id.js';
import { diasAte, hoje } from '../utils/datas.js';

const ler = () => tabela.ler('contatos');
const gravar = (lista) => tabela.gravar('contatos', lista);

function visiveis() {
  const s = sessaoAtual();
  const todos = ler();
  return s?.papel === 'admin' ? todos : todos.filter((c) => c.cadastradoPor === s?.id);
}

const semAcento = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/**
 * filtros: { busca, moradia: 'cidade'|'interior', cadastradoPor }
 */
export async function listar(filtros = {}) {
  await espera();
  const busca = semAcento(filtros.busca);
  const digitos = soDigitos(filtros.busca);
  return copia(
    visiveis()
      .filter((c) => !busca || semAcento(`${c.nome} ${c.apelido}`).includes(busca) || (digitos.length > 2 && c.whatsapp.includes(digitos)))
      .filter((c) => !filtros.moradia || c.moradia === filtros.moradia)
      .filter((c) => !filtros.cadastradoPor || c.cadastradoPor === filtros.cadastradoPor)
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
  );
}

export async function recentes(qtd = 4) {
  await espera();
  return copia([...visiveis()].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)).slice(0, qtd));
}

export async function obter(id) {
  await espera();
  const c = visiveis().find((x) => x.id === id);
  return c ? copia(c) : null;
}

/** Já existe alguém com este WhatsApp? (procura em TODOS, não só nos meus) */
export function donoDoWhatsApp(numero, ignorarId = null) {
  const d = soDigitos(numero);
  const achado = ler().find((c) => c.whatsapp === d && c.id !== ignorarId);
  if (!achado) return null;
  const s = sessaoAtual();
  const podeVer = s?.papel === 'admin' || achado.cadastradoPor === s?.id;
  return { id: achado.id, nome: podeVer ? achado.nome : null };
}

export async function salvar(dados) {
  await espera(250);
  const s = sessaoAtual();
  const lista = ler();
  const limpo = {
    nome: dados.nome.trim().replace(/\s+/g, ' '),
    apelido: (dados.apelido || '').trim(),
    whatsapp: soDigitos(dados.whatsapp),
    nascimento: dados.nascimento,
    moradia: dados.moradia,
    localidade: dados.moradia === 'interior' ? dados.localidade : '',
    zona: (dados.zona || '').trim(),
    secao: (dados.secao || '').trim(),
    foto: dados.foto ?? null,
  };
  if (dados.id) {
    const i = lista.findIndex((c) => c.id === dados.id);
    if (i < 0) throw new Error('Cadastro não encontrado.');
    if (s.papel !== 'admin' && lista[i].cadastradoPor !== s.id) throw new Error('Sem permissão para editar.');
    lista[i] = { ...lista[i], ...limpo };
    gravar(lista);
    return copia(lista[i]);
  }
  const agora = new Date().toISOString();
  const novo = {
    id: novoId(), ...limpo,
    autorizou: true, autorizadoEm: agora,
    cadastradoPor: s.id, criadoEm: agora, parabens: null,
  };
  lista.push(novo);
  gravar(lista);
  return copia(novo);
}

export async function excluir(id) {
  await espera(200);
  if (sessaoAtual()?.papel !== 'admin') throw new Error('Só o professor pode excluir.');
  gravar(ler().filter((c) => c.id !== id));
}

/** Marca o andamento do parabéns deste ano (mensagem e etapa do flyer). */
export async function marcarParabens(id, mudancas) {
  const lista = ler();
  const c = lista.find((x) => x.id === id);
  if (!c) return;
  const ano = hoje().getFullYear();
  const atual = c.parabens?.ano === ano ? c.parabens : { ano, enviada: false, etapaFlyer: 0 };
  c.parabens = { ...atual, ...mudancas };
  gravar(lista);
}

/** Aniversariantes nos próximos "dias" (0 = só hoje). Para a equipe, só os dela. */
export async function aniversariantes(dias = 0) {
  await espera();
  return copia(
    visiveis()
      .map((c) => ({ ...c, faltam: diasAte(c.nascimento) }))
      .filter((c) => c.faltam <= dias)
      .sort((a, b) => a.faltam - b.faltam || a.nome.localeCompare(b.nome, 'pt-BR')),
  );
}

/** Todos (para painel e calendário). */
export async function todos() {
  await espera();
  return copia(visiveis());
}
