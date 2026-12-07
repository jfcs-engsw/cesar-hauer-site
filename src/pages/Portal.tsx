import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { SeloPilar } from '../components/Blocks';
import {
  api,
  ApiErro,
  URL_GOOGLE,
  urlMaterial,
  type AulaItem,
  type CursoDetalhe,
  type CursoResumo,
  type Eu,
  type Material,
  type ModuloItem,
  type Player,
  type Quiz,
  type ResultadoQuiz,
} from '../lib/api';

// Área do aluno real: login por e-mail e senha ou pelo Google, primeiro acesso e recuperação por código de
// 6 dígitos, cursos com matrícula ativa, aulas com player e progresso, materiais para download, quiz por módulo
// e projeto final (issue #40).
// O acesso é decidido pela API (cookie HttpOnly); o front só mostra o que ela libera.

const INDISPONIVEL = (
  <article className="card">
    <h2 className="card__title">Área do aluno em implantação</h2>
    <p className="card__text">O acesso com login ainda não está disponível neste endereço.</p>
    <Link to="/lista-de-espera" className="btn btn--ghost btn--block">
      Entrar na lista de espera do curso
    </Link>
  </article>
);

export function Progress({ done, total, rotulo = 'aulas' }: { done: number; total: number; rotulo?: string }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="progress" aria-label={`${pct}% concluído`}>
      <div className="progress__bar">
        <span style={{ width: `${pct}%` }} />
      </div>
      <span className="progress__txt">
        {done} de {total} {rotulo} · {pct}%
      </span>
    </div>
  );
}

// Progresso em etapas (aulas, quiz de cada módulo e projeto final) quando a API informa; senão, só as aulas.
type ComProgresso = { concluidas: number; total_aulas: number; itens_concluidos?: number; total_itens?: number };
function etapas(x: ComProgresso) {
  return x.total_itens !== undefined
    ? { done: x.itens_concluidos ?? 0, total: x.total_itens, rotulo: 'etapas' }
    : { done: x.concluidas, total: x.total_aulas, rotulo: 'aulas' };
}

const GRUPOS: { grupo: Material['grupo']; titulo: string }[] = [
  { grupo: 'apostila', titulo: 'Apostila' },
  { grupo: 'planilhas', titulo: 'Planilhas' },
  { grupo: 'modelos', titulo: 'Modelos e checklists' },
];

function tamanho(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function Materiais({ materiais }: { materiais: Material[] }) {
  if (!materiais.length) return null;
  return (
    <section className="materiais" aria-labelledby="materiais-titulo">
      <h2 id="materiais-titulo" className="materiais__titulo">
        Materiais do curso
      </h2>
      {GRUPOS.map(({ grupo, titulo }) => {
        const itens = materiais.filter((m) => m.grupo === grupo);
        if (!itens.length) return null;
        return (
          <div key={grupo} className="materiais__grupo">
            <h3 className="materiais__grupo-titulo">{titulo}</h3>
            <div className="cards cards--3">
              {itens.map((m) => (
                <article key={m.chave} className="card material">
                  <h4 className="card__title material__titulo">{m.titulo}</h4>
                  {m.descricao && <p className="card__text">{m.descricao}</p>}
                  <p className="card__meta">
                    Versão {m.versao} · {m.data}
                  </p>
                  <div className="material__arquivos">
                    {m.arquivos.map((a) => (
                      <a key={a.id} href={urlMaterial(a.id)} download className="btn btn--ghost btn--sm">
                        Baixar {a.formato.toUpperCase()} ({tamanho(a.bytes)})
                      </a>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function situacaoQuiz(m: ModuloItem) {
  const q = m.quiz;
  if (!q) return '';
  if (q.concluido) return `concluído · melhor resultado ${q.melhor} de ${q.questoes}`;
  if (q.tentativas) return `melhor resultado ${q.melhor} de ${q.questoes}; acerte ${q.minimo} para concluir`;
  return `${q.questoes} questões; acerte ${q.minimo} para concluir`;
}

const ERROS_DA_URL: Record<string, string> = {
  google: 'Não foi possível entrar com o Google. Tente de novo ou use e-mail e senha.',
  'google-sem-cadastro':
    'Este e-mail do Google não tem cadastro de aluno. Entre com o e-mail usado na compra ou fale conosco.',
  link: 'O acesso agora é por senha. Use "Primeiro acesso ou esqueci a senha" para criar a sua.',
};

function mensagemDeErro(err: unknown, padrao: string): string {
  if (err instanceof ApiErro && err.status !== 422) return err.message;
  return padrao;
}

// Três passos: entrar com senha; pedir o código de 6 dígitos (primeiro acesso ou esqueci a senha); confirmar o
// código com a senha nova, que já entra. `?primeiro=1&email=...` (e-mail de boas-vindas) abre no segundo passo.
function Entrar({ aoEntrar }: { aoEntrar: () => void }) {
  const [params] = useSearchParams();
  const [passo, setPasso] = useState<'senha' | 'codigo' | 'confirmar'>(params.get('primeiro') ? 'codigo' : 'senha');
  const [email, setEmail] = useState(params.get('email') ?? '');
  const [senha, setSenha] = useState('');
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState(ERROS_DA_URL[params.get('erro') ?? ''] ?? '');
  const [ocupado, setOcupado] = useState(false);
  const [google, setGoogle] = useState(false);

  useEffect(() => {
    api
      .estadoAuth()
      .then((e) => setGoogle(e.google))
      .catch(() => setGoogle(false));
  }, []);

  const ir = (p: typeof passo) => {
    setErro('');
    setSenha('');
    if (p !== 'confirmar') setCodigo('');
    setPasso(p);
  };

  const executar = (acao: () => Promise<void>, padrao: string) => async (e: FormEvent) => {
    e.preventDefault();
    setOcupado(true);
    setErro('');
    try {
      await acao();
    } catch (err) {
      setErro(mensagemDeErro(err, padrao));
    } finally {
      setOcupado(false);
    }
  };

  const entrar = executar(async () => {
    await api.entrar(email.trim(), senha);
    aoEntrar();
  }, 'Confira o e-mail e a senha.');

  const pedirCodigo = executar(async () => {
    await api.pedirCodigo(email.trim());
    ir('confirmar');
  }, 'Confira o e-mail digitado.');

  const confirmar = executar(async () => {
    await api.confirmarCodigo(email.trim(), codigo.trim(), senha);
    aoEntrar();
  }, 'Confira o código (6 dígitos) e a senha nova (pelo menos 8 caracteres).');

  const campoEmail = (
    <label>
      E-mail
      <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
    </label>
  );
  const aviso = erro && (
    <p className="portal-erro" role="alert">
      {erro}
    </p>
  );

  if (passo === 'codigo')
    return (
      <article className="card">
        <h2 className="card__title">Primeiro acesso ou esqueci a senha</h2>
        <p className="card__text">
          Informe o e-mail usado na compra. Enviaremos um código de 6 dígitos para você criar a sua senha.
        </p>
        <form className="form" onSubmit={pedirCodigo}>
          {campoEmail}
          {aviso}
          <button className="btn btn--accent btn--block" disabled={ocupado}>
            {ocupado ? 'Enviando...' : 'Receber o código'}
          </button>
        </form>
        <button className="link" onClick={() => ir('senha')}>
          Já tenho senha
        </button>
      </article>
    );

  if (passo === 'confirmar')
    return (
      <article className="card">
        <h2 className="card__title">Criar a senha</h2>
        <p className="card__text">
          Se <strong>{email.trim()}</strong> estiver cadastrado, enviamos um código de 6 dígitos. Ele vale por 15
          minutos.
        </p>
        <form className="form" onSubmit={confirmar}>
          <label>
            Código
            <input
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/[^0-9]/g, ''))}
            />
          </label>
          <label>
            Senha nova (pelo menos 8 caracteres)
            <input
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </label>
          {aviso}
          <button className="btn btn--accent btn--block" disabled={ocupado}>
            {ocupado ? 'Salvando...' : 'Salvar a senha e entrar'}
          </button>
        </form>
        <button className="link" onClick={() => ir('codigo')}>
          Não recebi o código
        </button>
      </article>
    );

  return (
    <article className="card">
      <h2 className="card__title">Entrar</h2>
      <form className="form" onSubmit={entrar}>
        {campoEmail}
        <label>
          Senha
          <input
            type="password"
            required
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
        </label>
        {aviso}
        <button className="btn btn--accent btn--block" disabled={ocupado}>
          {ocupado ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      {google && (
        <a href={URL_GOOGLE} className="btn btn--ghost btn--block">
          Entrar com Google
        </a>
      )}
      <button className="link" onClick={() => ir('codigo')}>
        Primeiro acesso ou esqueci a senha
      </button>
    </article>
  );
}

function CursoCard({ c }: { c: CursoResumo }) {
  if (c.liberado === false)
    return (
      <article className="card course-card">
        <div className="course-card__cover" aria-hidden="true">
          <span>{c.titulo}</span>
        </div>
        <h2 className="card__title">{c.titulo}</h2>
        <p className="card__text">Matrícula confirmada. O acesso às aulas abre em {c.acesso_em}.</p>
      </article>
    );
  return (
    <article className="card course-card">
      <div className="course-card__cover" aria-hidden="true">
        <span>{c.titulo}</span>
      </div>
      <h2 className="card__title">{c.titulo}</h2>
      <Progress {...etapas(c)} />
      {c.proxima_aula_id && (
        <Link to={`/portal/curso/${c.id}/aula/${c.proxima_aula_id}`} className="btn btn--accent btn--block">
          {c.concluidas ? 'Continuar de onde parei' : 'Começar o curso'}
        </Link>
      )}
      <Link to={`/portal/curso/${c.id}`} className="btn btn--ghost btn--block">
        Ver módulos e progresso
      </Link>
    </article>
  );
}

export function PortalHome() {
  const [estado, setEstado] = useState<'carregando' | 'fora' | 'entrar' | 'dentro'>('carregando');
  const [eu, setEu] = useState<Eu | null>(null);
  const [cursos, setCursos] = useState<CursoResumo[]>([]);

  const carregar = async () => {
    try {
      const u = await api.eu();
      setCursos(await api.cursos());
      setEu(u);
      setEstado('dentro');
    } catch (e) {
      setEstado(e instanceof ApiErro && e.status === 401 ? 'entrar' : 'fora');
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const sair = async () => {
    await api.sair().catch(() => undefined);
    setEu(null);
    setEstado('entrar');
  };

  return (
    <div className="portal-home">
      <div className="container">
        <p className="eyebrow eyebrow--dark">Área do aluno</p>
        <div className="portal-topo">
          <h1 className="section__title">{eu ? `Olá, ${eu.nome.split(' ')[0] || 'aluno'}` : 'Área do aluno'}</h1>
          {eu && (
            <span className="portal-acoes">
              <Link to="/portal/configuracoes" className="btn btn--ghost btn--sm">
                Configurações
              </Link>
              <button className="btn btn--ghost btn--sm" onClick={sair}>
                Sair
              </button>
            </span>
          )}
        </div>
        {estado === 'carregando' && <p className="hint">Carregando...</p>}
        {estado === 'fora' && <div className="cards cards--2">{INDISPONIVEL}</div>}
        {estado === 'entrar' && (
          <div className="cards cards--2">
            <Entrar aoEntrar={carregar} />
          </div>
        )}
        {estado === 'dentro' && (
          <div className="cards cards--2">
            {cursos.map((c) => (
              <CursoCard key={c.id} c={c} />
            ))}
            {!cursos.length && (
              <article className="card">
                <h2 className="card__title">Nenhum curso ativo</h2>
                <p className="card__text">Seu e-mail ainda não tem matrícula ativa.</p>
                <Link to="/cursos" className="btn btn--accent btn--block">
                  Conhecer os cursos
                </Link>
              </article>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Carrega o curso; sem sessão volta ao login, sem matrícula ou API fora mostra o motivo.
function useCurso(cursoId: string | undefined) {
  const [curso, setCurso] = useState<CursoDetalhe | null>(null);
  const [erro, setErro] = useState<ApiErro | null>(null);
  useEffect(() => {
    setErro(null);
    api
      .curso(cursoId ?? '')
      .then(setCurso)
      .catch((e) => setErro(e instanceof ApiErro ? e : new ApiErro(0, 'Falha ao carregar o curso.')));
  }, [cursoId]);
  return { curso, setCurso, erro };
}

function Bloqueio({ erro }: { erro: ApiErro }) {
  if (erro.status === 401) return <Navigate to="/portal" replace />;
  return (
    <div className="portal-home">
      <div className="container">
        <p className="eyebrow eyebrow--dark">Área do aluno</p>
        <div className="cards cards--2">
          {erro.status === 0 ? (
            INDISPONIVEL
          ) : (
            <article className="card">
              <h2 className="card__title">{erro.status === 403 ? 'Conteúdo indisponível' : 'Curso não encontrado'}</h2>
              <p className="card__text">{erro.message}</p>
              <Link to="/portal" className="btn btn--ghost btn--block">
                Voltar à área do aluno
              </Link>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

export function PortalCurso() {
  const { cursoId } = useParams();
  const { curso, erro } = useCurso(cursoId);
  if (erro) return <Bloqueio erro={erro} />;
  if (!curso)
    return (
      <div className="portal-home">
        <div className="container">
          <p className="hint">Carregando...</p>
        </div>
      </div>
    );
  return (
    <div className="portal-home">
      <div className="container">
        <Link to="/portal" className="player__back">
          Área do aluno
        </Link>
        <h1 className="section__title">{curso.titulo}</h1>
        <div className="portal-resumo">
          <Progress {...etapas(curso)} />
          {curso.proxima_aula_id && (
            <Link to={`/portal/curso/${curso.id}/aula/${curso.proxima_aula_id}`} className="btn btn--accent">
              {curso.concluidas ? 'Continuar de onde parei' : 'Começar o curso'}
            </Link>
          )}
        </div>
        <div className="syllabus">
          {curso.modulos.map((m, i) => (
            <details key={m.id} className="syllabus__mod" open={i === 0}>
              <summary>
                <span className="syllabus__code">{m.codigo}</span>
                <span className="syllabus__title">
                  {m.titulo}
                  <small>{m.resumo}</small>
                  {m.pilar && <SeloPilar pilar={m.pilar} />}
                </span>
                <span className="syllabus__count">
                  {m.total_itens !== undefined ? `${m.itens_concluidos ?? 0}/${m.total_itens}` : `${m.concluidas}/${m.total_aulas}`}
                </span>
              </summary>
              <ol>
                {m.aulas.map((a) => (
                  <li key={a.id}>
                    <Link to={`/portal/curso/${curso.id}/aula/${a.id}`} className={a.concluida ? 'is-done' : ''}>
                      {a.titulo}
                    </Link>
                    {a.concluida && <span className="portal-feita"> · concluída</span>}
                  </li>
                ))}
                {m.projeto_final && (
                  <li className="syllabus__extra">
                    <Link
                      to={`/portal/curso/${curso.id}/aula/${m.projeto_final.aula_id}`}
                      className={m.projeto_final.concluido ? 'is-done' : ''}
                    >
                      Projeto final: sua política de investimento
                    </Link>
                    <span className="portal-feita">
                      {m.projeto_final.concluido
                        ? ` · concluído em ${m.projeto_final.declarado_em}`
                        : ' · confira o checklist de autoavaliação'}
                    </span>
                  </li>
                )}
                {m.quiz && (
                  <li className="syllabus__extra">
                    <Link to={`/portal/curso/${curso.id}/quiz/${m.id}`} className={m.quiz.concluido ? 'is-done' : ''}>
                      Quiz do módulo
                    </Link>
                    <span className="portal-feita"> · {situacaoQuiz(m)}</span>
                  </li>
                )}
              </ol>
            </details>
          ))}
        </div>
        <Materiais materiais={curso.materiais ?? []} />
      </div>
    </div>
  );
}

function Video({ aulaId }: { aulaId: string }) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [erro, setErro] = useState<ApiErro | null>(null);
  useEffect(() => {
    setPlayer(null);
    setErro(null);
    api
      .player(aulaId)
      .then(setPlayer)
      .catch((e) => setErro(e instanceof ApiErro ? e : new ApiErro(0, 'Falha ao carregar o vídeo.')));
  }, [aulaId]);

  if (erro)
    return (
      <div className="video video--locked">
        <div className="video__lock">
          <p>
            {erro.status === 403
              ? 'Aula disponível para alunos com matrícula ativa.'
              : erro.status === 409
                ? 'O vídeo desta aula ainda não foi publicado.'
                : erro.message}
          </p>
        </div>
      </div>
    );
  if (!player) return <div className="video" aria-busy="true" />;
  return (
    <div className="video">
      {player.tipo === 'iframe' ? (
        <iframe
          className="video__media"
          src={player.url}
          title="Player da aula"
          loading="lazy"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video className="video__media" src={player.url} controls preload="metadata" />
      )}
    </div>
  );
}

export function PortalAula() {
  const { cursoId, aulaId } = useParams();
  const { curso, setCurso, erro } = useCurso(cursoId);
  const [salvando, setSalvando] = useState(false);
  if (erro) return <Bloqueio erro={erro} />;
  if (!curso)
    return (
      <div className="portal-home">
        <div className="container">
          <p className="hint">Carregando...</p>
        </div>
      </div>
    );

  const aulas = curso.modulos.flatMap((m) => m.aulas.map((a) => ({ ...a, modulo: m })));
  const idx = aulas.findIndex((a) => String(a.id) === aulaId);
  if (idx < 0) return <Navigate to={`/portal/curso/${curso.id}`} replace />;
  const aula = aulas[idx];
  const anterior = aulas[idx - 1];
  const proxima = aulas[idx + 1];

  const concluir = async () => {
    setSalvando(true);
    try {
      const r = await api.concluir(aula.id);
      const nova = !aula.concluida;
      setCurso({
        ...curso,
        concluidas: r.concluidas,
        itens_concluidos:
          curso.itens_concluidos !== undefined && nova ? curso.itens_concluidos + 1 : curso.itens_concluidos,
        modulos: curso.modulos.map((m) =>
          m.id !== aula.modulo.id || !nova
            ? m
            : {
                ...m,
                concluidas: m.concluidas + 1,
                itens_concluidos: m.itens_concluidos !== undefined ? m.itens_concluidos + 1 : m.itens_concluidos,
                aulas: m.aulas.map((a) => (a.id === aula.id ? { ...a, concluida: true } : a)),
              },
        ),
      });
    } catch {
      /* falha de rede: o botão continua disponível para nova tentativa */
    } finally {
      setSalvando(false);
    }
  };

  const link = (id: number) => `/portal/curso/${curso.id}/aula/${id}`;
  return (
    <div className="player">
      <aside className="player__nav" aria-label="Conteúdo do curso">
        <Link to={`/portal/curso/${curso.id}`} className="player__back">
          Módulos do curso
        </Link>
        <h2>{curso.titulo}</h2>
        <Progress {...etapas(curso)} />
        {curso.modulos.map((m) => (
          <details key={m.id} open={m.id === aula.modulo.id}>
            <summary>
              <span className="syllabus__code">{m.codigo}</span> {m.titulo}
            </summary>
            <ol>
              {m.aulas.map((a) => (
                <li key={a.id}>
                  <Link
                    to={link(a.id)}
                    className={`${a.id === aula.id ? 'is-current' : ''} ${a.concluida ? 'is-done' : ''}`}
                  >
                    {a.titulo}
                  </Link>
                </li>
              ))}
              {m.quiz && (
                <li>
                  <Link to={`/portal/curso/${curso.id}/quiz/${m.id}`} className={m.quiz.concluido ? 'is-done' : ''}>
                    Quiz do módulo
                  </Link>
                </li>
              )}
            </ol>
          </details>
        ))}
      </aside>
      <section className="player__main">
        <p className="eyebrow eyebrow--dark">
          {aula.modulo.codigo} · {aula.modulo.titulo}
        </p>
        <h1 className="player__title">{aula.titulo}</h1>
        <Video aulaId={String(aula.id)} />
        <div className="player__bar">
          {anterior ? (
            <Link to={link(anterior.id)} className="btn btn--ghost">
              Aula anterior
            </Link>
          ) : (
            <span />
          )}
          <button
            className={`btn ${aula.concluida ? 'btn--ghost' : 'btn--primary'}`}
            onClick={concluir}
            disabled={aula.concluida || salvando}
          >
            {aula.concluida ? 'Concluída' : salvando ? 'Salvando...' : 'Marcar como concluída'}
          </button>
          {proxima ? (
            <Link to={link(proxima.id)} className="btn btn--ghost">
              Próxima aula
            </Link>
          ) : (
            <span />
          )}
        </div>
        {aula.projeto_final && <ProjetoFinal aula={aula} curso={curso} setCurso={setCurso} />}
        {aula.modulo.quiz && aula.modulo.aulas[aula.modulo.aulas.length - 1]?.id === aula.id && (
          <div className="aviso-quiz">
            <p>
              <strong>Fim do módulo {aula.modulo.codigo}.</strong> Faça o quiz: {aula.modulo.quiz.questoes} questões, com
              o comentário de cada resposta.{aula.modulo.quiz.concluido ? ' Você já concluiu este quiz.' : ''}
            </p>
            <Link to={`/portal/curso/${curso.id}/quiz/${aula.modulo.id}`} className="btn btn--accent btn--sm">
              {aula.modulo.quiz.concluido ? 'Refazer o quiz' : 'Fazer o quiz do módulo'}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

// Projeto final (aula 11.2): autodeclaração. Nada é enviado; a política e os valores ficam com o aluno.
function ProjetoFinal({
  aula,
  curso,
  setCurso,
}: {
  aula: AulaItem & { modulo: ModuloItem };
  curso: CursoDetalhe;
  setCurso: (c: CursoDetalhe) => void;
}) {
  const pf = aula.modulo.projeto_final;
  const [conferi, setConferi] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  if (!pf) return null;

  const concluir = async (e: FormEvent) => {
    e.preventDefault();
    setOcupado(true);
    setErro('');
    try {
      const r = await api.projetoFinal(aula.id);
      setCurso({
        ...curso,
        itens_concluidos: r.itens_concluidos,
        total_itens: r.total_itens,
        modulos: curso.modulos.map((m) =>
          m.id !== aula.modulo.id || !m.projeto_final
            ? m
            : {
                ...m,
                itens_concluidos: m.projeto_final.concluido ? m.itens_concluidos : (m.itens_concluidos ?? 0) + 1,
                projeto_final: { ...m.projeto_final, concluido: true, declarado_em: r.declarado_em },
              },
        ),
      });
    } catch (err) {
      setErro(mensagemDeErro(err, 'Não foi possível registrar agora. Tente de novo.'));
    } finally {
      setOcupado(false);
    }
  };

  return (
    <article className="card projeto-final">
      <p className="card__tag">Projeto final</p>
      <h2 className="card__title">Sua política de investimento</h2>
      <p className="card__text">
        Preencha o modelo <strong>Minha política de investimento</strong> com a ajuda do guia de preenchimento (os dois
        estão nos materiais do curso). No verso está o checklist de autoavaliação: sete perguntas de sim ou não. Nada é
        enviado: a política e os valores ficam com você.
      </p>
      {pf.concluido ? (
        <p className="projeto-final__feito" role="status">
          Projeto final concluído em {pf.declarado_em}.
        </p>
      ) : (
        <form className="form" onSubmit={concluir}>
          <label className="check">
            <input type="checkbox" checked={conferi} onChange={(e) => setConferi(e.target.checked)} />
            <span>Conferi o checklist de autoavaliação da minha política de investimento.</span>
          </label>
          {erro && (
            <p className="portal-erro" role="alert">
              {erro}
            </p>
          )}
          <div>
            <button className="btn btn--primary" disabled={!conferi || ocupado}>
              {ocupado ? 'Salvando...' : 'Concluir o projeto final'}
            </button>
          </div>
        </form>
      )}
      <Link to={`/portal/curso/${curso.id}`} className="link">
        Ver os materiais do curso
      </Link>
    </article>
  );
}

// Quiz do módulo: o aluno responde, vê acerto, gabarito e comentário. Conclui com o mínimo (70%) numa tentativa;
// nada bloqueia os módulos seguintes.
export function PortalQuiz() {
  const { cursoId, moduloId } = useParams();
  const { curso, erro } = useCurso(cursoId);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [erroQuiz, setErroQuiz] = useState<ApiErro | null>(null);
  const [escolhas, setEscolhas] = useState<Record<number, string>>({});
  const [resultado, setResultado] = useState<ResultadoQuiz | null>(null);
  const [revendo, setRevendo] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    setQuiz(null);
    setErroQuiz(null);
    setEscolhas({});
    setResultado(null);
    setAviso('');
    api
      .quiz(moduloId ?? '')
      .then((q) => {
        setQuiz(q);
        setRevendo(q.ultima !== null);
      })
      .catch((e) => setErroQuiz(e instanceof ApiErro ? e : new ApiErro(0, 'Falha ao carregar o quiz.')));
  }, [moduloId]);

  if (erro) return <Bloqueio erro={erro} />;
  if (erroQuiz) return <Bloqueio erro={erroQuiz} />;
  if (!curso || !quiz)
    return (
      <div className="portal-home">
        <div className="container">
          <p className="hint">Carregando...</p>
        </div>
      </div>
    );

  const idx = curso.modulos.findIndex((m) => String(m.id) === moduloId);
  const seguinte = idx >= 0 ? curso.modulos[idx + 1] : undefined;
  const primeiraDoSeguinte = seguinte?.aulas[0];

  const responder = async (e: FormEvent) => {
    e.preventDefault();
    if (quiz.questoes.some((q) => !escolhas[q.id])) {
      setAviso('Responda todas as questões antes de conferir.');
      return;
    }
    setOcupado(true);
    setAviso('');
    try {
      const r = await api.responderQuiz(quiz.modulo_id, escolhas);
      setResultado(r);
      setQuiz({ ...quiz, concluido: r.quiz.concluido, melhor: r.quiz.melhor, tentativas: r.quiz.tentativas });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setAviso(mensagemDeErro(err, 'Não foi possível conferir agora. Tente de novo.'));
    } finally {
      setOcupado(false);
    }
  };

  const refazer = () => {
    setEscolhas({});
    setResultado(null);
    setRevendo(false);
    setAviso('');
  };

  // Correção: a da tentativa que acabou de sair ou, ao voltar à página, a da última.
  const correcao = resultado?.correcao ?? (revendo ? quiz.ultima?.correcao : undefined);
  const acertos = resultado?.acertos ?? quiz.ultima?.acertos ?? 0;
  const aprovado = resultado ? resultado.aprovado : (quiz.ultima?.concluido ?? false);

  return (
    <div className="portal-home">
      <div className="container quiz">
        <Link to={`/portal/curso/${curso.id}`} className="player__back">
          Módulos do curso
        </Link>
        <p className="eyebrow eyebrow--dark">
          {quiz.codigo} · {quiz.titulo}
        </p>
        <h1 className="section__title">Quiz do módulo</h1>
        <p className="card__text">
          {quiz.total} questões. Acerte pelo menos {quiz.minimo} para concluir o quiz; refaça quantas vezes quiser. Os
          próximos módulos ficam abertos de qualquer forma.
          {quiz.concluido && ' Você já concluiu este quiz.'}
        </p>

        {correcao ? (
          <>
            <div className={`quiz__placar ${aprovado ? 'quiz__placar--ok' : ''}`} role="status">
              <p>
                <strong>
                  Você acertou {acertos} de {quiz.total}.
                </strong>{' '}
                {aprovado
                  ? 'Quiz concluído.'
                  : quiz.concluido
                    ? 'O quiz continua concluído pela sua melhor tentativa.'
                    : `Para concluir, acerte pelo menos ${quiz.minimo}. Revise os comentários e refaça quando quiser.`}
              </p>
              {!resultado && quiz.ultima?.feita_em && <p className="hint">Última tentativa em {quiz.ultima.feita_em}.</p>}
            </div>
            <ol className="quiz__lista">
              {quiz.questoes.map((q) => {
                const c = correcao.find((x) => x.questao_id === q.id);
                return (
                  <li key={q.id} className="quiz__questao">
                    <p className="quiz__enunciado">{q.enunciado}</p>
                    <ul className="quiz__alternativas">
                      {q.alternativas.map((a) => {
                        const certa = c?.gabarito === a.letra;
                        const sua = c?.escolhida === a.letra;
                        return (
                          <li
                            key={a.letra}
                            className={`quiz__alt${certa ? ' quiz__alt--certa' : ''}${sua && !certa ? ' quiz__alt--errada' : ''}`}
                          >
                            <span className="quiz__letra">{a.letra})</span> {a.texto}
                            {certa && <span className="quiz__marca"> · resposta certa</span>}
                            {sua && <span className="quiz__marca"> · sua resposta</span>}
                          </li>
                        );
                      })}
                    </ul>
                    {c && (
                      <p className="quiz__comentario">
                        <strong>{c.correta ? 'Acertou.' : 'Não foi desta vez.'}</strong> {c.comentario}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
            <div className="player__bar">
              <button className="btn btn--ghost" onClick={refazer}>
                Refazer o quiz
              </button>
              {primeiraDoSeguinte ? (
                <Link to={`/portal/curso/${curso.id}/aula/${primeiraDoSeguinte.id}`} className="btn btn--accent">
                  Próximo módulo
                </Link>
              ) : (
                <Link to={`/portal/curso/${curso.id}`} className="btn btn--accent">
                  Voltar aos módulos
                </Link>
              )}
            </div>
          </>
        ) : (
          <form className="form quiz__form" onSubmit={responder}>
            <ol className="quiz__lista">
              {quiz.questoes.map((q) => (
                <li key={q.id} className="quiz__questao">
                  <fieldset>
                    <legend className="quiz__enunciado">{q.enunciado}</legend>
                    {q.alternativas.map((a) => (
                      <label key={a.letra} className="check quiz__opcao">
                        <input
                          type="radio"
                          name={`q${q.id}`}
                          value={a.letra}
                          checked={escolhas[q.id] === a.letra}
                          onChange={() => setEscolhas({ ...escolhas, [q.id]: a.letra })}
                        />
                        <span>
                          <span className="quiz__letra">{a.letra})</span> {a.texto}
                        </span>
                      </label>
                    ))}
                  </fieldset>
                </li>
              ))}
            </ol>
            {aviso && (
              <p className="portal-erro" role="alert">
                {aviso}
              </p>
            )}
            <div>
              <button className="btn btn--primary" disabled={ocupado}>
                {ocupado ? 'Conferindo...' : 'Conferir as respostas'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
