/** painel.js — números e gráficos da base de contatos. */
import { html, render, $ } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import * as Contatos from '../services/contatos.service.js';
import * as Config from '../services/config.service.js';
import * as Equipe from '../services/equipe.service.js';
import { hoje, MESES_CURTOS } from '../utils/datas.js';

const sessao = exigirLogin({ apenasAdmin: true });
montarLayout('painel', sessao);

const [todos, cfg, equipe] = await Promise.all([Contatos.todos(), Config.obter(), Equipe.listar()]);
const ref = hoje();

function noPeriodo(periodo) {
  if (periodo === 'tudo') return todos;
  const inicio = periodo === 'mes' ? new Date(ref.getFullYear(), ref.getMonth(), 1) : new Date(ref.getFullYear(), ref.getMonth() - 5, 1);
  return todos.filter((c) => new Date(c.criadoEm) >= inicio);
}

/** Conta por uma chave e devolve [[nome, qtd], ...] do maior para o menor */
function contar(lista, chave) {
  const m = new Map();
  lista.forEach((c) => { const k = chave(c); m.set(k, (m.get(k) ?? 0) + 1); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

const barras = (linhas) => {
  const max = Math.max(1, ...linhas.map((l) => l[1]));
  return html`<div class="hbars">${linhas.map(([n, v]) => html`
    <div class="hbar" title="${n}: ${v}"><span class="hbar__label">${n}</span><span class="hbar__bar" style="width:${Math.max(2, (v / max) * 100)}%"></span><span class="hbar__n">${v}</span></div>`)}</div>`;
};

function desenhar() {
  const periodo = $('#periodo').value;
  const lista = noPeriodo(periodo);
  const nomes = Object.fromEntries(equipe.map((u) => [u.id, u.nome]));
  const ativos = equipe.filter((u) => u.ativo).length;
  const falta = Math.max(0, cfg.meta - todos.length);
  const rotuloPeriodo = { mes: 'neste mês', seis: 'nos últimos 6 meses', tudo: 'desde o começo' }[periodo];

  // Cadastros por mês (sempre os últimos 6 meses)
  const meses = Array.from({ length: 6 }, (_, i) => new Date(ref.getFullYear(), ref.getMonth() - 5 + i, 1));
  const porMes = meses.map((m) => todos.filter((c) => { const d = new Date(c.criadoEm); return d.getMonth() === m.getMonth() && d.getFullYear() === m.getFullYear(); }).length);
  const maxMes = Math.max(1, ...porMes);

  const secoes = contar(lista, (c) => (c.secao ? `Seção ${c.secao}` : 'Sem seção'));
  const topSecoes = secoes.slice(0, 5);
  const resto = secoes.slice(5).reduce((s, l) => s + l[1], 0);
  if (resto) topSecoes.push(['Outras', resto]);

  render($('#kpis'), html`
    <div class="kpi tint-0"><div class="kpi__n">${todos.length}</div><div class="kpi__t">pessoas no cadastro</div></div>
    <div class="kpi tint-1"><div class="kpi__n">${lista.length}</div><div class="kpi__t">cadastradas ${rotuloPeriodo}</div></div>
    <div class="kpi" style="background:var(--yel-soft)"><div class="kpi__n">${ativos}</div><div class="kpi__t">pessoas na equipe</div></div>
    <div class="kpi" style="background:var(--soft)"><div class="kpi__n">${falta}</div><div class="kpi__t">${falta ? `faltam para a meta de ${cfg.meta}` : 'meta alcançada'}</div></div>`);

  render($('#por-mes'), html`
    <div class="cols" role="img" aria-label="Cadastros por mês: ${meses.map((m, i) => `${MESES_CURTOS[m.getMonth()]} ${porMes[i]}`).join(', ')}">
      ${porMes.map((v) => html`<div class="cols__col"><span class="cols__n">${v}</span><span class="cols__bar" style="height:${(v / maxMes) * 82}%"></span></div>`)}
    </div>
    <div class="cols__labels">${meses.map((m) => html`<span>${MESES_CURTOS[m.getMonth()]}</span>`)}</div>`);

  render($('#quem-cadastrou'), barras(contar(lista, (c) => nomes[c.cadastradoPor] ?? 'Outro')));
  render($('#localidades'), barras(contar(lista, (c) => (c.moradia === 'cidade' ? 'Cidade' : c.localidade))));
  render($('#secoes'), barras(topSecoes));
  $('#rotulo-periodo').textContent = rotuloPeriodo;
}

$('#periodo').addEventListener('change', desenhar);
desenhar();
