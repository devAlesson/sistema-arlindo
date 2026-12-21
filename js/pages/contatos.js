/** contatos.js — lista com busca, filtros e exportação. */
import { html, render, $ } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import { avatar } from '../components/avatar.js';
import * as Contatos from '../services/contatos.service.js';
import { nomesPorId } from '../services/equipe.service.js';
import { ddmm, ddmmaaaa } from '../utils/datas.js';
import { formatar } from '../utils/telefone.js';
import { baixarCSV } from '../utils/csv.js';
import { toast } from '../utils/toast.js';

const sessao = exigirLogin();
montarLayout('contatos', sessao);
const admin = sessao.papel === 'admin';
const nomes = nomesPorId();
const POR_PAGINA = 20;
let lista = [];
let mostrando = POR_PAGINA;

if (!admin) {
  $('#titulo').textContent = 'Meus cadastros';
  $('#filtro-cadastrou-box').hidden = true;
  $('#exportar').hidden = true;
  document.querySelectorAll('.col-admin').forEach((th) => th.remove());
} else {
  const sel = $('#filtro-cadastrou');
  Object.entries(nomes).forEach(([id, nome]) => sel.append(new Option(nome, id)));
}

const onde = (c) => (c.moradia === 'cidade' ? 'Cidade' : c.localidade);
const zonaSecao = (c) => [c.zona, c.secao].filter(Boolean).join(' / ') || '—';

function desenhar() {
  const pagina = lista.slice(0, mostrando);
  $('#subtitulo').textContent = `${lista.length} ${lista.length === 1 ? 'pessoa' : 'pessoas'}${$('#busca').value || $('#filtro-moradia').value || $('#filtro-cadastrou').value ? ' com esse filtro' : ' no cadastro'}`;

  render($('#tabela-corpo'), pagina.map((c) => html`
    <tr>
      <th scope="row"><a class="cell-person" href="pessoa.html?id=${c.id}">${avatar(c, 'sm')}<span><span class="strong">${c.nome}</span><span class="list-row__sub">${c.apelido}</span></span></a></th>
      <td>${formatar(c.whatsapp)}</td>
      <td>${ddmm(c.nascimento)}</td>
      <td>${onde(c)}</td>
      <td>${zonaSecao(c)}</td>
      ${admin ? html`<td>${nomes[c.cadastradoPor] ?? '—'}</td>` : ''}
    </tr>`));

  render($('#cartoes'), pagina.map((c) => html`
    <li><a class="list-row" href="pessoa.html?id=${c.id}">${avatar(c)}
      <span class="list-row__main"><span class="list-row__title" style="display:block">${c.nome}</span><span class="list-row__sub">${onde(c)}${c.secao ? `, seção ${c.secao}` : ''}</span></span>
      <span class="muted small">${ddmm(c.nascimento)}</span></a></li>`));

  $('#vazio').hidden = lista.length > 0;
  $('#tabela-box').hidden = lista.length === 0;
  $('#contagem').textContent = `Mostrando ${pagina.length} de ${lista.length}`;
  $('#mais').hidden = mostrando >= lista.length;
}

async function buscar() {
  lista = await Contatos.listar({
    busca: $('#busca').value,
    moradia: $('#filtro-moradia').value,
    cadastradoPor: $('#filtro-cadastrou').value,
  });
  mostrando = POR_PAGINA;
  desenhar();
}

// Espera a pessoa parar de digitar (300 ms) antes de buscar
let espera;
$('#busca').addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(buscar, 300); });
$('#filtro-moradia').addEventListener('change', buscar);
$('#filtro-cadastrou').addEventListener('change', buscar);
$('#mais').addEventListener('click', () => { mostrando += POR_PAGINA; desenhar(); });

$('#exportar').addEventListener('click', () => {
  baixarCSV(`contatos-${new Date().toISOString().slice(0, 10)}.csv`, [
    { titulo: 'Nome', valor: (c) => c.nome },
    { titulo: 'Apelido', valor: (c) => c.apelido },
    { titulo: 'WhatsApp', valor: (c) => formatar(c.whatsapp) },
    { titulo: 'Nascimento', valor: (c) => ddmmaaaa(c.nascimento) },
    { titulo: 'Onde mora', valor: onde },
    { titulo: 'Zona', valor: (c) => c.zona },
    { titulo: 'Seção', valor: (c) => c.secao },
    { titulo: 'Cadastrado por', valor: (c) => nomes[c.cadastradoPor] ?? '' },
  ], lista);
  toast(`Lista com ${lista.length} pessoas baixada.`);
});

buscar();
