/** equipe.js — quem pode cadastrar. Só o professor acessa. */
import { html, render, $ } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import { avatar } from '../components/avatar.js';
import * as Equipe from '../services/equipe.service.js';
import { quandoCadastrou } from '../utils/datas.js';
import { toast, confirmar } from '../utils/toast.js';

const sessao = exigirLogin({ apenasAdmin: true });
montarLayout('equipe', sessao);

const acesso = (u) => (u.ultimoAcesso ? quandoCadastrou(u.ultimoAcesso) : 'nunca entrou');
const situacao = (u) => (u.ativo ? html`<span class="strong">Liberado</span>` : html`<span class="tag-yel">Bloqueado</span>`);
const botao = (u) => (u.papel === 'admin' ? html`<span class="muted small">Dono</span>` : html`<button class="btn btn--line btn--sm" type="button" data-alternar="${u.id}" data-nome="${u.nome}" data-ativo="${u.ativo}">${u.ativo ? 'Bloquear' : 'Liberar'}</button>`);

async function desenhar() {
  const lista = await Equipe.listar();
  render($('#tabela-corpo'), lista.map((u) => html`
    <tr>
      <th scope="row"><span class="cell-person">${avatar(u)}<span><span class="strong">${u.nome}</span><span class="list-row__sub">${u.usuario}</span></span></span></th>
      <td><span class="num-md">${u.cadastros}</span></td>
      <td>${acesso(u)}</td>
      <td>${situacao(u)}</td>
      <td>${botao(u)}</td>
    </tr>`));
  render($('#cartoes'), lista.map((u) => html`
    <li class="list-row" style="flex-wrap:wrap">
      ${avatar(u)}
      <div class="list-row__main"><div class="strong">${u.nome}</div><div class="list-row__sub">${u.usuario}, entrou ${acesso(u)}</div></div>
      <span class="num-md">${u.cadastros}</span>
      <div class="row" style="width:100%;justify-content:space-between">${situacao(u)}${botao(u)}</div>
    </li>`));
}

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-alternar]');
  if (!b) return;
  if (b.dataset.ativo === 'true') {
    const ok = await confirmar({ titulo: `Bloquear ${b.dataset.nome}?`, texto: 'A pessoa não consegue mais entrar. Os cadastros que ela fez continuam no sistema.', ok: 'Bloquear' });
    if (!ok) return;
  }
  await Equipe.alternarAcesso(b.dataset.alternar);
  toast(b.dataset.ativo === 'true' ? 'Acesso bloqueado.' : 'Acesso liberado.');
  desenhar();
});

$('#abrir-novo').addEventListener('click', () => {
  $('#form-novo').hidden = !$('#form-novo').hidden;
  if (!$('#form-novo').hidden) $('#novo-nome').focus();
});

$('#form-novo').addEventListener('submit', async (e) => {
  e.preventDefault();
  const erro = $('#erro-novo');
  erro.hidden = true;
  try {
    if ($('#novo-nome').value.trim().length < 3) throw new Error('Digite o nome da pessoa.');
    if ($('#novo-senha').value.length < 6) throw new Error('A senha provisória precisa de pelo menos 6 caracteres.');
    await Equipe.criar({ nome: $('#novo-nome').value, usuario: $('#novo-usuario').value });
    e.target.reset();
    e.target.hidden = true;
    toast('Login criado. No protótipo, a senha de entrada é 1234.');
    desenhar();
  } catch (err) {
    erro.textContent = err.message;
    erro.hidden = false;
  }
});

desenhar();
