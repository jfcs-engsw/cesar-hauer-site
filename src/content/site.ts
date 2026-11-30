// Dados do site que mudam sem mexer em componente. Nenhum segredo aqui: só endereços públicos.

export const SITE = {
  // Domínio definitivo, comprado pelo Cesar no Registro.br (docs/deploy/dominio-cesarhauer-com-br.md).
  url: 'https://cesarhauer.com.br',
  nome: 'Cesar Hauer Doetzer',
};

export const LIVRO = {
  titulo: 'Educação Financeira: A Tríade do Capital',
  editora: 'Editora CRV',
  primeiraEdicao: 2019,
  // Lançamento da edição revisada: evento de 30/11/2026.
  lancamento: '30 de novembro de 2026',
  // Link de compra na loja da editora, enviado pelo Cesar em 25/11/2026.
  linkEditora: 'https://loja.editoracrv.com.br/produtos/42421/',
  // Capa enviada pelo Cesar em 25/11/2026 (public/livro).
  capa: 'livro/capa-triade-do-capital.webp',
};

export const LISTA_ESPERA = {
  // Formulário hospedado da Brevo (lista "Tríade do Capital: lista de espera"), publicado em 22/11/2026.
  // Endereço público do formulário, sem chave (docs/deploy/lista-de-espera-brevo.md).
  // Confirmação em duas etapas pendente de verificar o telefone na conta da Brevo; até lá, sem e-mail de confirmação.
  formUrl: 'https://2d04463e.sibforms.com/serve/MUIFAA0nFgBRVlkDCK0Ijbyd6dZjljAQ67br-CZSH3sMGXDjB5pIjZsJYa4RXV2TyCQ4pDbZHbXs_Pxm2Y0iAVpPCAPevJPf4_ORVzRYjPXWq-zTDMfIkjxlxndOSSOkgIzCAsCHhbHzIojjRTSPqxKN2Wm7jPnH65dLxgrWWoEmyX9IFvBV2Mzqro_2ch7Q2VOhV9Xcedt4lsrqQw==',
  // Altura do quadro embutido. Ajustar depois de ver o formulário publicado.
  formAltura: 620,
};

export const CONTATO = {
  // E-mail público de contato, a confirmar com o Cesar. Vazio: a página não mostra endereço.
  email: '',
  linkedin: '',
  instagram: '',
};

export type VideoCanal = { id: string; titulo: string; duracao: string };
export type TemaCanal = { titulo: string; descricao: string; videos: VideoCanal[] };

// Seleção do canal mostrada no site, pelas playlists 1 a 6 do doc 33 do dnn2-consultoria-investimentos (pacote do
// canal, 29/11/2026): só vídeos longos, na ordem de estudo. Ficam fora os 5 marcados [revisar CVM] (recomendação de
// ativo, previsão ou promessa de ganho), o [tom] e o corte de 21 s; continuam no canal, sem mudança. Os [auditar]
// entram, como no canal; se a auditoria apontar problema, a linha sai daqui. Vídeo novo entra por PR, depois da
// triagem: a lista de uploads inteira não vai para o site.
const COMECE_POR_AQUI: TemaCanal = {
  titulo: 'Comece por aqui: primeiros passos para investir',
  descricao:
    'Como o sistema financeiro funciona, o que é renda fixa e renda variável e quem é quem no mercado. Assista na ordem.',
  videos: [
    { id: '04zrTS4v5eY', titulo: 'Como começar a investir?', duracao: '9:48' },
    { id: 'GPamV6GjYEQ', titulo: 'Como funciona a Renda Fixa', duracao: '7:14' },
    { id: 'HiS7G4yicl4', titulo: 'Como funciona a Renda Variável', duracao: '3:43' },
    { id: 'xivTb1-ieiE', titulo: 'Os profissionais do mercado financeiro', duracao: '16:54' }, // [auditar]
    { id: 'JiXbCEFc8-8', titulo: 'Introdução ao Mercado Financeiro - Palestra no IEP/PR', duracao: '55:31' },
  ],
};

export const YOUTUBE = {
  // Canal do CHD @cesarhauerdoetzer (pedido de 25/11/2026: vídeos no lugar dos artigos; acesso de Gerente da FESB
  // desde 28/11/2026). Sem canalUrl ou sem temas, o menu não mostra "Vídeos" e a página avisa "em breve".
  canalUrl: 'https://www.youtube.com/@cesarhauerdoetzer',
  canalId: 'UCQjqZ2QYAXbaP0IIcW33g5Q',
  // Primeiro tema: player da Início e destaque da página Vídeos.
  temas: [
    COMECE_POR_AQUI,
    {
      titulo: 'Renda fixa, juros e economia',
      descricao: 'Renda fixa, LCI e LCA, Selic e juros americanos. Os dados valem para a data de cada vídeo.',
      videos: [
        { id: 'GPamV6GjYEQ', titulo: 'Como funciona a Renda Fixa', duracao: '7:14' },
        { id: 'LqQatvwX9iw', titulo: 'LCI & LCA', duracao: '6:38' }, // [datado] Resolução CMN 5.118/2024
        { id: '5cOTZyAjUEE', titulo: 'Sobre a influência da Selic no preço dos ativos', duracao: '1:06' },
        { id: 'S-YUn-7dmHs', titulo: 'Como os juros americanos afetam seus investimentos', duracao: '4:33' },
      ],
    },
    {
      titulo: 'Ações e renda variável',
      descricao: 'O que é renda variável, como investir em ações e como diversificar a carteira com critério.',
      videos: [
        { id: 'HiS7G4yicl4', titulo: 'Como funciona a Renda Variável', duracao: '3:43' },
        { id: 'a3uO7a4jh-U', titulo: 'Como investir em ações', duracao: '6:39' },
        { id: 'TyPpkhZH4Ws', titulo: 'Ações ou fundos de investimentos', duracao: '1:13' },
        { id: 'aauwXfh_jHk', titulo: 'Diversificação: como otimizar a diversificação da carteira', duracao: '25:34' }, // [auditar]
      ],
    },
    {
      titulo: 'Análise de empresas com método',
      descricao:
        'Contabilidade para investidores e os conceitos de análise de ações. Os exemplos ilustram o método e não indicam compra ou venda.',
      videos: [
        { id: 'UxZQode9Qtc', titulo: 'Contabilidade para investidores - Parte 1', duracao: '9:11' },
        { id: 'qZre1t8W4kc', titulo: 'Contabilidade para investidores - Parte 2', duracao: '8:25' },
        { id: 'fD1_6rMM5io', titulo: 'Contabilidade para investidores - Parte 3', duracao: '8:32' },
        { id: 'Kk0mmQz5RP8', titulo: 'Análise de ações: conceitos principais', duracao: '13:53' }, // [auditar]
        { id: 'xuAuIkuo_Wg', titulo: 'Análise técnica funciona?', duracao: '22:27' }, // [auditar]
      ],
    },
    {
      titulo: 'Biblioteca do investidor',
      descricao: 'Benjamin Graham, Philip Fisher, Jeremy Siegel e Warren Buffett: os livros e as ideias que formaram o método.',
      videos: [
        { id: '4oXHmi_qttg', titulo: 'Benjamin Graham, professor de Warren Buffett', duracao: '1:51' },
        { id: 'iqs-gyxbyDc', titulo: 'O Investidor Inteligente, de Benjamin Graham', duracao: '16:17' },
        { id: 'IMJSGsd-ur8', titulo: 'Ações Comuns, Lucros Extraordinários, de Philip Fisher', duracao: '10:22' },
        { id: 'MU2vog1A6tE', titulo: 'Investindo em ações no longo prazo, de Jeremy Siegel', duracao: '9:30' },
        { id: 'jHc8wFx-rQU', titulo: 'Conselho profissional de Warren Buffett', duracao: '1:28' },
      ],
    },
    {
      titulo: 'Dinheiro no dia a dia',
      descricao: 'Financiamento, aposentadoria pelo INSS e a desculpa que adia o começo: finanças pessoais antes de investir.',
      videos: [
        { id: '7CiRLtvOA1s', titulo: 'Qual é a sua desculpa?', duracao: '5:43' },
        { id: 'UiWOyVmitKw', titulo: 'Vale a pena fazer um financiamento?', duracao: '6:19' },
        { id: '_zNzlo3xTRI', titulo: 'Posso me aposentar pelo INSS?', duracao: '3:26' },
      ],
    },
  ] as TemaCanal[],
};
