// Cliente da API da área do aluno (chd-plataforma-api). Sessão em cookie HttpOnly: o front nunca vê o token.
// Base por VITE_API_BASE (padrão /api, mesmo domínio, atrás do Caddy). Nenhum segredo neste código.

import type { Utm } from './utm';

const BASE = (import.meta.env.VITE_API_BASE ?? '/api').replace(/\/$/, '');

export class ApiErro extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// status 0 = API fora do ar ou ausente (ex.: GitHub Pages, que devolve HTML no lugar de JSON).
async function req<T>(caminho: string, init?: RequestInit): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`${BASE}${caminho}`, {
      credentials: 'include',
      ...init,
      headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
    });
  } catch {
    throw new ApiErro(0, 'Área do aluno indisponível no momento.');
  }
  if (r.status === 204) return undefined as T;
  const json = (r.headers.get('content-type') ?? '').includes('application/json');
  if (!json) throw new ApiErro(0, 'Área do aluno indisponível no momento.');
  const dados = await r.json();
  if (!r.ok) throw new ApiErro(r.status, typeof dados?.detail === 'string' ? dados.detail : 'Falha na requisição.');
  return dados as T;
}

export type Eu = { id: number; email: string; nome: string };
export type CursoResumo = {
  id: number;
  slug: string;
  titulo: string;
  descricao: string;
  total_aulas: number;
  concluidas: number;
  proxima_aula_id: number | null;
  // Matrícula paga antes do início da turma: liberado = false e acesso_em = dd/mm/aaaa (API a partir da issue #34).
  liberado?: boolean;
  acesso_em?: string | null;
  // Progresso em etapas: aulas, quiz de cada módulo e projeto final (API a partir da issue #42).
  total_itens?: number;
  itens_concluidos?: number;
};
export type AulaItem = {
  id: number;
  codigo: string;
  titulo: string;
  titulo_provisorio: boolean;
  concluida: boolean;
  projeto_final?: boolean;
};
export type QuizResumo = { questoes: number; minimo: number; concluido: boolean; melhor: number | null; tentativas: number };
export type ProjetoFinalResumo = { aula_id: number; concluido: boolean; declarado_em: string | null };
export type ModuloItem = {
  id: number;
  codigo: string;
  titulo: string;
  resumo: string;
  pilar?: 'mercado' | 'disciplina' | 'matematica' | null;
  total_aulas: number;
  concluidas: number;
  total_itens?: number;
  itens_concluidos?: number;
  quiz?: QuizResumo | null;
  projeto_final?: ProjetoFinalResumo | null;
  aulas: AulaItem[];
};
export type MaterialArquivo = { id: number; formato: 'pdf' | 'docx' | 'xlsx'; bytes: number };
export type Material = {
  chave: string;
  grupo: 'apostila' | 'planilhas' | 'modelos';
  titulo: string;
  descricao: string;
  versao: string;
  data: string;
  arquivos: MaterialArquivo[];
};
export type CursoDetalhe = CursoResumo & { modulos: ModuloItem[]; materiais?: Material[] };

export type Correcao = { questao_id: number; escolhida: string | null; correta: boolean; gabarito: string; comentario: string };
export type Quiz = {
  modulo_id: number;
  codigo: string;
  titulo: string;
  total: number;
  minimo: number;
  concluido: boolean;
  melhor: number | null;
  tentativas: number;
  questoes: { id: number; numero: number; enunciado: string; alternativas: { letra: string; texto: string }[] }[];
  ultima: { acertos: number; total: number; concluido: boolean; feita_em: string | null; correcao: Correcao[] } | null;
};
export type ResultadoQuiz = {
  modulo_id: number;
  acertos: number;
  total: number;
  minimo: number;
  aprovado: boolean;
  quiz: QuizResumo;
  correcao: Correcao[];
  itens_concluidos: number;
  total_itens: number;
};
export type ResultadoProjetoFinal = {
  aula_id: number;
  concluido: boolean;
  declarado_em: string | null;
  itens_concluidos: number;
  total_itens: number;
};
export type Player = { aula_id: number; tipo: 'video' | 'iframe'; url: string; expira_em: number | null };

export type Notificacoes = { aviso_aulas_novas: boolean; aviso_novidades: boolean; aviso_ofertas: boolean };
export type Fiscal = {
  tipo: 'PF' | 'PJ';
  documento: string;
  nome: string;
  email_nf: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
};
export type Configuracoes = {
  perfil: { nome: string; email: string };
  notificacoes: Notificacoes;
  fiscal: Fiscal | null;
  troca_email_pendente: string | null;
};

const enviar = <T>(metodo: 'POST' | 'PUT', caminho: string, corpo: unknown) =>
  req<T>(caminho, { method: metodo, body: JSON.stringify(corpo) });

export type ProdutoAVenda = { codigo: string; nome: string; preco_centavos: number; curso_slug: string };
export type NovoPedido = {
  produto: string;
  nome: string;
  email: string;
  cpf_cnpj: string;
  forma: 'PIX' | 'CREDIT_CARD';
  aceite: boolean;
  cupom?: string;
  utm?: Utm;
};

// Inscrição em evento gratuito (aula aberta, issue #42; POST /api/inscricoes da chd-plataforma-api, issue #46). A API
// grava a prova de cada consentimento (texto, versão do aviso, data e hora, hash do IP) e leva o contato à Brevo; o
// navegador não vê chave nenhuma.
export type NovaInscricao = {
  evento: string;
  nome: string;
  email: string;
  consentimento: boolean;
  consentimento_texto: string;
  aviso_versao: string;
  novidades: boolean;
  novidades_texto?: string;
  utm?: Utm;
};

// Download do material: navegação direta (o cookie de sessão vai junto; a API confere a matrícula).
export const urlMaterial = (id: number) => `${BASE}/materiais/${id}/arquivo`;

// Entrar com Google: navegação de página inteira (a API redireciona ao Google e volta ao portal com o cookie).
export const URL_GOOGLE = `${BASE}/auth/google`;

export const api = {
  estadoAuth: () => req<{ google: boolean }>('/auth/estado'),
  produtosAVenda: (cupom?: string) =>
    req<ProdutoAVenda[]>(`/checkout/produtos${cupom ? `?cupom=${encodeURIComponent(cupom)}` : ''}`),
  abrirPedido: (p: NovoPedido) => enviar<{ pedido: string; url: string }>('POST', '/checkout', p),
  inscrever: (i: NovaInscricao) => enviar<{ mensagem: string }>('POST', '/inscricoes', i),
  entrar: (email: string, senha: string) => enviar<Eu>('POST', '/auth/entrar', { email, senha }),
  pedirCodigo: (email: string) => enviar<{ mensagem: string }>('POST', '/auth/codigo', { email }),
  confirmarCodigo: (email: string, codigo: string, senha: string) =>
    enviar<Eu>('POST', '/auth/codigo/confirmar', { email, codigo, senha }),
  sair: () => req<void>('/auth/sair', { method: 'POST' }),
  eu: () => req<Eu>('/eu'),
  cursos: () => req<CursoResumo[]>('/cursos'),
  curso: (id: number | string) => req<CursoDetalhe>(`/cursos/${id}`),
  player: (aulaId: number | string) => req<Player>(`/aulas/${aulaId}/player`),
  configuracoes: () => req<Configuracoes>('/eu/configuracoes'),
  salvarPerfil: (nome: string) => enviar<{ nome: string; email: string }>('PUT', '/eu/perfil', { nome }),
  salvarNotificacoes: (n: Notificacoes) => enviar<Notificacoes>('PUT', '/eu/notificacoes', n),
  salvarFiscal: (f: Fiscal) => enviar<Fiscal>('PUT', '/eu/fiscal', { ...f, email_nf: f.email_nf || null }),
  trocarEmail: (novo_email: string) => enviar<{ mensagem: string }>('POST', '/eu/email', { novo_email }),
  quiz: (moduloId: number | string) => req<Quiz>(`/modulos/${moduloId}/quiz`),
  responderQuiz: (moduloId: number | string, respostas: Record<number, string>) =>
    enviar<ResultadoQuiz>('POST', `/modulos/${moduloId}/quiz`, { respostas }),
  projetoFinal: (aulaId: number | string) =>
    enviar<ResultadoProjetoFinal>('POST', `/aulas/${aulaId}/projeto-final`, { conferi: true }),
  concluir: (aulaId: number | string) =>
    req<{ aula_id: number; concluida: boolean; concluidas: number; total_aulas: number }>(
      `/aulas/${aulaId}/concluir`,
      { method: 'POST' },
    ),
};
