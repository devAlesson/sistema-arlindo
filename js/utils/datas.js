/**
 * datas.js — tudo sobre datas e aniversários.
 * As datas de nascimento ficam no formato ISO "AAAA-MM-DD".
 */
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
  'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export { DIAS, MESES, MESES_CURTOS };

/** Hoje, à meia-noite (sem horas, para comparar só o dia). */
export function hoje() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** "1974-12-19" -> Date local (evita o bug de fuso do new Date("1974-12-19")). */
export function deISO(iso) {
  if (!iso) return null;
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function paraISO(data) {
  const p = (n) => String(n).padStart(2, '0');
  return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}`;
}

/** Quantos anos a pessoa faz (ou fez) no aniversário do ano de "ref". */
export function idadeNoAno(nascISO, ref = hoje()) {
  const n = deISO(nascISO);
  return ref.getFullYear() - n.getFullYear();
}

/** Próximo aniversário a partir de ref (pode ser hoje). */
export function proximoAniversario(nascISO, ref = hoje()) {
  const n = deISO(nascISO);
  let data = new Date(ref.getFullYear(), n.getMonth(), n.getDate());
  if (data < ref) data = new Date(ref.getFullYear() + 1, n.getMonth(), n.getDate());
  return data;
}

/** Dias até o próximo aniversário (0 = hoje). */
export function diasAte(nascISO, ref = hoje()) {
  const prox = proximoAniversario(nascISO, ref);
  return Math.round((prox - ref) / 86400000);
}

export function ehAniversarioHoje(nascISO, ref = hoje()) {
  return diasAte(nascISO, ref) === 0;
}

export const ddmm = (iso) => {
  const d = deISO(iso);
  return d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}` : '';
};
export const ddmmaaaa = (iso) => {
  const d = deISO(iso);
  return d ? `${ddmm(iso)}/${d.getFullYear()}` : '';
};

/** "Sábado, 19 de dezembro" */
export function dataPorExtenso(data = new Date()) {
  const dia = DIAS[data.getDay()];
  return `${dia[0].toUpperCase()}${dia.slice(1)}, ${data.getDate()} de ${MESES[data.getMonth()]}`;
}

/** "amanhã", "terça"... para a lista dos próximos dias */
export function quandoCurto(dias, data) {
  if (dias === 0) return 'hoje';
  if (dias === 1) return 'amanhã';
  return DIAS[data.getDay()];
}

export function saudacao(agora = new Date()) {
  const h = agora.getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

/** Texto relativo para "cadastrado há pouco": 14:20, ontem, 12/12 */
export function quandoCadastrou(isoDataHora) {
  const d = new Date(isoDataHora);
  const ref = hoje();
  const dia = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.round((ref - dia) / 86400000);
  if (diff === 0) return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (diff === 1) return 'ontem';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}
