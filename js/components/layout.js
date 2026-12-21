/**
 * layout.js — monta o cabeçalho (computador) e o menu de baixo (celular).
 * Cada página só chama montarLayout('contatos') e marca onde está.
 * O menu muda conforme quem entrou: professor vê tudo, equipe vê só o dela.
 */
import { html, render, $ } from '../utils/dom.js';
import { icon, estrela } from './icons.js';
import { avatar } from './avatar.js';
import { sair, raizDoSite } from '../services/auth.service.js';
import { registrarServiceWorker } from './notificacoes.js';

const MENU_ADMIN = [
  { id: 'inicio', href: 'inicio.html', texto: 'Início', icone: 'casa' },
  { id: 'contatos', href: 'contatos.html', texto: 'Contatos', icone: 'pessoas' },
  { id: 'aniversarios', href: 'aniversarios.html', texto: 'Aniversários', icone: 'bolo' },
  { id: 'painel', href: 'painel.html', texto: 'Painel' },
  { id: 'equipe', href: 'equipe.html', texto: 'Equipe' },
  { id: 'ajustes', href: 'ajustes.html', texto: 'Ajustes' },
];
const MENU_EQUIPE = [
  { id: 'inicio', href: 'inicio.html', texto: 'Início', icone: 'casa' },
  { id: 'contatos', href: 'contatos.html', texto: 'Meus cadastros', icone: 'pessoas' },
];

export function montarLayout(ativo, sessao) {
  const admin = sessao.papel === 'admin';
  const menu = admin ? MENU_ADMIN : MENU_EQUIPE;
  const raiz = raizDoSite();

  render($('#topbar'), html`
    <header class="topbar">
      <a class="topbar__logo" href="inicio.html" aria-label="Início">
        <img src="${raiz}assets/img/logo.png" alt="Profº Arlindo Calandrini" width="140" height="64">
      </a>
      <nav class="topbar__nav only-desktop" aria-label="Principal">
        ${menu.map((m) => html`<a href="${m.href}" ${m.id === ativo ? html`aria-current="page"` : ''}>${m.id === ativo ? estrela(20) : ''}${m.texto}</a>`)}
      </nav>
      <div class="topbar__right">
        <a class="btn only-desktop" href="cadastro.html">${icon('plus')}Cadastrar</a>
        <div class="user-menu">
          <button class="user-menu__btn" type="button" aria-expanded="false" aria-label="Minha conta">${avatar({ id: sessao.id, nome: sessao.nome }, '')}</button>
          <div class="user-menu__pop" hidden>
            <div><strong>${sessao.nome}</strong><div class="small muted">${admin ? 'Acesso completo' : 'Equipe de cadastro'}</div></div>
            <button class="btn btn--line btn--sm" type="button" data-sair>${icon('sair', 18)}Sair</button>
          </div>
        </div>
      </div>
    </header>`);

  // Menu de baixo do celular: 4 atalhos + "Mais"
  const item = (m) => html`<a href="${m.href}" ${m.id === ativo ? html`aria-current="page"` : ''}>${m.id === ativo ? estrela(16, 'star-mark') : ''}${icon(m.icone, 23)}${m.texto.split(' ')[0]}</a>`;
  const cadastrar = html`<a class="bottom-nav__plus" href="cadastro.html" ${ativo === 'cadastro' ? html`aria-current="page"` : ''}><span class="circle">${icon('plus', 24)}</span>Cadastrar</a>`;
  const extras = admin ? MENU_ADMIN.slice(3) : [];
  const maisAtivo = extras.some((m) => m.id === ativo) || ['flyer', 'aviso'].includes(ativo);

  render($('#bottom-nav'), html`
    <nav class="bottom-nav" aria-label="Menu do celular">
      <div class="sheet-mais" hidden id="sheet-mais">
        ${extras.map((m) => html`<a href="${m.href}">${m.texto}</a>`)}
        ${admin ? html`<a href="flyer.html">Flyer de aniversário</a>` : ''}
        <button type="button" data-sair>Sair</button>
      </div>
      <div class="bottom-nav__grid">
        ${item(menu[0])}${item(menu[1])}${cadastrar}
        ${admin ? item(menu[2]) : ''}
        <button type="button" aria-expanded="false" aria-controls="sheet-mais" data-mais ${maisAtivo ? html`class="is-active"` : ''}>
          ${maisAtivo ? estrela(16, 'star-mark') : ''}${icon('menu', 23)}Mais
        </button>
      </div>
    </nav>`);

  // Abre/fecha os menus
  const botaoMais = $('[data-mais]');
  const sheet = $('#sheet-mais');
  botaoMais.addEventListener('click', () => {
    const abrir = sheet.hidden;
    sheet.hidden = !abrir;
    botaoMais.setAttribute('aria-expanded', String(abrir));
  });
  const userBtn = $('.user-menu__btn');
  const pop = $('.user-menu__pop');
  userBtn.addEventListener('click', () => {
    pop.hidden = !pop.hidden;
    userBtn.setAttribute('aria-expanded', String(!pop.hidden));
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-menu')) { pop.hidden = true; userBtn.setAttribute('aria-expanded', 'false'); }
    if (!e.target.closest('.bottom-nav')) { sheet.hidden = true; botaoMais.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { pop.hidden = true; sheet.hidden = true; }
  });
  document.querySelectorAll('[data-sair]').forEach((b) => b.addEventListener('click', sair));

  registrarServiceWorker();
}
