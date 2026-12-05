import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Cards, Faq, PageHero, Portrait, Section, SeloPilar, Stats } from '../components/Blocks';
import {
  FORMACAO_DE_INVESTIDORES as CURSO,
  MODULOS,
  PILARES,
  PRESENCIAL,
  PROGRAMA_PRESENCIAL,
  TOTAL_AULAS,
  VENDA_FORMACAO_DE_INVESTIDORES as VENDA,
  type Pilar,
} from '../content/formacaoDeInvestidores';
import { api, type ProdutoAVenda } from '../lib/api';
import { brl } from '../lib/util';
import { NotFound } from './Institucional';
import { FormularioListaDeEspera } from './ListaDeEspera';

// Página do curso Formação de Investidores (decisão 73), com as duas modalidades: online (trilha do doc 23, preços da
// decisão 65, pré-venda de 18 a 27/01/2027) e turma presencial em Curitiba (programa da turma e lista de espera).
// A compra fica atrás de VENDA_FORMACAO_DE_INVESTIDORES.compraLigada (desligada): até lá o botão é o da lista de espera.
// Filtro CVM: curso livre de educação financeira; nenhuma promessa de retorno, nenhuma indicação de ativo e nenhum
// vocabulário de recomendação na página.

const antesDaVenda = () => Date.now() < Date.parse(CURSO.preVendaInicio);
const irPara = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

// Produto online à venda agora, pela API (que confere janela e CHECKOUT_PRODUTOS). null = fora da venda.
function useProdutoAVenda(): ProdutoAVenda | null {
  const [produto, setProduto] = useState<ProdutoAVenda | null>(null);
  const aberta = VENDA.compraLigada && !antesDaVenda();
  useEffect(() => {
    if (!aberta) return;
    api
      .produtosAVenda()
      .then((lista) => {
        const doCurso = lista.filter((p) => p.curso_slug === CURSO.slug).sort((a, b) => a.preco_centavos - b.preco_centavos);
        setProduto(doCurso[0] ?? null);
      })
      .catch(() => setProduto(null));
  }, [aberta]);
  return aberta ? produto : null;
}

function Oferta({ produto }: { produto: ProdutoAVenda | null }) {
  const naPreVenda = Date.now() < Date.parse(CURSO.preVendaFim);
  return (
    <aside className="offer">
      <p className="offer__label">{naPreVenda ? `Online · pré-venda de ${CURSO.preVendaTexto}` : 'Online · inscrições'}</p>
      <dl className="precos">
        <div className={`precos__item ${naPreVenda ? 'precos__item--destaque' : ''}`}>
          <dt>Pré-venda, de {CURSO.preVendaTexto}</dt>
          <dd>{brl(CURSO.precoPreVenda)}</dd>
        </div>
        <div className={`precos__item ${naPreVenda ? '' : 'precos__item--destaque'}`}>
          <dt>Preço cheio</dt>
          <dd>{brl(CURSO.precoCheio)}</dd>
        </div>
        <div className="precos__item">
          <dt>Leitor do livro, com cupom, a partir de {CURSO.leitorDesdeTexto}</dt>
          <dd>{brl(CURSO.precoLeitor)}</dd>
        </div>
      </dl>
      <ul className="offer__lista">
        <li>Acesso a partir de {CURSO.acessoTexto}, no seu ritmo, pela área do aluno.</li>
        <li>
          {CURSO.encontros.length} encontros ao vivo com o Cesar, em {CURSO.encontros.join(' e ')}, às {CURSO.encontrosHora} (horário
          de Brasília).
        </li>
        <li>
          Garantia de {CURSO.garantiaDias} dias, contados da liberação do acesso: se não for para você, devolvemos o valor pago.
        </li>
        <li>Pagamento por Pix ou cartão de crédito.</li>
      </ul>
      {produto ? (
        <Link to={`/comprar/${produto.codigo}`} className="btn btn--accent btn--block">
          Garantir minha vaga por {brl(produto.preco_centavos / 100)}
        </Link>
      ) : (
        <>
          <p className="offer__note">
            {antesDaVenda()
              ? `A venda abre em ${CURSO.vendaAbreTexto}. Entre na lista de espera e receba o aviso da abertura.`
              : 'Inscrições indisponíveis no momento. Entre na lista de espera e receba o aviso da próxima abertura.'}
          </p>
          <Link to="/lista-de-espera" className="btn btn--accent btn--block">
            Entrar na lista de espera
          </Link>
        </>
      )}
    </aside>
  );
}

export function CursoFormacaoDeInvestidores() {
  const { slug } = useParams();
  const produto = useProdutoAVenda();
  if (slug !== CURSO.slug) return <NotFound />;
  return (
    <>
      <PageHero
        eyebrow="Curso · online e turma presencial em Curitiba"
        title={CURSO.titulo}
        lead={`${CURSO.subtitulo} Uma trilha organizada para quem quer entender como o dinheiro, o mercado e os juros funcionam antes de decidir, com as aulas do Cesar.`}
        aside={
          <Portrait
            foto="chd-curitiba-opera-de-arame.webp"
            alt="Cesar Hauer Doetzer, de paletó cinza, na passarela da Ópera de Arame, em Curitiba, com o lago, a pedreira e a mata ao fundo"
            caption="Cesar Hauer Doetzer em Curitiba, na Ópera de Arame"
          />
        }
      >
        <div className="hero__actions">
          {produto ? (
            <Link to={`/comprar/${produto.codigo}`} className="btn btn--accent btn--lg">
              Garantir minha vaga no online
            </Link>
          ) : (
            <Link to="/lista-de-espera" className="btn btn--accent btn--lg">
              Entrar na lista de espera
            </Link>
          )}
          <button className="btn btn--ghost btn--lg" onClick={() => irPara('programa')}>
            Ver o programa
          </button>
        </div>
      </PageHero>

      <Section eyebrow="Modalidades" title="Um curso, duas formas de fazer">
        <div className="cards cards--2">
          <article className="card card--feature">
            <p className="card__tag">
              {CURSO.formato} · pré-venda de {CURSO.preVendaTexto}
            </p>
            <h3 className="card__title">{CURSO.titulo} online</h3>
            <p className="card__text">
              Gravado, no seu ritmo, pela área do aluno: {MODULOS.length} módulos e {TOTAL_AULAS} aulas, {CURSO.duracao}, com{' '}
              {CURSO.encontros.length} encontros ao vivo. Acesso a partir de {CURSO.acessoTexto}.
            </p>
            <p className="card__meta">
              {brl(CURSO.precoPreVenda)} na pré-venda · {brl(CURSO.precoCheio)} cheio
            </p>
            <button className="btn btn--accent btn--block" onClick={() => irPara('programa')}>
              Ver o programa e as condições
            </button>
          </article>
          <article className="card">
            <p className="card__tag">Próxima turma em breve · lista de espera aberta</p>
            <h3 className="card__title">{PRESENCIAL.titulo}</h3>
            <p className="card__text">
              {PRESENCIAL.resumo} Com o Cesar em sala, exercícios e estudos de caso, avançando até gestão de carteiras e valuation.
            </p>
            <p className="card__meta">{PROGRAMA_PRESENCIAL.length} módulos</p>
            <button className="btn btn--ghost btn--block" onClick={() => irPara('presencial')}>
              Ver a turma presencial
            </button>
          </article>
        </div>
      </Section>

      <Section>
        <Stats
          items={[
            { value: String(MODULOS.length), label: 'módulos no online' },
            { value: String(TOTAL_AULAS), label: `aulas, ${CURSO.duracao}` },
            { value: String(CURSO.encontros.length), label: 'encontros ao vivo com o Cesar' },
            { value: CURSO.acessoTexto, label: 'início do acesso da turma 1 do online' },
          ]}
        />
      </Section>

      <Section
        tone="muted"
        eyebrow="A tríade do capital"
        title="Mercado, disciplina e matemática"
        lead="Os três pilares do livro do Cesar organizam a trilha. Cada módulo leva o selo do pilar que predomina nele, e o curso termina com os três juntos, na sua política de investimento."
      >
        <div className="cards cards--3">
          {(['mercado', 'disciplina', 'matematica'] as Pilar[]).map((p) => (
            <article key={p} className="card">
              <SeloPilar pilar={p} />
              <h3 className="card__title">{PILARES[p].nome}</h3>
              <p className="card__text">{PILARES[p].texto}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Resultado" title="O que você vai saber fazer">
        <Cards
          cols={2}
          items={[
            { title: 'Controlar o orçamento', text: 'Planilha, curva ABC, fuga das dívidas e reserva de emergência.' },
            { title: 'Entender o sistema', text: 'Como o sistema financeiro, a inflação, a Selic e o CDI afetam cada investimento.' },
            {
              title: 'Comparar os produtos',
              text: 'Renda fixa, renda variável, fundos e previdência pelos mesmos critérios: risco, prazo, liquidez e imposto.',
            },
            {
              title: 'Escrever a sua política de investimento',
              text: 'Um modelo de uma página, organizado pelos três pilares: objetivos, prazos, reserva, classes, limites de risco e regra de revisão.',
            },
          ]}
        />
      </Section>

      <Section id="programa" tone="muted" eyebrow="Online" title="Módulos e aulas">
        <div className="split">
          <div className="syllabus">
            {MODULOS.map((m, i) => (
              <details key={m.codigo} className="syllabus__mod" open={i === 0}>
                <summary>
                  <span className="syllabus__code">{m.codigo}</span>
                  <span className="syllabus__title">
                    {m.titulo}
                    <small>{m.resumo}</small>
                    <SeloPilar pilar={m.pilar} />
                  </span>
                  <span className="syllabus__count">{m.aulas.length}</span>
                </summary>
                <ol>
                  {m.aulas.map((a) => (
                    <li key={a.codigo}>{a.titulo}</li>
                  ))}
                </ol>
              </details>
            ))}
          </div>
          <Oferta produto={produto} />
        </div>
      </Section>

      <Section
        id="presencial"
        eyebrow="Turma presencial em Curitiba"
        title={PRESENCIAL.titulo}
        lead="O mesmo curso em sala, com o Cesar: parte do sistema financeiro e avança até as ferramentas de gestão de carteiras e valuation, com exercícios e estudos de caso. A data da próxima turma é anunciada primeiro para quem está na lista de espera."
      >
        <Cards
          items={[
            { title: 'Fazer as contas', text: 'Juros, VPL, TIR e cotização, com HP12c e oito blocos de exercícios.' },
            { title: 'Ler uma empresa', text: 'Balanço, DRE e notas explicativas, para entender a empresa por trás da ação.' },
            { title: 'Medir risco', text: 'Beta, Markowitz, fronteira eficiente, Sharpe, Treynor e VaR.' },
          ]}
        />
        <div className="syllabus syllabus--espaco">
          {PROGRAMA_PRESENCIAL.map((m) => (
            <details key={m.codigo} className="syllabus__mod">
              <summary>
                <span className="syllabus__code">{m.codigo}</span>
                <span className="syllabus__title">
                  {m.titulo}
                  <small>{m.resumo}</small>
                </span>
                <span className="syllabus__count">{m.aulas.length}</span>
              </summary>
              <ol>
                {m.aulas.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ol>
            </details>
          ))}
        </div>
      </Section>

      {!produto && (
        <Section tone="dark" eyebrow="Lista de espera" title={antesDaVenda() ? `A venda do online abre em ${CURSO.vendaAbreTexto}` : 'Receba o aviso da próxima abertura'}>
          <div className="split">
            <p className="prose-lead">
              {antesDaVenda()
                ? `Quem está na lista recebe o aviso da pré-venda do online, com o preço de ${brl(CURSO.precoPreVenda)} de ${CURSO.preVendaTexto}, e a data da próxima turma presencial em Curitiba.`
                : 'Quem está na lista recebe primeiro o aviso das próximas turmas, online e presencial.'}
            </p>
            <FormularioListaDeEspera compacto />
          </div>
        </Section>
      )}

      <Section eyebrow="Dúvidas" title="Perguntas frequentes">
        <Faq
          items={[
            [
              'Qual é a diferença entre o online e a turma presencial?',
              'É o mesmo curso. O online é gravado, no seu ritmo, e vai do orçamento à sua política de investimento. A turma presencial, em Curitiba, avança na matemática aplicada, com HP12c, valuation e gestão de carteiras.',
            ],
            [
              'Preciso saber matemática?',
              'Não além do ensino médio. No online, o pilar matemática fica no nível do conceito: medir antes de decidir. A matemática financeira aplicada é da turma presencial.',
            ],
            [
              'Quando começo o online?',
              `O acesso da turma 1 abre em ${CURSO.acessoTexto}, com toda a trilha liberada. Quem compra antes recebe a confirmação e entra nessa data.`,
            ],
            [
              'E se eu não gostar?',
              `No online, você tem ${CURSO.garantiaDias} dias de garantia, contados da liberação do acesso, para pedir a devolução do valor pago.`,
            ],
            [
              'Como funciona o preço de leitor?',
              `Quem tem o livro Educação Financeira: A Tríade do Capital paga ${brl(CURSO.precoLeitor)} no online com o cupom de leitor, a partir de ${CURSO.leitorDesdeTexto}. Na pré-venda, vale o preço de ${brl(CURSO.precoPreVenda)} para todos.`,
            ],
            [
              'O curso diz em quais ativos investir?',
              'Não. O curso ensina método e explica os produtos, sem indicar ativo, sem carteira pronta e sem promessa de retorno. É um curso livre de educação financeira.',
            ],
            [
              'Como são as aulas do online?',
              'Gravadas, no seu ritmo, na área do aluno. A maior parte foi gravada pelo Cesar; as aulas novas são narradas com a voz do Cesar gerada por inteligência artificial, com autorização dele, e trazem esse aviso na tela.',
            ],
            [
              'E os encontros ao vivo?',
              `São ${CURSO.encontros.length} encontros online de 60 minutos, em ${CURSO.encontros.join(' e ')}, às ${CURSO.encontrosHora}. As perguntas chegam antes, por formulário, e as respostas são sobre método, nunca sobre a decisão de cada um.`,
            ],
            ['Quando é a próxima turma presencial?', 'A data será anunciada primeiro para quem está na lista de espera.'],
          ]}
        />
        <p className="aviso-educacional">
          Curso livre de educação financeira. O conteúdo é educacional: não promete retorno, não indica ativo e não leva em
          conta a situação de cada aluno. Rentabilidade passada não garante resultado futuro.
        </p>
      </Section>
    </>
  );
}
