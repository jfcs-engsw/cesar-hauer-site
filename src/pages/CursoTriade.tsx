import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCover, Cards, Faq, PageHero, Section, SeloPilar, Stats } from '../components/Blocks';
import { MODULOS_TRIADE, PILARES, TOTAL_AULAS_TRIADE, TRIADE, VENDA_TRIADE, type Pilar } from '../content/triade';
import { api, type ProdutoAVenda } from '../lib/api';
import { brl } from '../lib/util';
import { FormularioListaDeEspera } from './ListaDeEspera';

// Página do curso online Tríade do Capital (doc 23 do dnn2, v0.2; preço e datas da decisão 65). A venda abre em
// 18/01/2027 e a compra fica atrás de VENDA_TRIADE.compraLigada (desligada): até lá o botão é o da lista de espera.
// Filtro CVM: curso livre de educação financeira; nenhuma promessa de retorno, nenhuma indicação de ativo e nenhum
// vocabulário de recomendação na página.

// Produto à venda agora, pela API (que confere janela e CHECKOUT_PRODUTOS). null = fora da venda.
function useProdutoAVenda(): ProdutoAVenda | null {
  const [produto, setProduto] = useState<ProdutoAVenda | null>(null);
  const aberta = VENDA_TRIADE.compraLigada && Date.now() >= Date.parse(TRIADE.preVendaInicio);
  useEffect(() => {
    if (!aberta) return;
    api
      .produtosAVenda()
      .then((lista) => {
        const doCurso = lista.filter((p) => p.curso_slug === TRIADE.slug).sort((a, b) => a.preco_centavos - b.preco_centavos);
        setProduto(doCurso[0] ?? null);
      })
      .catch(() => setProduto(null));
  }, [aberta]);
  return aberta ? produto : null;
}

const antesDaVenda = () => Date.now() < Date.parse(TRIADE.preVendaInicio);

function Oferta({ produto }: { produto: ProdutoAVenda | null }) {
  const naPreVenda = Date.now() < Date.parse(TRIADE.preVendaFim);
  return (
    <aside className="offer">
      <p className="offer__label">{naPreVenda ? `Pré-venda de ${TRIADE.preVendaTexto}` : 'Inscrições abertas'}</p>
      <dl className="precos">
        <div className={`precos__item ${naPreVenda ? 'precos__item--destaque' : ''}`}>
          <dt>Pré-venda, de {TRIADE.preVendaTexto}</dt>
          <dd>{brl(TRIADE.precoPreVenda)}</dd>
        </div>
        <div className={`precos__item ${naPreVenda ? '' : 'precos__item--destaque'}`}>
          <dt>Preço cheio</dt>
          <dd>{brl(TRIADE.precoCheio)}</dd>
        </div>
        <div className="precos__item">
          <dt>Leitor do livro, com cupom, a partir de {TRIADE.leitorDesdeTexto}</dt>
          <dd>{brl(TRIADE.precoLeitor)}</dd>
        </div>
      </dl>
      <ul className="offer__lista">
        <li>Acesso a partir de {TRIADE.acessoTexto}, no seu ritmo, pela área do aluno.</li>
        <li>
          {TRIADE.encontros.length} encontros ao vivo com o Cesar, em {TRIADE.encontros.join(' e ')}, às {TRIADE.encontrosHora} (horário
          de Brasília).
        </li>
        <li>
          Garantia de {TRIADE.garantiaDias} dias, contados da liberação do acesso: se não for para você, devolvemos o valor pago.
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
              ? `A venda abre em ${TRIADE.vendaAbreTexto}. Entre na lista de espera e receba o aviso da abertura.`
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

export function CursoTriade() {
  const produto = useProdutoAVenda();
  const verPrograma = () => document.getElementById('programa')?.scrollIntoView({ behavior: 'smooth' });
  return (
    <>
      <PageHero
        eyebrow={antesDaVenda() ? `${TRIADE.formato} · Venda a partir de ${TRIADE.vendaAbreTexto}` : TRIADE.formato}
        title={TRIADE.titulo}
        lead={`${TRIADE.subtitulo} Uma trilha curta e organizada para quem quer entender como o dinheiro, o mercado e os juros funcionam antes de decidir, com as aulas gravadas pelo Cesar.`}
        aside={<BookCover />}
      >
        <div className="hero__actions">
          {produto ? (
            <Link to={`/comprar/${produto.codigo}`} className="btn btn--accent btn--lg">
              Garantir minha vaga
            </Link>
          ) : (
            <Link to="/lista-de-espera" className="btn btn--accent btn--lg">
              Entrar na lista de espera
            </Link>
          )}
          <button className="btn btn--ghost btn--lg" onClick={verPrograma}>
            Ver o programa
          </button>
        </div>
      </PageHero>

      <Section>
        <Stats
          items={[
            { value: String(MODULOS_TRIADE.length), label: 'módulos' },
            { value: String(TOTAL_AULAS_TRIADE), label: `aulas, ${TRIADE.duracao}` },
            { value: String(TRIADE.encontros.length), label: 'encontros ao vivo com o Cesar' },
            { value: TRIADE.acessoTexto, label: 'início do acesso da turma 1' },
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

      <Section id="programa" tone="muted" eyebrow="Programa" title="Módulos e aulas">
        <div className="split">
          <div className="syllabus">
            {MODULOS_TRIADE.map((m, i) => (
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

      {!produto && (
        <Section tone="dark" eyebrow="Lista de espera" title={antesDaVenda() ? `A venda abre em ${TRIADE.vendaAbreTexto}` : 'Receba o aviso da próxima abertura'}>
          <div className="split">
            <p className="prose-lead">
              {antesDaVenda()
                ? `Quem está na lista recebe o aviso da abertura da pré-venda, com o preço de ${brl(TRIADE.precoPreVenda)} de ${TRIADE.preVendaTexto}.`
                : 'Quem está na lista recebe primeiro o aviso das próximas turmas e condições.'}
            </p>
            <FormularioListaDeEspera compacto />
          </div>
        </Section>
      )}

      <Section eyebrow="Dúvidas" title="Perguntas frequentes">
        <Faq
          items={[
            [
              'Preciso saber matemática?',
              'Não além do ensino médio. O pilar matemática fica no nível do conceito: medir antes de decidir. A matemática financeira aplicada, com HP12c e valuation, é da Formação de Investidores presencial.',
            ],
            [
              'Quando começo?',
              `O acesso da turma 1 abre em ${TRIADE.acessoTexto}, com toda a trilha liberada. Quem compra antes recebe a confirmação e entra nessa data.`,
            ],
            [
              'E se eu não gostar?',
              `Você tem ${TRIADE.garantiaDias} dias de garantia, contados da liberação do acesso, para pedir a devolução do valor pago.`,
            ],
            [
              'Como funciona o preço de leitor?',
              `Quem tem o livro Educação Financeira: A Tríade do Capital paga ${brl(TRIADE.precoLeitor)} com o cupom de leitor, a partir de ${TRIADE.leitorDesdeTexto}. Na pré-venda, vale o preço de ${brl(TRIADE.precoPreVenda)} para todos.`,
            ],
            [
              'O curso diz em quais ativos investir?',
              'Não. O curso ensina método e explica os produtos, sem indicar ativo, sem carteira pronta e sem promessa de retorno. É um curso livre de educação financeira.',
            ],
            [
              'Como são as aulas?',
              'Gravadas, no seu ritmo, na área do aluno. A maior parte foi gravada pelo Cesar; as aulas novas são narradas com a voz do Cesar gerada por inteligência artificial, com autorização dele, e trazem esse aviso na tela.',
            ],
            [
              'E os encontros ao vivo?',
              `São ${TRIADE.encontros.length} encontros online de 60 minutos, em ${TRIADE.encontros.join(' e ')}, às ${TRIADE.encontrosHora}. As perguntas chegam antes, por formulário, e as respostas são sobre método, nunca sobre a decisão de cada um.`,
            ],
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
