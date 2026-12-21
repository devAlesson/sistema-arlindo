/** toast.js — mensagem rápida que some sozinha ("Cadastro salvo"). */
let timer;
export function toast(texto) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = texto;
  document.body.append(el);
  clearTimeout(timer);
  timer = setTimeout(() => el.remove(), 3200);
}

/** Pergunta de confirmação acessível usando <dialog>. Retorna true/false. */
export function confirmar({ titulo, texto, ok = 'Confirmar', cancelar = 'Cancelar' }) {
  return new Promise((resolve) => {
    const dlg = document.createElement('dialog');
    dlg.className = 'dialog';
    const h = document.createElement('h2');
    h.className = 'h2';
    h.textContent = titulo;
    const p = document.createElement('p');
    p.style.margin = '10px 0 22px';
    p.textContent = texto;
    const row = document.createElement('div');
    row.className = 'row';
    const bOk = Object.assign(document.createElement('button'), { className: 'btn', type: 'button', textContent: ok });
    const bNo = Object.assign(document.createElement('button'), { className: 'btn btn--line', type: 'button', textContent: cancelar });
    row.append(bOk, bNo);
    dlg.append(h, p, row);
    document.body.append(dlg);
    const fechar = (v) => { dlg.close(); dlg.remove(); resolve(v); };
    bOk.onclick = () => fechar(true);
    bNo.onclick = () => fechar(false);
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); fechar(false); });
    dlg.showModal();
    bNo.focus();
  });
}
