import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, Portrait, Section } from '../components/Blocks';
import { api, ApiErro } from '../lib/api';
import { lerUtm } from '../lib/utm';
import { AULA_ABERTA, aulaAbertaId, aulaAbertaQuando } from '../content/site';

// Aula aberta gratuita (A089 do plano DNN2-PT-01, issue #42). Só por link direto até a aprovação (AULA_ABERTA.noMenu).
// Textos com [RASCUNHO] são provisórios: o texto final vem do roteiro aprovado. A inscrição vai à API, que grava a
// prova do consentimento e leva o contato à Brevo (AULA_ABERTA.inscricaoLigada); a origem segue pelas UTM da sessão.

// Textos dos consentimentos enviados junto com a inscrição: a API guarda exatamente o que a pessoa aceitou, com a
// versão do aviso. Mudou um texto ou a política de privacidade, sobe a versão.
const CONSENTIMENTO =
  'Concordo em receber por e-mail o link de acesso e os lembretes desta aula aberta e li a política de privacidade.';
const NOVIDADES = 'Quero receber também as novidades do curso Formação de Investidores. Posso sair a qualquer momento.';
const AVISO_VERSAO = 'aula-aberta/1; privacidade de 22/11/2026';

export default function AulaAberta() {
  const quando = `${AULA_ABERTA.dataConfirmada ? '' : '[RASCUNHO] '}${aulaAbertaQuando}`;
  return (
    <>
      <PageHero
        eyebrow="Aula aberta e gratuita"
        title="[RASCUNHO] Investir com método: a Tríade do Capital na prática"
        lead="[RASCUNHO] Uma aula ao vivo e online sobre os três pilares de quem investe com método: mercado, disciplina e matemática."
        aside={<Portrait caption="Cesar Hauer Doetzer, CEA · CFG · CGA" />}
      >
        <p className="aula-aberta__quando">
          <strong>{quando}</strong> <span>(horário de Brasília) · [RASCUNHO] online, ao vivo</span>
        </p>
        {/* HashRouter: um href="#inscricao" trocaria a rota; a rolagem vai pelo botão. */}
        <button
          type="button"
          className="btn btn--accent btn--lg"
          onClick={() => document.getElementById('inscricao')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Quero participar
        </button>
      </PageHero>

      <Section>
        <div className="split">
          <div className="prose">
            <p className="placeholder-note">[RASCUNHO] Página em preparação: textos, data e hora provisórios.</p>
            <h2>[RASCUNHO] O que você vai ver</h2>
            <ul>
              <li>[RASCUNHO] Por que decidir com regras explícitas protege o patrimônio dos impulsos do mercado.</li>
              <li>[RASCUNHO] Os três pilares do livro aplicados a uma carteira real, passo a passo.</li>
              <li>[RASCUNHO] Como o curso Formação de Investidores aprofunda cada pilar.</li>
            </ul>
            <h2>Quem é o Cesar</h2>
            <p>
              Cesar Hauer Doetzer é engenheiro, consultor de valores mobiliários registrado na Comissão de Valores
              Mobiliários (CVM) e possui as certificações CEA, CFG e CGA da ANBIMA. Atua no mercado financeiro desde
              2014, presta consultoria de investimentos para pessoas e famílias de alto patrimônio, é professor de finanças e autor do livro{' '}
              <em>Educação Financeira: A Tríade do Capital</em>. <Link to="/sobre">Conheça a trajetória</Link>.
            </p>
            <p className="disclaimer">
              Conteúdo educacional. Não constitui recomendação de investimento. Rentabilidade passada não é garantia de
              rentabilidade futura.
            </p>
          </div>
          <FormularioAulaAberta />
        </div>
      </Section>
    </>
  );
}

function FormularioAulaAberta() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [consentimento, setConsentimento] = useState(false);
  const [novidades, setNovidades] = useState(false);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [feito, setFeito] = useState('');

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!AULA_ABERTA.inscricaoLigada) return;
    setOcupado(true);
    setErro('');
    try {
      const r = await api.inscrever({
        evento: aulaAbertaId,
        nome: nome.trim(),
        email: email.trim(),
        consentimento,
        consentimento_texto: CONSENTIMENTO,
        aviso_versao: AVISO_VERSAO,
        novidades,
        ...(novidades ? { novidades_texto: NOVIDADES } : {}),
        utm: lerUtm(),
      });
      setFeito(r.mensagem || 'Inscrição confirmada. O link de acesso à aula chega neste e-mail antes do início.');
    } catch (err) {
      setErro(
        err instanceof ApiErro && err.status !== 0 && err.status !== 404
          ? err.message
          : 'Inscrições indisponíveis no momento. Tente de novo mais tarde.',
      );
    } finally {
      setOcupado(false);
    }
  };

  return (
    <article className="card" id="inscricao">
      <h2 className="card__title">Inscrição gratuita</h2>
      {feito ? (
        <p className="card__text" role="status">
          {feito}
        </p>
      ) : (
        <form className="form" onSubmit={enviar}>
          <label>
            Nome
            <input required minLength={2} maxLength={200} autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} />
          </label>
          <label>
            E-mail
            <input type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="check">
            <input type="checkbox" required checked={consentimento} onChange={(e) => setConsentimento(e.target.checked)} />
            <span>
              {CONSENTIMENTO} <Link to="/privacidade">Ler a política de privacidade</Link>.
            </span>
          </label>
          <label className="check">
            <input type="checkbox" checked={novidades} onChange={(e) => setNovidades(e.target.checked)} />
            <span>{NOVIDADES}</span>
          </label>
          {erro && (
            <p className="portal-erro" role="alert">
              {erro}
            </p>
          )}
          {!AULA_ABERTA.inscricaoLigada && (
            <p className="hint" role="status">
              As inscrições abrem em breve neste endereço. Para ser avisado, entre na{' '}
              <Link to="/lista-de-espera">lista de espera</Link>.
            </p>
          )}
          <button className="btn btn--accent btn--block" disabled={ocupado || !AULA_ABERTA.inscricaoLigada}>
            {ocupado ? 'Enviando...' : 'Garantir a minha vaga'}
          </button>
          <p className="hint">Gratuita. Você pode cancelar a inscrição pelo link presente em cada e-mail.</p>
        </form>
      )}
    </article>
  );
}
