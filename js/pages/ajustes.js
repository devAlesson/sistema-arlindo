/** ajustes.js — mensagem de aniversário, aviso no celular, localidades e meta. */
import { html, render, $, $$ } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import * as Config from '../services/config.service.js';
import * as Contatos from '../services/contatos.service.js';
import { restaurarDemo } from '../services/api.js';
import { montarMensagem, primeiroNome } from '../utils/mensagem.js';
import { toast, confirmar } from '../utils/toast.js';
import { TOKENS } from '../config.js';
import { prepararTesteDeAviso } from '../components/aviso-teste.js';

const sessao = exigirLogin({ apenasAdmin: true });
montarLayout('ajustes', sessao);

const cfg = await Config.obter();
const [exemplo] = await Contatos.aniversariantes(30); // alguém real para a prévia
const pessoaPrevia = exemplo ?? { nome: 'Maria Exemplo', nascimento: '1980-01-01' };
const texto = $('#mensagem');

// ---------- Mensagem ----------
render($('#modelos'), Config.MODELOS.map((m) => html`<button type="button" class="pill-toggle" data-modelo="${m.id}" aria-pressed="false">${m.nome}</button>`));
texto.value = cfg.mensagemPadrao;
$('#previa-nome').textContent = primeiroNome(pessoaPrevia.nome);

function atualizarPrevia() {
  $('#previa').textContent = montarMensagem(texto.value, pessoaPrevia);
  $$('[data-modelo]').forEach((b) => b.setAttribute('aria-pressed', String(Config.MODELOS.find((m) => m.id === b.dataset.modelo).texto === texto.value)));
  $('#aviso-sem-nome').hidden = texto.value.includes(TOKENS.nome);
}
texto.addEventListener('input', atualizarPrevia);

$('#modelos').addEventListener('click', (e) => {
  const b = e.target.closest('[data-modelo]');
  if (!b) return;
  texto.value = Config.MODELOS.find((m) => m.id === b.dataset.modelo).texto;
  atualizarPrevia();
});

/** Coloca [nome] ou [idade] exatamente onde está o cursor */
$$('[data-inserir]').forEach((b) => b.addEventListener('click', () => {
  const token = TOKENS[b.dataset.inserir];
  const ini = texto.selectionStart ?? texto.value.length;
  const fim = texto.selectionEnd ?? texto.value.length;
  texto.setRangeText(token, ini, fim, 'end');
  texto.focus();
  atualizarPrevia();
}));
atualizarPrevia();

// ---------- Aviso ----------
$('#aviso-ativo').checked = cfg.avisoAtivo;
$('#hora-aviso').value = cfg.horaAviso;
$('#hora-previa').textContent = cfg.horaAviso;
$('#hora-aviso').addEventListener('input', (e) => { $('#hora-previa').textContent = e.target.value; });
prepararTesteDeAviso($('#testar-aviso'), $('#teste-resultado'));

// ---------- Localidades ----------
function desenharLocalidades() {
  render($('#localidades'), cfg.localidades.map((l, i) => html`
    <li class="chip ${i % 2 ? 'tint-1' : 'tint-0'}">${l}<button type="button" data-remover="${l}" aria-label="Remover ${l}">×</button></li>`));
}
desenharLocalidades();
$('#localidades').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-remover]');
  if (!b) return;
  const nome = b.dataset.remover;
  const usados = (await Contatos.todos()).filter((c) => c.localidade === nome).length;
  const ok = await confirmar({
    titulo: `Remover ${nome} da lista?`,
    texto: usados ? `${usados} pessoas continuam com essa localidade no cadastro. Ela só some da lista de opções.` : 'Ninguém está cadastrado nela.',
    ok: 'Remover',
  });
  if (!ok) return;
  cfg.localidades = cfg.localidades.filter((l) => l !== nome);
  desenharLocalidades();
});
$('#form-localidade').addEventListener('submit', (e) => {
  e.preventDefault();
  const nova = $('#nova-localidade').value.trim().replace(/\s+/g, ' ');
  if (nova.length < 3) return toast('Digite o nome da localidade.');
  if (cfg.localidades.some((l) => l.toLowerCase() === nova.toLowerCase())) return toast('Essa localidade já está na lista.');
  cfg.localidades.push(nova);
  $('#nova-localidade').value = '';
  desenharLocalidades();
});

// ---------- Meta ----------
$('#meta').value = cfg.meta;

// ---------- Salvar tudo ----------
$('#salvar').addEventListener('click', async () => {
  const meta = Number($('#meta').value);
  if (!texto.value.trim()) return toast('A mensagem não pode ficar vazia.');
  if (!Number.isInteger(meta) || meta < 1) return toast('Digite uma meta válida.');
  await Config.salvar({
    mensagemPadrao: texto.value.trim(),
    avisoAtivo: $('#aviso-ativo').checked,
    horaAviso: $('#hora-aviso').value || '07:00',
    localidades: cfg.localidades,
    meta,
  });
  toast('Ajustes salvos.');
});

$('#restaurar').addEventListener('click', async () => {
  const ok = await confirmar({ titulo: 'Voltar aos dados de exemplo?', texto: 'Tudo o que foi cadastrado no protótipo será apagado e os dados fictícios voltam.', ok: 'Restaurar' });
  if (!ok) return;
  restaurarDemo();
  location.reload();
});
