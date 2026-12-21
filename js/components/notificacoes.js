/**
 * notificacoes.js — instala o "app" (service worker) e mostra avisos.
 *
 * Como funciona o aviso de aniversário:
 * - PROTÓTIPO: o botão "Testar aviso" mostra o aviso na hora, aqui no aparelho.
 * - VERSÃO REAL: o servidor (Node.js) roda todo dia no horário escolhido,
 *   procura os aniversariantes e manda um Web Push para o celular do professor,
 *   mesmo com o sistema fechado. O clique no aviso abre o WhatsApp (ver sw.js).
 */
import { raizDoSite } from '../services/auth.service.js';

export async function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    return await navigator.serviceWorker.register(raizDoSite() + 'sw.js', { scope: raizDoSite() });
  } catch (e) {
    console.warn('Service worker não registrado:', e);
    return null;
  }
}

export function suportaAvisos() {
  return 'Notification' in window && 'serviceWorker' in navigator;
}

/**
 * avisos: [{ titulo, texto, url }] — um por aniversariante.
 * Retorna 'ok' | 'negado' | 'sem-suporte'
 */
export async function mostrarAvisos(avisos) {
  if (!suportaAvisos()) return 'sem-suporte';
  const permissao = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (permissao !== 'granted') return 'negado';
  const reg = (await navigator.serviceWorker.getRegistration(raizDoSite())) || (await registrarServiceWorker());
  if (!reg) return 'sem-suporte';
  await navigator.serviceWorker.ready;
  for (const a of avisos) {
    await reg.showNotification(a.titulo, {
      body: a.texto,
      icon: raizDoSite() + 'assets/img/icons/icon-192.png',
      badge: raizDoSite() + 'assets/img/icons/icon-192.png',
      tag: a.tag,
      data: { url: a.url },
      actions: [
        { action: 'enviar', title: 'Mandar parabéns' },
        { action: 'depois', title: 'Depois' },
      ],
    });
  }
  return 'ok';
}
