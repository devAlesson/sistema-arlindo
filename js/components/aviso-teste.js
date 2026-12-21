/**
 * aviso-teste.js — botão "Testar aviso agora".
 * Mostra no aparelho um aviso para cada aniversariante de hoje.
 * Tocar em "Mandar parabéns" abre o WhatsApp da pessoa com a mensagem pronta.
 */
import * as Contatos from '../services/contatos.service.js';
import * as Config from '../services/config.service.js';
import { mostrarAvisos, suportaAvisos } from './notificacoes.js';
import { montarMensagem, primeiroNome } from '../utils/mensagem.js';
import { linkWhatsApp } from '../utils/whatsapp.js';
import { idadeNoAno } from '../utils/datas.js';

export function prepararTesteDeAviso(botao, saida) {
  if (!suportaAvisos()) {
    saida.textContent = 'Este navegador não mostra avisos. No iPhone, primeiro adicione o sistema à Tela de Início e abra pelo ícone.';
    saida.hidden = false;
  }
  botao.addEventListener('click', async () => {
    const [cfg, deHoje] = await Promise.all([Config.obter(), Contatos.aniversariantes(0)]);
    if (!deHoje.length) {
      saida.textContent = 'Ninguém faz aniversário hoje, então não há aviso para mostrar.';
      saida.hidden = false;
      return;
    }
    const resultado = await mostrarAvisos(deHoje.map((c) => ({
      titulo: `Aniversário de ${primeiroNome(c.nome)}`,
      texto: `Faz ${idadeNoAno(c.nascimento)} anos hoje. A mensagem já está pronta.`,
      url: linkWhatsApp(c.whatsapp, montarMensagem(cfg.mensagemPadrao, c)),
      tag: `aniv-${c.id}`,
    })));
    saida.hidden = false;
    saida.textContent = {
      ok: `Pronto: ${deHoje.length} ${deHoje.length === 1 ? 'aviso enviado' : 'avisos enviados'} para este aparelho.`,
      negado: 'O aviso foi bloqueado. Libere as notificações nas configurações do navegador.',
      'sem-suporte': 'Este navegador não mostra avisos. No iPhone, primeiro adicione o sistema à Tela de Início e abra pelo ícone.',
    }[resultado];
  });
}
