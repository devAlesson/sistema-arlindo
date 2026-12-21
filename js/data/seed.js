/**
 * seed.js — DADOS FICTÍCIOS para o protótipo.
 * Nomes, telefones e localidades são inventados.
 * As datas são calculadas a partir de HOJE, então sempre
 * tem aniversariante no dia em que você abrir o sistema.
 */
import { paraISO } from '../utils/datas.js';

const NOMES = ['Rosângela', 'Edinaldo', 'Tainá', 'Benedito', 'Ivanete', 'Josué', 'Natalina', 'Francisco',
  'Lucineide', 'Osvaldo', 'Raimunda', 'Sebastião', 'Maria José', 'Antônio', 'Dulcineia', 'Manoel', 'Eliane',
  'Raimundo', 'Socorro', 'Joaquim', 'Cleide', 'Pedro', 'Marinalva', 'Luiz', 'Graça', 'Domingos', 'Zuleide',
  'Valdir', 'Conceição', 'Rubens', 'Nazaré', 'Ademir', 'Rita', 'Gilberto', 'Fátima', 'Waldemar', 'Leidiane',
  'Carlos', 'Iracema', 'Jonas', 'Telma', 'Sérgio', 'Aparecida', 'Márcio', 'Rosilene', 'Paulo', 'Edilene', 'Otávio'];
const SOBRENOMES = ['Moraes', 'Ferreira', 'Cardoso', 'Lobo', 'Barros', 'Nunes', 'Costa', 'Amaral', 'Prado',
  'Teles', 'Pantoja', 'Siqueira', 'Gomes', 'Quaresma', 'Monteiro', 'Rodrigues', 'Pinheiro', 'Sarmento',
  'Farias', 'Palheta', 'Tavares', 'Brito', 'Leão', 'Corrêa'];
const APELIDOS = { Rosângela: 'Rosa', Edinaldo: 'Naldo', Benedito: 'Bené', Ivanete: 'Iva', Natalina: 'Nata',
  Francisco: 'Chico', Lucineide: 'Lu', Osvaldo: 'Vadico', Sebastião: 'Tião', 'Maria José': 'Zezé',
  Antônio: 'Toninho', Manoel: 'Neco', Socorro: 'Corrinha', Joaquim: 'Quinzinho', Raimundo: 'Mundico' };

export const LOCALIDADES = ['Rio das Garças', 'Vila do Açaí', 'Furo Grande', 'Ilha Serena', 'Igarapé do Sol'];
const SECOES = ['0008', '0012', '0015', '0021', '0030', '0034', '0041'];

/** Gerador de números "aleatórios" sempre iguais (mesma semente = mesmos dados). */
function sorteador(semente) {
  let s = semente;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export const USUARIOS_INICIAIS = [
  { id: 'u1', nome: 'Profº Arlindo', usuario: 'professor', papel: 'admin', ativo: true, ultimoAcesso: null },
  { id: 'u2', nome: 'Marlene Souza', usuario: 'marlene', papel: 'equipe', ativo: true, ultimoAcesso: null },
  { id: 'u3', nome: 'João Batista', usuario: 'joao', papel: 'equipe', ativo: true, ultimoAcesso: null },
  { id: 'u4', nome: 'Raimunda Lobato', usuario: 'raimunda', papel: 'equipe', ativo: true, ultimoAcesso: null },
  { id: 'u5', nome: 'Caio Pantoja', usuario: 'caio', papel: 'equipe', ativo: false, ultimoAcesso: null },
];

export function gerarContatos(ref) {
  const r = sorteador(19);
  const sorteia = (lista) => lista[Math.floor(r() * lista.length)];
  // quantos cada pessoa da equipe cadastrou
  const quem = [...Array(71).fill('u2'), ...Array(64).fill('u1'), ...Array(58).fill('u3'),
    ...Array(37).fill('u4'), ...Array(18).fill('u5')].sort(() => r() - 0.5);
  // cadastros por mês, do mais antigo (há 5 meses) até o mês atual
  const porMes = [12, 23, 38, 51, 67, 57];
  const datasCadastro = [];
  porMes.forEach((qtd, i) => {
    const mes = new Date(ref.getFullYear(), ref.getMonth() - (5 - i), 1);
    const ultimoDia = i === 5 ? ref.getDate() : new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    for (let k = 0; k < qtd; k++) {
      const d = new Date(mes.getFullYear(), mes.getMonth(), 1 + Math.floor(r() * ultimoDia), 8 + Math.floor(r() * 11), Math.floor(r() * 60));
      datasCadastro.push(d);
    }
  });
  datasCadastro.sort((a, b) => a - b);

  const usados = new Set();
  const contatos = [];
  for (let i = 0; i < 248; i++) {
    let nome;
    do {
      nome = i < NOMES.length ? `${NOMES[i]} ${SOBRENOMES[i % SOBRENOMES.length]}` : `${sorteia(NOMES)} ${sorteia(SOBRENOMES)}`;
    } while (usados.has(nome));
    usados.add(nome);

    const idade = 19 + Math.floor(r() * 55);
    let nasc;
    if (i < 3) nasc = new Date(ref.getFullYear() - [52, 38, 27][i], ref.getMonth(), ref.getDate());
    else if (i < 9) nasc = new Date(ref.getFullYear() - idade, ref.getMonth(), ref.getDate() + [1, 3, 4, 6, 9, 12][i - 3]);
    else nasc = new Date(ref.getFullYear() - idade, 0, 1 + Math.floor(r() * 365));

    const naCidade = r() < 0.61;
    const primeiro = nome.split(' ')[0] === 'Maria' ? 'Maria José' : nome.split(' ')[0];
    const criado = datasCadastro[(i * 97) % 248];
    contatos.push({
      id: `c${String(i + 1).padStart(3, '0')}`,
      nome,
      apelido: APELIDOS[primeiro] && r() < 0.8 ? APELIDOS[primeiro] : '',
      whatsapp: `9190000${String(i + 1).padStart(4, '0')}`,
      nascimento: paraISO(nasc),
      moradia: naCidade ? 'cidade' : 'interior',
      localidade: naCidade ? '' : sorteia(LOCALIDADES),
      zona: r() < 0.85 ? '01' : '02',
      secao: r() < 0.1 ? '' : sorteia(SECOES),
      foto: null,
      autorizou: true,
      autorizadoEm: criado.toISOString(),
      cadastradoPor: quem[i],
      criadoEm: criado.toISOString(),
      parabens: null,
    });
  }
  // Situação de exemplo: o Edinaldo já recebeu a mensagem hoje
  contatos[1].parabens = { ano: ref.getFullYear(), enviada: true, etapaFlyer: 3 };
  return contatos;
}

export const MODELOS = [
  {
    id: 'flyer',
    nome: 'Com flyer',
    texto: 'Bom dia, [nome]! Hoje é o seu dia e eu não podia deixar passar. Muita saúde, paz e alegria para você e toda a sua família.\n\nPosso fazer um flyer de parabéns com a sua foto para postar na minha página? Se topar, é só me mandar a foto por aqui.\n\nUm abraço, Profº Arlindo',
  },
  {
    id: 'curta',
    nome: 'Curta',
    texto: 'Feliz aniversário, [nome]! Que seus [idade] anos venham com muita saúde e alegria. Um abraço, Profº Arlindo',
  },
  {
    id: 'carinhosa',
    nome: 'Carinhosa',
    texto: '[nome], hoje o dia é seu! Desejo que Deus abençoe você e toda a sua família, com paz, saúde e muitas conquistas.\n\nConte sempre comigo.\nProfº Arlindo',
  },
];

export const CONFIG_INICIAL = {
  meta: 400,
  avisoAtivo: true,
  horaAviso: '07:00',
  mensagemPadrao: MODELOS[0].texto,
  localidades: [...LOCALIDADES],
};
