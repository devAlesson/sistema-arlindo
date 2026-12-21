/**
 * flyer.js — monta a arte de parabéns num <canvas> e baixa como imagem.
 * Tamanho 1080 x 1350 (formato retrato do Instagram).
 */
import { $, param } from '../utils/dom.js';
import { exigirLogin } from '../services/auth.service.js';
import { montarLayout } from '../components/layout.js';
import * as Contatos from '../services/contatos.service.js';
import { primeiroNome } from '../utils/mensagem.js';
import { toast } from '../utils/toast.js';

const sessao = exigirLogin({ apenasAdmin: true });
montarLayout('flyer', sessao);

const W = 1080, H = 1350;
const FUNDOS = { claro: '#FFFFFF', sol: '#FFEF5C', ceu: '#D3F0FB' };
const canvas = $('#arte');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

let fundo = 'claro';
let foto = null;      // Image carregada
let pessoa = null;

const carregar = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
const [logo, pincelada] = await Promise.all([carregar('../assets/img/logo.png'), carregar('../assets/img/pincelada.png')]);
// O canvas só usa a fonte depois que ela carregou
await Promise.all(['900 120px "Red Hat Display"', '800 60px "Red Hat Display"'].map((f) => document.fonts.load(f).catch(() => {})));

// ---------- Lista de pessoas: hoje e próximos 30 dias ----------
const lista = await Contatos.aniversariantes(30);
const sel = $('#quem');
lista.forEach((c) => sel.append(new Option(`${c.nome}${c.faltam === 0 ? ' (hoje)' : ` (em ${c.faltam} dias)`}`, c.id)));
const pedido = param('id');
if (pedido && !lista.some((c) => c.id === pedido)) {
  const c = await Contatos.obter(pedido);
  if (c) { lista.unshift(c); sel.prepend(new Option(c.nome, c.id)); }
}
if (pedido) sel.value = pedido;

async function escolherPessoa() {
  pessoa = lista.find((c) => c.id === sel.value) ?? null;
  foto = pessoa?.foto ? await carregar(pessoa.foto) : null;
  desenhar();
}
sel.addEventListener('change', escolherPessoa);

document.querySelectorAll('[data-fundo]').forEach((b) => b.addEventListener('click', () => {
  fundo = b.dataset.fundo;
  document.querySelectorAll('[data-fundo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  desenhar();
}));

$('#foto').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const url = URL.createObjectURL(f);
  foto = await carregar(url);
  desenhar();
});

// ---------- Desenho ----------
function estrela(cx, cy, r) {
  ctx.beginPath(); ctx.arc(cx, cy, r * .92, 0, Math.PI * 2); ctx.fillStyle = '#FBE93B'; ctx.fill();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * .43;
    const a = (i * Math.PI) / 5;
    ctx[i ? 'lineTo' : 'moveTo'](cx + rr * Math.sin(a), cy - rr * Math.cos(a));
  }
  ctx.closePath(); ctx.fillStyle = '#23C7ED'; ctx.fill(); ctx.strokeStyle = '#1496B8'; ctx.lineWidth = 3; ctx.stroke();
}

function arco(x, y, w, h) { // retângulo com o topo em arco
  const r = w / 2, b = 28;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0);
  ctx.lineTo(x + w, y + h - b); ctx.quadraticCurveTo(x + w, y + h, x + w - b, y + h);
  ctx.lineTo(x + b, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - b);
  ctx.closePath();
}

function desenhar() {
  ctx.fillStyle = FUNDOS[fundo];
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(pincelada, -130, 520, W + 260, 690);

  ctx.fillStyle = '#0B0D10';
  ctx.font = '800 58px "Red Hat Display", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText('Feliz aniversário,', 76, 70);
  estrela(W - 130, 120, 70);

  // Foto em arco
  const fx = 230, fy = 190, fw = 620, fh = 670;
  ctx.save(); arco(fx, fy, fw, fh); ctx.clip();
  if (foto) {
    const escala = Math.max(fw / foto.width, fh / foto.height);
    const w = foto.width * escala, h = foto.height * escala;
    ctx.drawImage(foto, fx + (fw - w) / 2, fy + (fh - h) / 2, w, h);
  } else {
    ctx.fillStyle = '#C9D6D3'; ctx.fillRect(fx, fy, fw, fh);
    ctx.fillStyle = '#2C383D'; ctx.font = '700 40px "Red Hat Text", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Coloque a foto aqui', fx + fw / 2, fy + fh / 2 - 20);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  // Nome grande, diminui se não couber
  const nome = pessoa ? `${primeiroNome(pessoa.apelido || pessoa.nome)}!` : 'Nome!';
  let tam = 190;
  do { ctx.font = `900 ${tam}px "Red Hat Display", sans-serif`; tam -= 6; } while (ctx.measureText(nome).width > W - 120 && tam > 70);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#0B0D10';
  ctx.fillText(nome, W / 2, 1060);
  ctx.textAlign = 'left';

  const lw = 380, lh = lw * (logo.height / logo.width);
  ctx.drawImage(logo, (W - lw) / 2, H - lh - 40, lw, lh);
}

// ---------- Baixar e compartilhar ----------
const nomeArquivo = () => `parabens-${(pessoa?.nome ?? 'flyer').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')}.png`;
const gerarArquivo = () => new Promise((ok) => canvas.toBlob((b) => ok(new File([b], nomeArquivo(), { type: 'image/png' })), 'image/png'));

$('#baixar').addEventListener('click', async () => {
  const arq = await gerarArquivo();
  const url = URL.createObjectURL(arq);
  const a = Object.assign(document.createElement('a'), { href: url, download: arq.name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (pessoa) Contatos.marcarParabens(pessoa.id, { etapaFlyer: 4 });
  toast('Imagem baixada.');
});

$('#compartilhar').addEventListener('click', async () => {
  const arq = await gerarArquivo();
  if (navigator.canShare?.({ files: [arq] })) {
    try { await navigator.share({ files: [arq], title: 'Feliz aniversário' }); } catch { /* cancelou */ }
  } else {
    toast('Este aparelho não compartilha direto. Use "Baixar imagem".');
  }
});

await escolherPessoa();
