/** inicio.js — tela inicial. Professor vê o resumo; equipe vê os próprios cadastros. */
import { html, render, $ } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import { icon, estrela } from '../components/icons.js';
import { avatar } from '../components/avatar.js';
import * as Contatos from '../services/contatos.service.js';
import * as Config from '../services/config.service.js';
import { nomesPorId } from '../services/equipe.service.js';
import { saudacao, dataPorExtenso, idadeNoAno, quandoCadastrou, proximoAniversario, quandoCurto, hoje } from '../utils/datas.js';
import { montarMensagem } from '../utils/mensagem.js';
import { linkWhatsApp } from '../utils/whatsapp.js';

const sessao = exigirLogin();
montarLayout('inicio', sessao);
const main = $('#conteudo');

const onde = (c) => (c.moradia === 'cidade' ? 'cidade' : c.localidade);
const ano = hoje().getFullYear();
const jaEnviou = (c) => c.parabens?.ano === ano && c.parabens?.enviada;
const doMes = (c) => { const d = new Date(c.criadoEm); return d.getMonth() === hoje().getMonth() && d.getFullYear() === ano; };

function hero({ numero, rotulo, extra, direita }) {
  const primeiro = sessao.papel === 'admin' ? 'professor' : sessao.nome.split(' ')[0];
  return html`
  <section class="grid-hero hero">
    <img class="hero__brush" src="../assets/img/pincelada.png" alt="" aria-hidden="true">
    <div class="hero__left">
      <p class="hero__hello">${saudacao()}, ${primeiro}.<span>${dataPorExtenso()}</span></p>
      <h1><span class="hero__num">${numero}</span><span class="hero__label">${rotulo}</span></h1>
      <p class="hero__extra">${estrela(26)}${extra}</p>
    </div>
    <div class="hero__right">${direita}</div>
  </section>`;
}

async function telaProfessor() {
  const [todos, deHoje, proximos, recentes, cfg] = await Promise.all([
    Contatos.todos(), Contatos.aniversariantes(0), Contatos.aniversariantes(7), Contatos.recentes(4), Config.obter(),
  ]);
  const nomes = nomesPorId();
  const total = todos.length;
  const pct = Math.min(100, Math.round((total / cfg.meta) * 100));
  const seteDias = Date.now() - 7 * 86400000;
  const semana = todos.filter((c) => new Date(c.criadoEm) >= seteDias).length;
  const interior = todos.filter((c) => c.moradia === 'interior').length;

  const linhaHoje = (c) => {
    const link = linkWhatsApp(c.whatsapp, montarMensagem(cfg.mensagemPadrao, c));
    return html`
    <li class="list-row">
      ${avatar(c, 'lg')}
      <div class="list-row__main">
        <a class="list-row__title list-row__title--big" href="pessoa.html?id=${c.id}">${c.nome}</a>
        <div class="list-row__sub">faz ${idadeNoAno(c.nascimento)} anos, ${onde(c)}</div>
        ${jaEnviou(c) ? html`<div class="sent">${icon('check', 16)}Mensagem enviada</div>` : ''}
      </div>
      <a class="btn btn--line only-desktop" href="${link}" target="_blank" rel="noopener" data-enviou="${c.id}">${icon('chat')}Dar parabéns</a>
      <a class="btn btn--icon only-mobile" href="${link}" target="_blank" rel="noopener" data-enviou="${c.id}" aria-label="Dar parabéns a ${c.nome} no WhatsApp">${icon('chat', 22)}</a>
    </li>`;
  };

  render(main, html`
    ${hero({
      numero: total, rotulo: 'pessoas cadastradas', extra: `${todos.filter(doMes).length} novas neste mês`,
      direita: html`
        <div class="stack">
          <div class="stack-sm">
            <div class="section-head"><span class="strong">Meta: ${cfg.meta} pessoas</span><span class="h2">${pct}%</span></div>
            <div class="progress" role="img" aria-label="${total} de ${cfg.meta} pessoas, ${pct}% da meta"><span style="width:${pct}%"></span></div>
            <span class="muted">${total >= cfg.meta ? 'Meta alcançada!' : `Faltam ${cfg.meta - total} para chegar lá.`}</span>
          </div>
          <div class="fields-2 keep-2">
            <div class="kpi kpi--sm tint-0"><div class="kpi__n">${semana}</div><div class="kpi__t">nesta semana</div></div>
            <div class="kpi kpi--sm tint-1"><div class="kpi__n">${interior}</div><div class="kpi__t">no interior</div></div>
          </div>
        </div>`,
    })}
    <section class="grid-hero">
      <div class="panel panel--yellow">
        <div class="section-head"><h2 class="h2">Hoje é dia de dar parabéns</h2><span class="row strong">${estrela(24)}${deHoje.length} ${deHoje.length === 1 ? 'pessoa' : 'pessoas'}</span></div>
        ${deHoje.length ? html`<ul class="clean">${deHoje.map(linhaHoje)}</ul>` : html`<p>Ninguém faz aniversário hoje.</p>`}
      </div>
      <div class="stack-sm">
        <div class="section-head"><h2 class="h2">Próximos 7 dias</h2><a class="link-strong" href="aniversarios.html">Ver o mês</a></div>
        <ul class="clean">
          ${proximos.filter((c) => c.faltam > 0).slice(0, 5).map((c) => {
            const d = proximoAniversario(c.nascimento);
            return html`<li class="list-row"><span class="date-big">${d.getDate()}<small>${quandoCurto(c.faltam, d)}</small></span><a class="list-row__title" href="pessoa.html?id=${c.id}">${c.nome}</a></li>`;
          })}
        </ul>
      </div>
    </section>
    <section class="grid-hero">
      <div class="stack-sm">
        <div class="section-head"><h2 class="h2">Últimos cadastros</h2><a class="link-strong" href="contatos.html">Ver todos</a></div>
        <ul class="clean">
          ${recentes.map((c) => html`
            <li><a class="list-row" href="pessoa.html?id=${c.id}">${avatar(c)}<div class="list-row__main"><div class="strong">${c.nome}</div><div class="list-row__sub">${c.moradia === 'cidade' ? 'Cidade' : c.localidade}, por ${nomes[c.cadastradoPor] ?? '—'}</div></div><span class="muted small">${quandoCadastrou(c.criadoEm)}</span></a></li>`)}
        </ul>
      </div>
      <div class="stack">
        <h2 class="h2">Onde eles moram</h2>
        <div class="split" role="img" aria-label="Cidade ${total - interior}, interior ${interior}">
          <div style="flex:${total - interior}">${total - interior}</div><div style="flex:${interior}">${interior}</div>
        </div>
        <div class="row strong" style="gap:2px"><span style="flex:${total - interior}">Cidade</span><span style="flex:${interior}">Interior</span></div>
        <a class="link-strong" href="painel.html">Abrir o painel completo</a>
      </div>
    </section>`);

}

async function telaEquipe() {
  const meus = await Contatos.todos();
  const ultimos = [...meus].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)).slice(0, 6);
  render(main, html`
    ${hero({
      numero: meus.length, rotulo: 'pessoas cadastradas por você', extra: `${meus.filter(doMes).length} neste mês`,
      direita: html`<div class="stack"><a class="btn btn--lg btn--block" href="cadastro.html">${icon('plus', 22)}Cadastrar pessoa</a><p>Antes de salvar, pergunte se a pessoa autoriza guardar os dados dela.</p></div>`,
    })}
    <section class="stack-sm" style="max-width:800px">
      <div class="section-head"><h2 class="h2">Seus cadastros</h2><a class="link-strong" href="contatos.html">Ver todos</a></div>
      ${ultimos.length ? html`<ul class="clean">${ultimos.map((c) => html`
        <li class="list-row">${avatar(c)}<div class="list-row__main"><div class="strong">${c.nome}</div><div class="list-row__sub">${c.moradia === 'cidade' ? 'Cidade' : c.localidade}, ${quandoCadastrou(c.criadoEm)}</div></div><a class="btn btn--line btn--sm" href="cadastro.html?id=${c.id}">Corrigir</a></li>`)}</ul>`
        : html`<p class="empty">Você ainda não cadastrou ninguém.</p>`}
    </section>`);
}

// Ao tocar em "Dar parabéns", marca como enviada (o WhatsApp abre em outra aba)
main.addEventListener('click', (e) => {
  const a = e.target.closest('[data-enviou]');
  if (a) Contatos.marcarParabens(a.dataset.enviou, { enviada: true }).then(() => setTimeout(telaProfessor, 400));
});

sessao.papel === 'admin' ? telaProfessor() : telaEquipe();
