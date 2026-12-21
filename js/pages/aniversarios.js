/** aniversarios.js — quem faz aniversário hoje, a mensagem e o calendário do mês. */
import { html, render, $ } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import { icon, estrela } from '../components/icons.js';
import { avatar } from '../components/avatar.js';
import * as Contatos from '../services/contatos.service.js';
import * as Config from '../services/config.service.js';
import { hoje, deISO, idadeNoAno, proximoAniversario, ddmm, MESES, dataPorExtenso } from '../utils/datas.js';
import { montarMensagem, primeiroNome } from '../utils/mensagem.js';
import { linkWhatsApp } from '../utils/whatsapp.js';

const sessao = exigirLogin({ apenasAdmin: true });
montarLayout('aniversarios', sessao);

const ETAPAS = ['Perguntei', 'Aceitou', 'Foto', 'Pronto', 'Postado'];
const ref = hoje();
const ano = ref.getFullYear();
const [cfg, todos] = await Promise.all([Config.obter(), Contatos.todos()]);
let deHoje = (await Contatos.aniversariantes(0));
let selecionado = 0;
const textos = {}; // texto editado só para uma pessoa (não muda o padrão)
let mesVisto = new Date(ref.getFullYear(), ref.getMonth(), 1);

const onde = (c) => (c.moradia === 'cidade' ? 'cidade' : c.localidade);
const status = (c) => (c.parabens?.ano === ano ? c.parabens : { enviada: false, etapaFlyer: 0 });

$('#subtitulo').textContent = `${dataPorExtenso(ref)}. Hoje ${deHoje.length === 1 ? 'é 1 pessoa' : `são ${deHoje.length}`}.`;

function desenharHoje() {
  if (!deHoje.length) {
    render($('#lista-hoje'), html`<p class="empty">Ninguém faz aniversário hoje.</p>`);
    $('#painel-mensagem').hidden = true;
    return;
  }
  render($('#lista-hoje'), deHoje.map((c, i) => html`
    <button type="button" class="pick" aria-pressed="${i === selecionado}" data-i="${i}">
      ${avatar(c, 'lg')}
      <span class="list-row__main">
        <span class="list-row__title list-row__title--big" style="display:block">${c.nome}</span>
        <span class="list-row__sub" style="display:block">faz ${idadeNoAno(c.nascimento)} anos, ${onde(c)}</span>
        ${status(c).enviada ? html`<span class="sent">${icon('check', 16)}Mensagem enviada</span>` : ''}
      </span>
    </button>`));
  desenharMensagem();
}

function desenharMensagem() {
  const c = deHoje[selecionado];
  const texto = textos[c.id] ?? montarMensagem(cfg.mensagemPadrao, c);
  $('#msg-titulo').textContent = `Mensagem para ${primeiroNome(c.nome)}`;
  $('#mensagem').value = texto;
  $('#abrir-zap').href = linkWhatsApp(c.whatsapp, texto);
  $('#flyer-titulo').textContent = `Flyer para ${primeiroNome(c.nome)}`;
  $('#montar-flyer').href = `flyer.html?id=${c.id}`;
  const etapa = status(c).etapaFlyer;
  render($('#etapas'), ETAPAS.map((t, i) => html`
    <li><button type="button" class="etapa" aria-pressed="${i < etapa}" data-etapa="${i}" aria-label="Etapa ${i + 1}: ${t}">${i + 1}</button><span>${t}</span></li>`));
}

$('#lista-hoje').addEventListener('click', (e) => {
  const b = e.target.closest('[data-i]');
  if (!b) return;
  selecionado = Number(b.dataset.i);
  desenharHoje();
});

$('#mensagem').addEventListener('input', (e) => {
  const c = deHoje[selecionado];
  textos[c.id] = e.target.value;
  $('#abrir-zap').href = linkWhatsApp(c.whatsapp, e.target.value);
});
$('#restaurar-texto').addEventListener('click', () => {
  delete textos[deHoje[selecionado].id];
  desenharMensagem();
});

$('#abrir-zap').addEventListener('click', async () => {
  const c = deHoje[selecionado];
  await Contatos.marcarParabens(c.id, { enviada: true, etapaFlyer: Math.max(1, status(c).etapaFlyer) });
  deHoje = await Contatos.aniversariantes(0);
  desenharHoje();
});

$('#etapas').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-etapa]');
  if (!b) return;
  const c = deHoje[selecionado];
  const i = Number(b.dataset.etapa);
  const atual = status(c).etapaFlyer;
  await Contatos.marcarParabens(c.id, { etapaFlyer: atual === i + 1 ? i : i + 1 });
  deHoje = await Contatos.aniversariantes(0);
  desenharMensagem();
});

// ---------- Próximos 7 dias ----------
const proximos = (await Contatos.aniversariantes(7)).filter((c) => c.faltam > 0);
render($('#proximos'), proximos.length ? proximos.map((c) => html`
  <li class="list-row"><span class="strong" style="width:58px">${ddmm(c.nascimento)}</span><a class="list-row__main" href="pessoa.html?id=${c.id}" style="color:inherit;text-decoration:none;font-weight:600">${c.nome}</a><span class="muted">${idadeNoAno(c.nascimento, proximoAniversario(c.nascimento))} anos</span></li>`)
  : html`<li class="muted">Ninguém nos próximos 7 dias.</li>`);

// ---------- Calendário ----------
function desenharCalendario() {
  const m = mesVisto.getMonth();
  const a = mesVisto.getFullYear();
  const diasNoMes = new Date(a, m + 1, 0).getDate();
  const porDia = {};
  todos.forEach((c) => {
    const n = deISO(c.nascimento);
    if (n.getMonth() === m) (porDia[n.getDate()] ??= []).push(c);
  });
  const total = Object.values(porDia).reduce((s, l) => s + l.length, 0);
  $('#cal-titulo').textContent = `${MESES[m][0].toUpperCase()}${MESES[m].slice(1)} de ${a}`;
  $('#cal-resumo').textContent = `${total} ${total === 1 ? 'aniversário' : 'aniversários'} no mês`;
  const vazios = new Date(a, m, 1).getDay();
  const ehHoje = (d) => a === ref.getFullYear() && m === ref.getMonth() && d === ref.getDate();
  render($('#cal-dias'), html`
    ${Array.from({ length: vazios }, () => html`<span></span>`)}
    ${Array.from({ length: diasNoMes }, (_, k) => {
      const d = k + 1;
      const qtd = porDia[d]?.length ?? 0;
      return html`<button type="button" class="dia ${ehHoje(d) ? 'dia--hoje' : ''} ${qtd ? 'dia--tem' : ''}" data-dia="${d}" ${qtd ? '' : 'disabled'} aria-label="${d} de ${MESES[m]}: ${qtd} ${qtd === 1 ? 'aniversário' : 'aniversários'}">
        <span>${d}</span>${qtd ? html`<span class="dia__marca">${estrela(26)}${qtd > 1 ? qtd : ''}</span>` : ''}</button>`;
    })}`);
  $('#cal-lista').hidden = true;
  $('#cal-dias').onclick = (e) => {
    const b = e.target.closest('[data-dia]');
    if (!b) return;
    const lista = porDia[b.dataset.dia] ?? [];
    $('#cal-lista').hidden = false;
    render($('#cal-lista'), html`<h3 class="strong">Dia ${b.dataset.dia}</h3><ul class="clean">${lista.map((c) => html`<li><a class="list-row" href="pessoa.html?id=${c.id}">${avatar(c, 'sm')}<span class="list-row__main strong">${c.nome}</span><span class="muted">${idadeNoAno(c.nascimento, new Date(a, m, 1))} anos</span></a></li>`)}</ul>`);
  };
}
$('#mes-anterior').addEventListener('click', () => { mesVisto = new Date(mesVisto.getFullYear(), mesVisto.getMonth() - 1, 1); desenharCalendario(); });
$('#mes-seguinte').addEventListener('click', () => { mesVisto = new Date(mesVisto.getFullYear(), mesVisto.getMonth() + 1, 1); desenharCalendario(); });

desenharHoje();
desenharCalendario();
