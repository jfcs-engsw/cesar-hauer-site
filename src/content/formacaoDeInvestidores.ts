// Formação de Investidores (decisão 73, 05/12/2026): um curso, um nome, na tela e no código (formacao-de-investidores),
// com duas modalidades.
// - Online: trilha montada do acervo gravado do Cesar (doc 23 do dnn2, v0.2 de 05/12/2026), 12 módulos e 92 aulas,
//   cada módulo com o selo do pilar da tríade do capital (mercado, disciplina e matemática, os pilares do método e do
//   livro) que predomina nele. Mesmo catálogo da API (chd-plataforma-api, app/catalogo.py). Preço e datas da decisão 65.
// - Turma presencial em Curitiba: o programa de 13 módulos da turma, com inscrição pela lista de espera.

export type Pilar = 'mercado' | 'disciplina' | 'matematica';
export type Aula = { codigo: string; titulo: string };
export type Modulo = { codigo: string; titulo: string; resumo: string; pilar: Pilar; aulas: Aula[] };

export const PILARES: Record<Pilar, { nome: string; texto: string }> = {
  disciplina: {
    nome: 'Disciplina',
    texto: 'Hábito e processo: orçamento, fuga das dívidas, reserva, regras de aporte e de revisão e controle do próprio comportamento.',
  },
  mercado: {
    nome: 'Mercado',
    texto: 'Como o sistema financeiro funciona, quem são os agentes e o que é cada produto, com seus riscos e impostos.',
  },
  matematica: {
    nome: 'Matemática',
    texto: 'Medir antes de decidir: tempo e juros compostos, inflação e juro real, medida de risco, correlação e diversificação.',
  },
};

export const FORMACAO_DE_INVESTIDORES = {
  slug: 'formacao-de-investidores',
  titulo: 'Formação de Investidores',
  subtitulo: 'Do orçamento à sua política de investimento.',
  formato: 'Online',
  duracao: 'cerca de 7h30',
  // Preços em reais (decisão 65): cheio; pré-venda só na janela; leitor do livro por cupom, fora da pré-venda.
  precoCheio: 797,
  precoPreVenda: 557,
  precoLeitor: 637,
  // Datas em horário de Brasília. preVendaFim é exclusivo: 28/01/2027 à 00h00 a pré-venda já acabou.
  preVendaInicio: '2027-01-18T00:00:00-03:00',
  preVendaFim: '2027-01-28T00:00:00-03:00',
  preVendaTexto: '18 a 27/01/2027',
  vendaAbreTexto: '18/01/2027',
  leitorDesdeTexto: '28/01/2027',
  acessoTexto: '01/02/2027',
  garantiaDias: 7,
  encontros: ['17/02/2027', '24/02/2027'],
  encontrosHora: '20h',
  // Códigos dos produtos na API (CHECKOUT_PRODUTOS).
  produtoPreVenda: 'formacao-de-investidores-pre-venda',
  produtoCheio: 'formacao-de-investidores-cheio',
};

export const PRESENCIAL = {
  titulo: 'Formação de Investidores: turma presencial em Curitiba',
  formato: 'Turma presencial em Curitiba',
  resumo: 'Do sistema financeiro à montagem de carteira, com o rigor de quem faz consultoria todos os dias.',
};

// Chave da compra: desligada. Ligada, a página leva à compra a partir de 18/01/2027 (o produto do momento vem da API,
// que também confere a janela); até lá, e com a chave desligada, o botão é o da lista de espera.
export const VENDA_FORMACAO_DE_INVESTIDORES = {
  compraLigada: false,
};

const mod = (codigo: string, titulo: string, resumo: string, pilar: Pilar, aulas: [string, string][]): Modulo => ({
  codigo,
  titulo,
  resumo,
  pilar,
  aulas: aulas.map(([c, t]) => ({ codigo: c, titulo: t })),
});

export const MODULOS: Modulo[] = [
  mod('M0', 'Comece aqui', 'O que é investir, o poder do tempo e o mapa da tríade: mercado, disciplina e matemática.', 'disciplina', [
    ['0.1', 'Boas-vindas e o mapa da tríade'],
    ['0.2', 'O que é investir'],
    ['0.3', 'O poder do tempo'],
    ['0.4', 'Virada de chave'],
    ['0.5', 'O grande inquisidor'],
    ['0.6', 'Qual é a sua desculpa?'],
  ]),
  mod('M1', 'Dinheiro sob controle', 'Fuga das dívidas, orçamento com planilha e curva ABC, e reserva de emergência.', 'disciplina', [
    ['1.1', 'Fuja das dívidas'],
    ['1.2', 'Vale a pena fazer um financiamento?'],
    ['1.3', 'Medir para controlar'],
    ['1.4', 'Montando uma planilha'],
    ['1.5', 'Volume de dados'],
    ['1.6', 'Fazendo a curva ABC'],
    ['1.7', 'Usando a curva ABC'],
    ['1.8', 'Reserva de emergência'],
  ]),
  mod('M2', 'Como o sistema financeiro funciona', 'Quem é quem no sistema financeiro, inflação, Selic, CDI e os profissionais do mercado.', 'mercado', [
    ['2.1', 'Agentes superavitários e deficitários'],
    ['2.2', 'Sistema Financeiro Nacional'],
    ['2.3', 'Mercado primário e secundário'],
    ['2.4', 'Inflação'],
    ['2.5', 'Taxa Selic: visão geral'],
    ['2.6', 'Selic Meta'],
    ['2.7', 'Selic Over'],
    ['2.8', 'CDI'],
    ['2.9', 'Os profissionais do mercado financeiro'],
  ]),
  mod('M3', 'Risco e perfil', 'O que é risco e como medi-lo, capacidade e tolerância, perfil e divisão em classes.', 'matematica', [
    ['3.1', 'O que é risco'],
    ['3.2', 'Como o risco pode ser medido'],
    ['3.3', 'Capacidade de risco'],
    ['3.4', 'Tolerância ao risco'],
    ['3.5', 'Capacidade x tolerância'],
    ['3.6', 'Perfil de investidor'],
    ['3.7', 'Divisão em classes'],
  ]),
  mod('M4', 'Primeiros passos na prática', 'Critérios para escolher banco e corretora, a primeira transferência e o primeiro passo.', 'mercado', [
    ['4.1', 'Qual é o melhor banco para investir?'],
    ['4.2', 'Escolhendo a corretora'],
    ['4.3', 'Por dentro da corretora'],
    ['4.4', 'A primeira transferência'],
    ['4.5', 'Como dar o primeiro passo'],
  ]),
  mod('M5', 'Renda fixa', 'Riscos, FGC, Tesouro Direto, marcação a mercado e títulos privados.', 'mercado', [
    ['5.1', 'O que é renda fixa'],
    ['5.2', 'Riscos da renda fixa'],
    ['5.3', 'FGC'],
    ['5.4', 'Títulos públicos'],
    ['5.5', 'Tesouro Direto ou títulos públicos?'],
    ['5.6', 'Conhecendo o Tesouro Direto'],
    ['5.7', 'Tesouro Selic'],
    ['5.8', 'Título prefixado'],
    ['5.9', 'Tesouro IPCA+'],
    ['5.10', 'Tesouro Renda+'],
    ['5.11', 'Marcação a mercado'],
    ['5.12', 'Títulos privados'],
    ['5.13', 'CDB'],
    ['5.14', 'LCI e LCA'],
    ['5.15', 'CRI e CRA'],
    ['5.16', 'Debêntures'],
    ['5.17', 'Adendo: o que mudou na renda fixa desde 2024'],
  ]),
  mod('M6', 'Renda variável', 'Ações, proventos, ganho de capital, medida de risco, análise de ações e o longo prazo.', 'mercado', [
    ['6.1', 'O que é renda variável'],
    ['6.2', 'Ações'],
    ['6.3', 'Proventos'],
    ['6.4', 'Ganho de capital'],
    ['6.5', 'Medindo o risco na renda variável'],
    ['6.6', 'Investimento x especulação'],
    ['6.7', 'Análise de ações'],
    ['6.8', 'Análise fundamentalista'],
    ['6.9', 'Análise de ações: conceitos'],
    ['6.10', 'Análise técnica'],
    ['6.11', 'Ações no longo prazo (Jeremy Siegel)'],
  ]),
  mod('M7', 'Fundos de investimento', 'Como funcionam os fundos, seus riscos e as principais classes, com atenção à alavancagem.', 'mercado', [
    ['7.1', 'O que são fundos de investimento'],
    ['7.2', 'Riscos dos fundos'],
    ['7.3', 'Fundos de renda fixa'],
    ['7.4', 'Fundos multimercado'],
    ['7.5', 'Fundos de ações'],
    ['7.6', 'Fundos imobiliários'],
    ['7.7', 'Fundos de fundos'],
    ['7.8', 'Atenção aos fundos alavancados'],
    ['7.9', 'Adendo: o novo marco dos fundos'],
  ]),
  mod('M8', 'Previdência', 'INSS, previdência privada, PGBL e VGBL e os critérios de escolha.', 'mercado', [
    ['8.1', 'INSS'],
    ['8.2', 'Previdência privada'],
    ['8.3', 'PGBL'],
    ['8.4', 'VGBL'],
    ['8.5', 'PGBL x VGBL'],
    ['8.6', 'Adendo: escolha do regime de tributação'],
  ]),
  mod('M9', 'Impostos', 'Tributação de renda fixa, renda variável e fundos, compensação de prejuízo e declaração anual.', 'mercado', [
    ['9.1', 'Tributação: visão geral'],
    ['9.2', 'Imposto na renda fixa'],
    ['9.3', 'Imposto na renda variável'],
    ['9.4', 'Imposto em fundos'],
    ['9.5', 'Compensação de prejuízo'],
    ['9.6', 'Declaração anual'],
    ['9.7', 'Adendo: tributação de investimentos em 2026'],
  ]),
  mod('M10', 'Diversificação e exterior', 'Correlação, risco sistemático e não sistemático e o investimento no exterior.', 'matematica', [
    ['10.1', 'Correlação e diversificação'],
    ['10.2', 'Risco sistemático e não sistemático'],
    ['10.3', 'Como os juros americanos afetam seus investimentos'],
    ['10.4', 'Como investir no exterior'],
  ]),
  mod('M11', 'Comportamento e plano', 'Os vieses que mais custam e a sua política de investimento, com os três pilares juntos.', 'disciplina', [
    ['11.1', 'Finanças comportamentais: os vieses que mais custam'],
    ['11.2', 'Sua política de investimento (projeto final)'],
    ['11.3', 'Próximos passos: livro, canal e Formação presencial'],
  ]),
];

export const TOTAL_AULAS = MODULOS.reduce((n, m) => n + m.aulas.length, 0);

// Programa da turma presencial (13 módulos, do acervo da Formação gravada); duração ainda não medida.
export type ModuloPresencial = { codigo: string; titulo: string; resumo: string; aulas: string[] };

const mp = (codigo: string, titulo: string, resumo: string, aulas: [string, string][]): ModuloPresencial => ({
  codigo,
  titulo,
  resumo,
  aulas: aulas.map(([, t]) => t),
});

export const PROGRAMA_PRESENCIAL: ModuloPresencial[] = [
  mp('M0', 'Introdução', 'Como o curso está organizado e como tirar o máximo dele.', [['m0000', 'Introdução']]),
  mp('M1', 'Sistema Financeiro Nacional', 'Quem é quem no SFN e como os juros chegam ao seu bolso.', [
    ['m101', 'O que é o SFN e quais são seus principais participantes'],
    ['m102', 'Mercado primário, mercado secundário, bancos, Selic, CDI e inflação'],
  ]),
  mp('M2', 'Matemática financeira', 'A base que separa o investidor do apostador, com HP12c e exercícios resolvidos.', [
    ['m201', 'Juros simples e compostos, taxas proporcionais e equivalentes'],
    ['m202', 'Relação entre capital, juro e tempo'],
    ['m203', 'Comparação juros simples x compostos'],
    ['m204', 'Desconto de inflação, soma de taxas, VPL, TIR e séries de pagamentos'],
    ['m205', 'Cotização de patrimônio'],
    ['m206', 'HP12c: apresentação'],
    ['m207', 'Exercícios 1'],
    ['m208', 'Exercícios 2'],
    ['m209', 'Exercícios 3'],
    ['m210', 'Exercícios 4'],
    ['m211', 'Exercícios 5'],
    ['m212', 'Exercícios 6'],
    ['m213', 'Exercícios 7'],
    ['m214', 'Exercícios 8'],
  ]),
  mp('M3', 'Estatística', 'Medidas que descrevem retorno e risco.', [
    ['m301', 'Medidas de tendência central, dispersão e relação'],
    ['m302', 'Curva normal: exercício'],
  ]),
  mp('M4', 'Contabilidade', 'Ler balanço e DRE para entender a empresa por trás da ação.', [
    ['m401', 'Balanço patrimonial'],
    ['m402', 'Esquema de financiamento, DRE e regimes contábeis'],
    ['m403', 'Peculiaridades de instituições financeiras e notas explicativas'],
    ['m404', 'Análises contábeis'],
  ]),
  mp('M5', 'Mercado financeiro', 'Renda fixa, renda variável, derivativos, fundos e tributação.', [
    ['m501', 'Introdução'],
    ['m502', 'FGC e títulos públicos'],
    ['m503', 'Títulos privados'],
    ['m504', 'Duration'],
    ['m505', 'Introdução à renda variável'],
    ['m506', 'Investimento x especulação'],
    ['m507', 'Introdução a derivativos: mercado a termo'],
    ['m508', 'Mercado futuro'],
    ['m509', 'Swap e opções'],
    ['m510', 'Fundos de investimento, parte 1'],
    ['m511', 'Fundos de investimento, parte 2'],
    ['m512', 'Fundos de investimento, parte 3'],
    ['m513', 'Ativos inertes e tributação'],
    ['m514', 'Retornos históricos'],
  ]),
  mp('M6', 'Previdência privada', 'Quando a previdência faz sentido e quando não faz.', [['m601', 'Previdência privada']]),
  mp('M7', 'Gestão de carteiras e risco', 'Beta, Markowitz, fronteira eficiente e as métricas de risco do mercado.', [
    ['m701', 'Introdução e coeficiente beta'],
    ['m702', 'Mercado eficiente, modelo de Markowitz e risco de portfólio'],
    ['m703', 'Fronteira eficiente em Excel'],
    ['m704', 'CML, CAPM, Sharpe, Treynor e VaR'],
  ]),
  mp('M8', 'Finanças comportamentais', 'Os vieses que custam dinheiro e como se proteger deles.', [
    ['m801', 'Introdução'],
    ['m802', 'Finanças comportamentais x tradicionais'],
    ['m803', 'Heurísticas'],
  ]),
  mp('M9', 'Seleção de ativos e valuation clássica', 'Como avaliar renda fixa, ações e FII, com dois estudos de caso.', [
    ['m901', 'Introdução'],
    ['m902', 'Renda fixa'],
    ['m903', 'Renda variável: exemplo 1'],
    ['m904', 'Renda variável: exemplo 2'],
    ['m905', 'Renda variável: primeiro estudo de caso'],
    ['m906', 'Renda variável: segundo estudo de caso'],
    ['m907', 'Renda variável: FII'],
    ['m908', 'Investimentos alternativos'],
  ]),
  mp('M10', 'Investimentos no exterior', 'Diversificação internacional na prática.', [['m1001', 'Investimentos no exterior']]),
  mp('M11', 'Montagem de carteiras', 'Tudo junto: três carteiras montadas do zero.', [
    ['m1101', 'Introdução'],
    ['m1102', 'Exemplo 1'],
    ['m1103', 'Exemplo 2'],
    ['m1104', 'Exemplo 3'],
  ]),
  mp('M99', 'Encerramento', 'Próximos passos.', [['m9999', 'Encerramento']]),
];

