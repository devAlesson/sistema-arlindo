/** pessoa.js — ficha de uma pessoa. Abre com pessoa.html?id=... */
import { html, render, $, param } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import { icon, estrela } from '../components/icons.js';
import { avatar } from '../components/avatar.js';
import * as Contatos from '../services/contatos.service.js';
import * as Config from '../services/config.service.js';
import { nomesPorId } from '../services/equipe.service.js';
import { ddmmaaaa, diasAte, idadeNoAno, proximoAniversario } from '../utils/datas.js';
import { formatar } from '../utils/telefone.js';
import { montarMensagem } from '../utils/mensagem.js';
import { linkWhatsApp } from '../utils/whatsapp.js';
import { toast, confirmar } from '../utils/toast.js';

const sessao = exigirLogin();
montarLayout('contatos', sessao);
const admin = sessao.papel === 'admin';
const main = $('#conteudo');

const [c, cfg] = await Promise.all([Contatos.obter(param('id')), Config.obter()]);

if (!c) {
  render(main, html`<div class="stack"><h1 class="h2">Cadastro não encontrado</h1><p>Pode ter sido excluído, ou você não tem acesso a ele.</p><a class="btn btn--line" href="contatos.html">Voltar para a lista</a></div>`);
} else {
  const nomes = nomesPorId();
  const faltam = diasAte(c.nascimento);
  const idade = idadeNoAno(c.nascimento, proximoAniversario(c.nascimento));
  const quando = faltam === 0 ? `Faz ${idade} anos hoje` : faltam === 1 ? `Faz ${idade} anos amanhã` : `Faz ${idade} anos em ${faltam} dias`;
  const partes = c.nome.split(' ');
  const dado = (t, v) => html`<div class="dado"><dt>${t}</dt><dd>${v || '—'}</dd></div>`;
  document.title = `${c.nome} · Profº Arlindo`;

  render(main, html`
    <a class="link-strong back" href="contatos.html">${icon('voltar', 18)}Voltar para a lista</a>
    <section class="grid-hero hero hero--person">
      <img class="hero__brush" src="../assets/img/pincelada.png" alt="" aria-hidden="true">
      <div class="hero__left stack">
        <p class="row strong">${faltam === 0 ? estrela(30) : ''}${quando}</p>
        <div class="row" style="gap:20px;align-items:center">
          ${c.foto ? avatar(c, 'xl') : ''}
          <h1 class="person-name">${partes[0]}<br>${partes.slice(1).join(' ')}</h1>
        </div>
      </div>
      <div class="hero__right stack-sm">
        <a class="btn btn--lg" href="${linkWhatsApp(c.whatsapp, montarMensagem(cfg.mensagemPadrao, c))}" target="_blank" rel="noopener" id="zap">${icon('chat')}${faltam === 0 ? 'Dar parabéns no WhatsApp' : 'Mandar mensagem'}</a>
        ${admin ? html`<a class="btn btn--line btn--lg" href="flyer.html?id=${c.id}">Fazer o flyer</a>` : ''}
      </div>
    </section>
    <section class="grid-hero">
      <div class="stack">
        <div class="section-head"><h2 class="h2">Dados</h2><a class="btn btn--line btn--sm" href="cadastro.html?id=${c.id}">${icon('editar', 18)}Editar</a></div>
        <dl class="dados">
          ${dado('Apelido', c.apelido)}${dado('WhatsApp', formatar(c.whatsapp))}
          ${dado('Nascimento', ddmmaaaa(c.nascimento))}${dado('Onde mora', c.moradia === 'cidade' ? 'Cidade' : `Interior, ${c.localidade}`)}
          ${dado('Zona', c.zona)}${dado('Seção', c.secao)}
          ${dado('Cadastrado por', nomes[c.cadastradoPor])}${dado('Data do cadastro', ddmmaaaa(c.criadoEm.slice(0, 10)))}
        </dl>
      </div>
      <div class="stack">
        <div class="stack-sm"><h2 class="h2">Autorização</h2><p>Autorizou o cadastro em ${ddmmaaaa(c.autorizadoEm.slice(0, 10))}. Quem marcou foi ${nomes[c.cadastradoPor] ?? '—'}.</p></div>
        ${admin ? html`<div class="stack-sm"><h2 class="h2">Excluir do cadastro</h2><p class="muted">Se a pessoa pedir para sair, apague aqui. Os dados somem de vez.</p><div><button class="btn btn--line" type="button" id="excluir">${icon('lixo', 18)}Excluir ${partes[0]}</button></div></div>` : ''}
      </div>
    </section>`);

  $('#zap').addEventListener('click', () => { if (faltam === 0) Contatos.marcarParabens(c.id, { enviada: true }); });

  $('#excluir')?.addEventListener('click', async () => {
    const ok = await confirmar({ titulo: `Excluir ${c.nome}?`, texto: 'Os dados dessa pessoa serão apagados e não dá para desfazer.', ok: 'Sim, excluir' });
    if (!ok) return;
    await Contatos.excluir(c.id);
    toast('Cadastro excluído.');
    setTimeout(() => (location.href = 'contatos.html'), 700);
  });
}
