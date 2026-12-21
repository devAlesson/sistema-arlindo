/** login.js — tela de entrada (index.html). */
import { $ } from '../utils/dom.js';
import { entrar, sessaoAtual } from '../services/auth.service.js';
import { garantirDados } from '../services/api.js';

garantirDados();
if (sessaoAtual()) location.replace('pages/inicio.html');

const form = $('#form-login');
const erro = $('#erro-login');
const botao = form.querySelector('button[type="submit"]');

$('#mostrar-senha').addEventListener('change', (e) => {
  $('#senha').type = e.target.checked ? 'text' : 'password';
});

async function fazerLogin(usuario, senha) {
  erro.hidden = true;
  botao.disabled = true;
  botao.textContent = 'Entrando...';
  try {
    await entrar(usuario, senha);
    location.href = 'pages/inicio.html';
  } catch (e) {
    erro.textContent = e.message;
    erro.hidden = false;
    botao.disabled = false;
    botao.textContent = 'Entrar';
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  fazerLogin($('#usuario').value, $('#senha').value);
});

// Atalhos só do protótipo
document.querySelectorAll('[data-demo]').forEach((b) =>
  b.addEventListener('click', () => fazerLogin(b.dataset.demo, '1234')),
);
