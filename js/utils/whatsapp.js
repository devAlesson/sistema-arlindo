/**
 * whatsapp.js — monta o link que abre a conversa com o texto pronto.
 * https://wa.me/<DDI+DDD+número>?text=<mensagem>
 * O WhatsApp NÃO envia sozinho: a pessoa sempre aperta "enviar".
 */
import { APP } from '../config.js';
import { soDigitos } from './telefone.js';

export function linkWhatsApp(numero, texto) {
  const d = soDigitos(numero);
  const base = d ? `https://wa.me/${APP.ddi}${d}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(texto)}`;
}
