import { Link } from 'react-router-dom';
import { PageHero, Section } from '../components/Blocks';
import { YOUTUBE, type TemaCanal } from '../content/site';

// Vídeos do canal do CHD no lugar da antiga seção de artigos (pedido do CHD de 25/11/2026). Cada tema é um player
// com a seleção do doc 33 montada pelos ids dos vídeos (parâmetro "playlist" do player embutido), pelo domínio sem
// cookies do YouTube: sem script, sem chave e sem depender das playlists do canal. A lista de uploads não é usada
// porque traz os vídeos [revisar CVM] e os Shorts. Sem canal configurado, a página mostra um aviso.

export const canalConfigurado = Boolean(YOUTUBE.canalUrl) && YOUTUBE.temas.length > 0;

export function PlayerTema({ tema }: { tema: TemaCanal }) {
  const [primeiro, ...demais] = tema.videos.map((v) => v.id);
  // Ids do YouTube só têm letras, dígitos, "-" e "_": a vírgula vai literal, como na documentação do player.
  const query = demais.length ? `rel=0&playlist=${demais.join(',')}` : 'rel=0';
  return (
    <div className="video-frame">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${primeiro}?${query}`}
        title={`${tema.titulo}: vídeos de Cesar Hauer Doetzer no YouTube`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

// Player da Início: o primeiro tema ("Comece por aqui").
export function PlayerCanal() {
  return <PlayerTema tema={YOUTUBE.temas[0]} />;
}

function ListaDoTema({ tema }: { tema: TemaCanal }) {
  return (
    <ol className="tema-videos__lista">
      {tema.videos.map((v) => (
        <li key={v.id}>
          {v.titulo} <span className="tema-videos__duracao">{v.duracao}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Videos() {
  if (!canalConfigurado) {
    return (
      <>
        <PageHero eyebrow="Vídeos" title="Educação financeira em vídeo" lead="Fundamentos, carteira e comportamento do investidor." />
        <Section>
          <div className="em-breve" role="note">
            <p className="em-breve__titulo">Vídeos em breve</p>
            <p>
              Os vídeos do canal serão publicados aqui nos próximos dias. Enquanto isso, conheça o{' '}
              <Link to="/livro">livro</Link> e entre na <Link to="/lista-de-espera">lista de espera</Link>.
            </p>
          </div>
        </Section>
      </>
    );
  }

  const [destaque, ...temas] = YOUTUBE.temas;
  return (
    <>
      <PageHero
        eyebrow="Vídeos"
        title="Educação financeira em vídeo"
        lead="Fundamentos, carteira e comportamento do investidor, no canal do YouTube. Escolha um tema e assista na ordem."
      />
      <Section eyebrow="Para começar" title={destaque.titulo} lead={destaque.descricao}>
        <div className="videos">
          <PlayerTema tema={destaque} />
          <ListaDoTema tema={destaque} />
        </div>
      </Section>
      <Section tone="muted" eyebrow="Por tema" title="Aprofunde no seu ritmo">
        <div className="tema-videos">
          {temas.map((tema) => (
            <article key={tema.titulo} className="tema-videos__item">
              <h3 className="tema-videos__titulo">{tema.titulo}</h3>
              <p className="tema-videos__descricao">{tema.descricao}</p>
              <PlayerTema tema={tema} />
              <ListaDoTema tema={tema} />
            </article>
          ))}
        </div>
      </Section>
      <Section>
        <div className="videos">
          <p>
            <a className="btn btn--primary" href={YOUTUBE.canalUrl} target="_blank" rel="noopener noreferrer">
              Ver o canal no YouTube
            </a>{' '}
            <Link to="/lista-de-espera" className="btn btn--ghost">
              Entrar na lista de espera
            </Link>
          </p>
          <p className="disclaimer">
            Conteúdo educacional. Não constitui recomendação de investimento. Os dados de cada vídeo valem para a data em
            que ele foi gravado.
          </p>
        </div>
      </Section>
    </>
  );
}
