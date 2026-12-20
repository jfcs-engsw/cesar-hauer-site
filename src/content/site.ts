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
  // Lançamento da 2ª edição: evento de 30/11/2026 no Instituto de Engenharia do Paraná.
  lancamento: '30 de novembro de 2026',
  localLancamento: 'Instituto de Engenharia do Paraná',
  // Notícia do lançamento publicada pelo IEP em 02/12/2026, enviada pelo Cesar em 03/12/2026 (issue #32).
  noticiaLancamento: 'https://iep.org.br/engenheiro-cesar-hauer-doetzer-lanca-livro-educacao-financeira-a-triade-do-capital-no-iep/',
  // Fotos do evento (originais do Drive do CHD, 03/12/2026), sem rosto identificável de terceiros.
  fotosLancamento: [
    { arquivo: 'lancamento-iep-palco.webp', alt: 'Cesar Hauer Doetzer apresenta A Tríade do Capital no palco do Instituto de Engenharia do Paraná' },
    { arquivo: 'lancamento-iep-auditorio.webp', alt: 'Auditório do IEP cheio durante a palestra de lançamento, visto do fundo da sala' },
    { arquivo: 'lancamento-iep-livros.webp', alt: 'Exemplares da 2ª edição de Educação Financeira: A Tríade do Capital na mesa do evento' },
    { arquivo: 'lancamento-iep-autografos.webp', alt: 'Cesar Hauer Doetzer autografa exemplares do livro após a palestra' },
  ],
  // Link de compra na loja da editora, enviado pelo Cesar em 25/11/2026.
  linkEditora: 'https://loja.editoracrv.com.br/produtos/42421/',
  // Capa enviada pelo Cesar em 25/11/2026 (public/livro).
  capa: 'livro/capa-triade-do-capital.webp',
};

export const LISTA_ESPERA = {
  // Formulário hospedado da Brevo (lista "Tríade do Capital: lista de espera"), publicado em 22/11/2026.
  // Endereço público do formulário, sem chave (docs/deploy/lista-de-espera-brevo.md).
  // Confirmação em duas etapas pendente de verificar o telefone na conta da Brevo; até lá, sem e-mail de confirmação.
  // Ligar só depois de conferir com uma inscrição de teste que o e-mail de confirmação chega (issue #34).
  duplaConfirmacao: false,
  formUrl: 'https://2d04463e.sibforms.com/serve/MUIFAA0nFgBRVlkDCK0Ijbyd6dZjljAQ67br-CZSH3sMGXDjB5pIjZsJYa4RXV2TyCQ4pDbZHbXs_Pxm2Y0iAVpPCAPevJPf4_ORVzRYjPXWq-zTDMfIkjxlxndOSSOkgIzCAsCHhbHzIojjRTSPqxKN2Wm7jPnH65dLxgrWWoEmyX9IFvBV2Mzqro_2ch7Q2VOhV9Xcedt4lsrqQw==',
  // Altura do quadro embutido. Ajustar depois de ver o formulário publicado.
  formAltura: 620,
};

// Aula aberta gratuita do curso Formação de Investidores (A089 do plano DNN2-PT-01, decisão 74, 20/12/2026), em
// /#/aula-aberta. Data e hora só aqui: a data está em decisão (15/01 sexta ou 14/01 quinta); trocar `data` e, com a
// data decidida, ligar `dataConfirmada` (sai o [RASCUNHO] da data). O identificador do evento (lista ou atributo na
// Brevo, issue #42) deriva da data, para não haver dois nomes da mesma aula.
export const AULA_ABERTA = {
  data: '2027-01-15',
  hora: '20h',
  dataConfirmada: false,
  // Chave do menu: desligada até a aprovação da página; até lá, só o link direto (/#/aula-aberta).
  noMenu: false,
  // Chave do envio: desligada até a publicação da API com o POST /api/inscricoes (FSEB-SW/chd-plataforma-api#46) e
  // INSCRICOES_EVENTOS com este evento. Desligada, o formulário aparece, mas o botão fica inativo com o aviso de que as
  // inscrições abrem em breve.
  inscricaoLigada: false,
};

export const aulaAbertaId = `aula-aberta-${AULA_ABERTA.data}`;
export const aulaAbertaQuando = `${AULA_ABERTA.data.slice(8, 10)}/${AULA_ABERTA.data.slice(5, 7)}, ${AULA_ABERTA.hora}`;

export const CONTATO = {
  // E-mail público de contato: apelido contato@ da caixa do CHD na Hostinger (28/11/2026), monitorada.
  // A confirmar com o Cesar (issue #34). Vazio: a página não mostra endereço.
  email: 'contato@cesarhauer.com.br',
  linkedin: '',
  // Confirmado pelo Cesar na visita de 30/11/2026.
  instagram: 'https://www.instagram.com/cesar.hauer_investimentos/',
};

export type VideoCanal = { id: string; titulo: string; duracao: string };

export const YOUTUBE = {
  // Canal do CHD @cesarhauerdoetzer (pedido de 25/11/2026: vídeos no lugar dos artigos; acesso de Gerente da FESB
  // desde 28/11/2026). Sem canalUrl ou sem vídeos, o menu não mostra "Vídeos" e a página avisa "em breve".
  canalUrl: 'https://www.youtube.com/@cesarhauerdoetzer',
  canalId: 'UCQjqZ2QYAXbaP0IIcW33g5Q',
  // Amostra do canal aprovada pelo Julio e pelo CHD em 30/11/2026, nesta ordem; o resto fica no botão do canal.
  // O primeiro vídeo é também o player da Início.
  videos: [
    { id: '04zrTS4v5eY', titulo: 'Como começar a investir?', duracao: '9:48' },
    { id: 'GPamV6GjYEQ', titulo: 'Como funciona a Renda Fixa', duracao: '7:14' },
    { id: 'HiS7G4yicl4', titulo: 'Como funciona a Renda Variável', duracao: '3:43' },
    { id: '7CiRLtvOA1s', titulo: 'Qual é a sua desculpa?', duracao: '5:43' },
    { id: 'iqs-gyxbyDc', titulo: 'O Investidor Inteligente, de Benjamin Graham', duracao: '16:17' },
  ] as VideoCanal[],
};
