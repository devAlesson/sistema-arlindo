/**
 * flyer.js — coloca a foto do aniversariante na moldura do professor.
 *
 * Como funciona o desenho (de baixo para cima, como camadas):
 *   1. fundo (só no formato status, para a arte caber em 1080 x 1920)
 *   2. a foto da pessoa, posicionada onde ele arrastou
 *   3. a moldura, que tem o espaço da foto VAZADO (transparente)
 *   4. o nome, escrito dentro da faixa clara
 *
 * A foto nunca sai do aparelho: é lida e desenhada aqui mesmo.
 */
import { $, $$, param } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import * as Contatos from '../services/contatos.service.js';
import { primeiroNome } from '../utils/mensagem.js';
import { toast } from '../utils/toast.js';

const sessao = exigirLogin({ apenasAdmin: true });
montarLayout('flyer', sessao);

/** Medidas da moldura (em pixels da arte original 1199 x 1312). */
const MOLDURA = {
  largura: 1199,
  altura: 1312,
  foto: { x: 627, y: 142, w: 518, h: 755 },
  nome: { x: 95, y: 423, w: 462, h: 96, cor: '#7A0C0C' },
};
const STATUS = { largura: 1080, altura: 1920 };

const canvas = $('#arte');
const ctx = canvas.getContext('2d');

let formato = 'status';     // 'status' | 'original'
let foto = null;            // Image da pessoa
let zoom = 1;               // 1 = foto cobre exatamente o espaço
let deslocX = 0, deslocY = 0; // arrasto, em pixels da moldura
let pessoa = null;

const carregar = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
const [moldura, fundoStatus] = await Promise.all([
  carregar('../assets/img/flyer/moldura.webp'),
  carregar('../assets/img/flyer/fundo-status.jpg'),
]);
await document.fonts.load('900 60px "Red Hat Display"').catch(() => {});

// ---------- Quem faz aniversário (hoje e próximos 30 dias) ----------
const lista = await Contatos.aniversariantes(30);
const pedido = param('id');
if (pedido && !lista.some((c) => c.id === pedido)) {
  const c = await Contatos.obter(pedido);
  if (c) lista.unshift({ ...c, faltam: null });
}
const sel = $('#quem');
lista.forEach((c) => sel.append(new Option(`${c.nome}${c.faltam === 0 ? ' (hoje)' : c.faltam ? ` (em ${c.faltam} dias)` : ''}`, c.id)));
if (pedido) sel.value = pedido;

function escolherPessoa() {
  pessoa = lista.find((c) => c.id === sel.value) ?? null;
  $('#nome-flyer').value = pessoa ? primeiroNome(pessoa.apelido || pessoa.nome) : '';
  // foto de outra pessoa não deve ficar: limpa ao trocar
  foto = null;
  $('#foto').value = '';
  atualizarControles();
  desenhar();
}
sel.addEventListener('change', escolherPessoa);
$('#nome-flyer').addEventListener('input', desenhar);

// ---------- Formato ----------
$$('[data-formato]').forEach((b) => b.addEventListener('click', () => {
  formato = b.dataset.formato;
  $$('[data-formato]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  desenhar();
}));

// ---------- Foto ----------
$('#foto').addEventListener('change', async (e) => {
  const arq = e.target.files[0];
  if (!arq) return;
  if (!arq.type.startsWith('image/')) return toast('Escolha uma imagem.');
  const url = URL.createObjectURL(arq);
  foto = await carregar(url);
  URL.revokeObjectURL(url);
  zoom = 1; deslocX = 0; deslocY = 0;
  atualizarControles();
  desenhar();
  if (pessoa) Contatos.marcarParabens(pessoa.id, { etapaFlyer: 3 });
});

$('#zoom').addEventListener('input', (e) => { zoom = Number(e.target.value) / 100; limitar(); desenhar(); });
$('#centralizar').addEventListener('click', () => { zoom = 1; deslocX = 0; deslocY = 0; atualizarControles(); desenhar(); });

function atualizarControles() {
  const tem = !!foto;
  $('#ajuste').hidden = !tem;
  $('#foto-texto').textContent = tem ? 'Trocar a foto' : 'Colocar a foto da pessoa';
  $('#zoom').value = Math.round(zoom * 100);
  $('#baixar').disabled = !tem;
  $('#compartilhar').disabled = !tem;
  // Foto pequena: a imagem vai ser esticada e pode ficar borrada
  const esticada = tem && escalaFoto() > 1.35;
  $('#aviso-foto').hidden = !esticada;
}

/** Escala da foto para cobrir o espaço, já com o zoom. */
function escalaFoto() {
  const { w, h } = MOLDURA.foto;
  return Math.max(w / foto.width, h / foto.height) * zoom;
}

/** Não deixa arrastar a ponto de aparecer buraco no espaço da foto. */
function limitar() {
  if (!foto) return;
  const s = escalaFoto();
  const sobraX = Math.max(0, (foto.width * s - MOLDURA.foto.w) / 2);
  const sobraY = Math.max(0, (foto.height * s - MOLDURA.foto.h) / 2);
  deslocX = Math.min(sobraX, Math.max(-sobraX, deslocX));
  deslocY = Math.min(sobraY, Math.max(-sobraY, deslocY));
}

// ---------- Desenho ----------
function desenhar() {
  const status = formato === 'status';
  canvas.width = status ? STATUS.largura : MOLDURA.largura;
  canvas.height = status ? STATUS.altura : MOLDURA.altura;
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  if (status) {
    ctx.drawImage(fundoStatus, 0, 0, STATUS.largura, STATUS.altura);
    const k = STATUS.largura / MOLDURA.largura;
    ctx.setTransform(k, 0, 0, k, 0, (STATUS.altura - MOLDURA.altura * k) / 2);
  }

  const f = MOLDURA.foto;
  ctx.fillStyle = '#D5DAE1';
  ctx.fillRect(f.x, f.y, f.w, f.h);
  if (foto) {
    const s = escalaFoto();
    const w = foto.width * s, h = foto.height * s;
    ctx.save();
    ctx.beginPath(); ctx.rect(f.x - 4, f.y - 4, f.w + 8, f.h + 8); ctx.clip();
    ctx.drawImage(foto, f.x + (f.w - w) / 2 + deslocX, f.y + (f.h - h) / 2 + deslocY, w, h);
    ctx.restore();
  } else {
    ctx.fillStyle = '#5B6670';
    ctx.font = '700 40px "Red Hat Text", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Foto da pessoa', f.x + f.w / 2, f.y + f.h / 2);
  }

  ctx.drawImage(moldura, 0, 0, MOLDURA.largura, MOLDURA.altura);

  // Nome: começa grande e diminui até caber na faixa
  const n = MOLDURA.nome;
  const texto = $('#nome-flyer').value.trim();
  if (texto) {
    let tam = 66;
    do { ctx.font = `900 ${tam}px "Red Hat Display", sans-serif`; tam -= 2; } while (ctx.measureText(texto).width > n.w - 56 && tam > 26);
    ctx.fillStyle = n.cor;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(texto, n.x + n.w / 2, n.y + n.h / 2 + 3);
  }
}

// ---------- Arrastar e dar zoom com os dedos ----------
const toques = new Map();
let pinca = null;

/** Converte movimento na tela para pixels da moldura. */
function fatorTela() {
  const r = canvas.getBoundingClientRect();
  const k = formato === 'status' ? STATUS.largura / MOLDURA.largura : 1;
  return canvas.width / r.width / k;
}

canvas.addEventListener('pointerdown', (e) => {
  if (!foto) return;
  canvas.setPointerCapture(e.pointerId);
  toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (toques.size === 2) {
    const [a, b] = [...toques.values()];
    pinca = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom };
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (!foto || !toques.has(e.pointerId)) return;
  const antes = toques.get(e.pointerId);
  toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (toques.size === 2 && pinca) {
    const [a, b] = [...toques.values()];
    zoom = Math.min(4, Math.max(1, pinca.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / pinca.dist)));
  } else if (toques.size === 1) {
    const k = fatorTela();
    deslocX += (e.clientX - antes.x) * k;
    deslocY += (e.clientY - antes.y) * k;
  }
  limitar();
  desenhar();
});
const soltar = (e) => {
  toques.delete(e.pointerId);
  if (toques.size < 2) pinca = null;
  atualizarControles();
};
canvas.addEventListener('pointerup', soltar);
canvas.addEventListener('pointercancel', soltar);
canvas.addEventListener('wheel', (e) => { // zoom com a rodinha no computador
  if (!foto) return;
  e.preventDefault();
  zoom = Math.min(4, Math.max(1, zoom * (e.deltaY < 0 ? 1.06 : 0.94)));
  limitar(); desenhar(); atualizarControles();
}, { passive: false });

// ---------- Salvar e compartilhar ----------
const nomeArquivo = () => `parabens-${(pessoa?.nome ?? 'flyer').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')}.jpg`;
const gerarArquivo = () => new Promise((ok) => canvas.toBlob((b) => ok(new File([b], nomeArquivo(), { type: 'image/jpeg' })), 'image/jpeg', 0.92));

$('#compartilhar').addEventListener('click', async () => {
  const arq = await gerarArquivo();
  if (navigator.canShare?.({ files: [arq] })) {
    try {
      await navigator.share({ files: [arq] });
      if (pessoa) Contatos.marcarParabens(pessoa.id, { etapaFlyer: 4 });
    } catch { /* a pessoa cancelou */ }
  } else {
    toast('Este aparelho não compartilha direto. Use "Salvar imagem".');
  }
});

$('#baixar').addEventListener('click', async () => {
  const arq = await gerarArquivo();
  const url = URL.createObjectURL(arq);
  const a = Object.assign(document.createElement('a'), { href: url, download: arq.name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (pessoa) Contatos.marcarParabens(pessoa.id, { etapaFlyer: 4 });
  toast('Imagem salva.');
});

escolherPessoa();
