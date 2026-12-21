/**
 * cadastro.js — novo cadastro e edição (cadastro.html?id=...).
 * Validação acontece aqui para ajudar quem digita, mas a versão real
 * valida DE NOVO no back-end (nunca confie só no navegador).
 */
import { $, $$, param, html, render } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import * as Contatos from '../services/contatos.service.js';
import * as Config from '../services/config.service.js';
import { nomesPorId } from '../services/equipe.service.js';
import { aplicarMascara, ehCelularValido, formatar } from '../utils/telefone.js';
import { paraISO, hoje, ddmmaaaa } from '../utils/datas.js';
import { toast } from '../utils/toast.js';

const sessao = exigirLogin();
montarLayout('cadastro', sessao);

const form = $('#form-cadastro');
const idEdicao = param('id');
let editando = null;
let moradia = 'cidade';
let foto = null;
const cfg = await Config.obter();

// ---------- Preparação dos campos ----------
aplicarMascara($('#whatsapp'));
$('#nascimento').max = paraISO(hoje());
$('#nascimento').min = '1900-01-01';
$('#quem-cadastra').textContent = sessao.nome;

function preencherLocalidades(selecionada = '') {
  const sel = $('#localidade');
  sel.innerHTML = '';
  sel.append(new Option('Escolha na lista', ''));
  cfg.localidades.forEach((l) => sel.append(new Option(l, l)));
  sel.append(new Option('+ Adicionar nova localidade', '__nova'));
  sel.value = selecionada;
}
preencherLocalidades();

function escolherMoradia(valor) {
  moradia = valor;
  $$('[data-moradia]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.moradia === valor)));
  $('#bloco-localidade').hidden = valor !== 'interior';
}
$$('[data-moradia]').forEach((b) => b.addEventListener('click', () => escolherMoradia(b.dataset.moradia)));

$('#localidade').addEventListener('change', (e) => {
  $('#bloco-nova').hidden = e.target.value !== '__nova';
  if (e.target.value === '__nova') $('#nova-localidade').focus();
});

// Só números em zona e seção
['#zona', '#secao'].forEach((s) => $(s).addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); }));

// Aviso de WhatsApp repetido enquanto digita
$('#whatsapp').addEventListener('input', () => {
  const dono = ehCelularValido($('#whatsapp').value) ? Contatos.donoDoWhatsApp($('#whatsapp').value, editando?.id) : null;
  const box = $('#aviso-repetido');
  box.hidden = !dono;
  if (dono) {
    render(box, dono.nome
      ? html`Esse número já é do cadastro de <a href="pessoa.html?id=${dono.id}" class="strong" style="color:inherit">${dono.nome}</a>.`
      : html`Esse número já está no cadastro.`);
  }
});

// ---------- Foto: reduz para 360px antes de guardar ----------
$('#foto').addEventListener('change', async (e) => {
  const arquivo = e.target.files[0];
  if (!arquivo) return;
  if (!arquivo.type.startsWith('image/')) return toast('Escolha uma imagem.');
  foto = await reduzirImagem(arquivo, 360);
  mostrarFoto();
});
$('#tirar-foto').addEventListener('click', () => { foto = null; $('#foto').value = ''; mostrarFoto(); });

function mostrarFoto() {
  $('#foto-previa').hidden = !foto;
  $('#tirar-foto').hidden = !foto;
  if (foto) $('#foto-previa').src = foto;
  $('#foto-texto').textContent = foto ? 'Trocar foto' : 'Tirar ou escolher foto';
}

function reduzirImagem(arquivo, lado) {
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, lado / Math.max(img.width, img.height));
      const cv = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * escala), height: Math.round(img.height * escala) });
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(img.src);
      ok(cv.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = erro;
    img.src = URL.createObjectURL(arquivo);
  });
}

// ---------- Modo edição ----------
if (idEdicao) {
  editando = await Contatos.obter(idEdicao);
  if (!editando) {
    render($('#conteudo'), html`<div class="stack"><h1 class="h2">Cadastro não encontrado</h1><a class="btn btn--line" href="contatos.html">Voltar</a></div>`);
  } else {
    document.title = 'Editar cadastro · Profº Arlindo';
    $('#titulo').textContent = 'Editar cadastro';
    $('#subtitulo').textContent = editando.nome;
    $('#nome').value = editando.nome;
    $('#apelido').value = editando.apelido;
    $('#whatsapp').value = formatar(editando.whatsapp);
    $('#nascimento').value = editando.nascimento;
    $('#zona').value = editando.zona;
    $('#secao').value = editando.secao;
    escolherMoradia(editando.moradia);
    preencherLocalidades(editando.localidade);
    foto = editando.foto;
    mostrarFoto();
    $('#bloco-autorizacao').hidden = true;
    $('#autorizou-info').hidden = false;
    $('#autorizou-info').textContent = `Autorizou o cadastro em ${ddmmaaaa(editando.autorizadoEm.slice(0, 10))}.`;
    $('#quem-cadastra').textContent = nomesPorId()[editando.cadastradoPor] ?? '—';
    $('#salvar').textContent = 'Salvar alterações';
  }
}

// ---------- Validação ----------
function marcarErro(id, msg) {
  const campo = $('#' + id);
  const box = $(`#erro-${id}`);
  campo?.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (box) { box.textContent = msg || ''; box.hidden = !msg; }
}

function validar() {
  const erros = [];
  const nome = $('#nome').value.trim();
  marcarErro('nome', nome.split(/\s+/).length < 2 ? 'Digite nome e sobrenome.' : '');
  if (nome.split(/\s+/).length < 2) erros.push('nome');

  const zap = $('#whatsapp').value;
  let msgZap = '';
  if (!ehCelularValido(zap)) msgZap = 'Confira o número: DDD + 9 dígitos, como (91) 98888-7777.';
  else if (Contatos.donoDoWhatsApp(zap, editando?.id)) msgZap = 'Esse WhatsApp já está cadastrado.';
  marcarErro('whatsapp', msgZap);
  if (msgZap) erros.push('whatsapp');

  const nasc = $('#nascimento').value;
  const msgNasc = !nasc ? 'Informe a data de nascimento.' : nasc > paraISO(hoje()) ? 'A data não pode ser no futuro.' : '';
  marcarErro('nascimento', msgNasc);
  if (msgNasc) erros.push('nascimento');

  if (moradia === 'interior') {
    const loc = $('#localidade').value;
    const nova = $('#nova-localidade').value.trim();
    const msgLoc = !loc ? 'Escolha a localidade.' : loc === '__nova' && nova.length < 3 ? 'Digite o nome da nova localidade.' : '';
    marcarErro('localidade', msgLoc);
    if (msgLoc) erros.push(loc === '__nova' ? 'nova-localidade' : 'localidade');
  }

  if (!editando && !$('#autorizou').checked) {
    marcarErro('autorizou', 'Pergunte se a pessoa autoriza e marque a caixinha.');
    erros.push('autorizou');
  } else marcarErro('autorizou', '');

  if (erros.length) $('#' + erros[0]).focus();
  return erros.length === 0;
}

// ---------- Salvar ----------
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validar()) return;
  const botao = $('#salvar');
  botao.disabled = true;
  try {
    let localidade = $('#localidade').value;
    if (moradia === 'interior' && localidade === '__nova') {
      localidade = $('#nova-localidade').value.trim().replace(/\s+/g, ' ');
      if (!cfg.localidades.includes(localidade)) {
        cfg.localidades.push(localidade);
        await Config.salvar({ localidades: cfg.localidades });
      }
    }
    const salvo = await Contatos.salvar({
      id: editando?.id,
      nome: $('#nome').value, apelido: $('#apelido').value, whatsapp: $('#whatsapp').value,
      nascimento: $('#nascimento').value, moradia, localidade,
      zona: $('#zona').value, secao: $('#secao').value, foto,
    });
    if (editando) {
      toast('Alterações salvas.');
      setTimeout(() => (location.href = `pessoa.html?id=${salvo.id}`), 600);
      return;
    }
    const total = (await Contatos.todos()).length;
    $('#formulario').hidden = true;
    $('#sucesso').hidden = false;
    $('#sucesso-titulo').textContent = `Cadastro salvo. ${sessao.papel === 'admin' ? 'Agora são' : 'Você já cadastrou'} ${total}.`;
    $('#ver-ficha').href = `pessoa.html?id=${salvo.id}`;
    $('#sucesso-titulo').focus();
  } catch (err) {
    toast(err.message);
  } finally {
    botao.disabled = false;
  }
});

$('#outra').addEventListener('click', () => {
  form.reset();
  foto = null;
  mostrarFoto();
  escolherMoradia('cidade');
  $('#aviso-repetido').hidden = true;
  $('#formulario').hidden = false;
  $('#sucesso').hidden = true;
  $('#nome').focus();
});
