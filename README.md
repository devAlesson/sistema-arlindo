# Sistema Profº Arlindo Calandrini

Sistema pessoal de contatos e aniversários do Profº Arlindo.

> **Protótipo:** todos os nomes, telefones e localidades são **fictícios**.
> Não há back-end: os dados ficam guardados no navegador de quem abre.
> **Não cadastre dados reais de pessoas nesta versão.**

## Como entrar

| Usuário | Senha | Vê |
|---|---|---|
| `professor` | `1234` | tudo |
| `marlene` ou `joao` | `1234` | só os cadastros que ela/ele fez |

Na tela de entrada também tem os botões "Entrar como professor" e "Entrar como equipe".

## Rodar no VS Code

1. Abra a pasta no VS Code.
2. Instale a extensão **Live Server** (o VS Code vai sugerir).
3. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

Precisa ser por um servidor (Live Server). Abrindo o arquivo direto com dois cliques
o navegador bloqueia os módulos JavaScript (`import`).

## Publicar no GitHub Pages

1. Crie um repositório e suba todos os arquivos (inclusive `.nojekyll`).
2. No GitHub: **Settings > Pages > Branch: main / (root) > Save**.
3. Em 1 ou 2 minutos o endereço aparece ali, algo como
   `https://seu-usuario.github.io/sistema-arlindo/`.

Tudo usa caminhos relativos, então funciona dentro da subpasta do repositório.
O endereço do Pages é público, mas a página tem `noindex` (não aparece no Google)
e os dados são de mentira.

## Estrutura .

```
sistema-arlindo/
├── index.html               Tela de entrada (login)
├── pages/                   Uma página HTML por tela
│   ├── inicio.html          Resumo (professor) ou "meus cadastros" (equipe)
│   ├── contatos.html        Lista com busca, filtros e exportar
│   ├── pessoa.html          Ficha de uma pessoa (?id=)
│   ├── cadastro.html        Novo cadastro e edição (?id=)
│   ├── aniversarios.html    Hoje, mensagem, flyer e calendário
│   ├── flyer.html           Gera a arte de parabéns (canvas)
│   ├── painel.html          Números e gráficos
│   ├── equipe.html          Logins da equipe
│   ├── ajustes.html         Mensagem, aviso, localidades e meta
│   └── aviso.html           Explica e testa o aviso no celular
├── css/
│   ├── base.css             Cores, fontes e reset (variáveis da marca)
│   ├── layout.css           Cabeçalho, menu do celular e grades
│   ├── components.css       Botões, campos, painéis, tabela, gráficos
│   └── pages.css            O que é só de uma tela
├── js/
│   ├── config.js            Constantes do sistema
│   ├── data/seed.js         Gera os dados fictícios
│   ├── services/            "API": a única camada que mexe nos dados
│   │   ├── api.js           Simula o servidor (latência, cópia dos dados)
│   │   ├── storage.js       localStorage (só no protótipo)
│   │   ├── auth.service.js  Login, sessão e permissões
│   │   ├── contatos.service.js
│   │   ├── equipe.service.js
│   │   └── config.service.js
│   ├── components/          Peças de tela reaproveitadas
│   │   ├── layout.js        Monta cabeçalho e menu conforme quem entrou
│   │   ├── icons.js         Ícones SVG
│   │   ├── avatar.js        Foto ou iniciais
│   │   ├── notificacoes.js  Instala o app e mostra avisos
│   │   └── aviso-teste.js   Botão "Testar aviso"
│   ├── utils/               Funções puras (não mexem na tela)
│   │   ├── dom.js           html`` seguro contra XSS
│   │   ├── datas.js         Idade, próximo aniversário, formatos
│   │   ├── telefone.js      Máscara e validação de celular
│   │   ├── mensagem.js      Troca [nome] e [idade]
│   │   ├── whatsapp.js      Link wa.me com texto pronto
│   │   ├── csv.js           Exportar para Excel
│   │   ├── toast.js         Avisos rápidos e confirmação
│   │   └── id.js
│   └── pages/               Um arquivo JS por tela
├── assets/img/              Logo, pincelada e ícones do app
├── manifest.webmanifest     Deixa instalar na tela inicial (PWA)
└── sw.js                    Service worker: offline e clique no aviso
```

### Como as partes conversam

```
pages/*.html  ->  js/pages/*.js  ->  services/*.service.js  ->  api.js  ->  storage (hoje)
                        |                                                  -> fetch() no Node (depois)
                        └-> components/ e utils/
```

- **As telas nunca mexem no `localStorage` direto.** Elas pedem para os *services*.
  Quando o back-end existir, trocamos só os services (por `fetch` para a API em Node.js)
  e as telas continuam iguais.
- Os services já são `async` e têm uma demora falsa, para a tela já estar
  preparada para esperar a internet.

## Segurança: o que já está e o que vem no back-end

Já no protótipo:
- **XSS:** todo HTML dinâmico passa pela função `html```, que neutraliza o que foi digitado.
  Teste: cadastre o nome `<b>Teste</b> Silva` e veja que aparece como texto.
- Validação de nome, celular, data, WhatsApp repetido e autorização.
- A equipe só vê e corrige quem ela cadastrou; só o professor exclui e exporta.
- Foto é reduzida antes de guardar; no flyer, a foto não sai do aparelho.

Fica para o back-end (Node.js + MySQL na Aiven + fotos no Supabase):
- Senhas com **bcrypt**, login com token (JWT) e troca obrigatória da senha provisória.
- O **servidor confere a permissão em cada pedido** (o navegador pode ser enganado).
- HTTPS, limite de tentativas de login e registro de quem alterou o quê.
- Backup do banco e bucket de fotos **privado**.
- Canal para a pessoa pedir a exclusão dos dados (LGPD).

## Aviso de aniversário

- **Hoje (protótipo):** em Ajustes ou em "Do aviso ao WhatsApp", o botão
  **Testar aviso** mostra no aparelho um aviso para cada aniversariante.
  Tocar em **Mandar parabéns** abre o WhatsApp da pessoa com a mensagem pronta.
- **Depois (back-end):** o servidor roda todo dia no horário escolhido e manda um
  **Web Push**, que chega mesmo com o sistema fechado. O `sw.js` já tem o código
  que recebe esse push.
- No **iPhone** o aviso só funciona com o sistema adicionado à Tela de Início (iOS 16.4+),
  e o aviso não mostra o botão: tocar no próprio aviso faz o mesmo caminho.
- O WhatsApp **nunca envia sozinho**: ele sempre aperta "enviar".
  Os números do protótipo são inventados, então o WhatsApp vai dizer que o número não existe.

## Trocar os dados fictícios

- Localidades: `js/data/seed.js` (`LOCALIDADES`) ou pela tela Ajustes.
- Modelos de mensagem: `js/data/seed.js` (`MODELOS`).
- Para apagar tudo e gerar de novo: Ajustes > **Voltar aos dados de exemplo**,
  ou aumente `versaoDados` em `js/config.js`.
