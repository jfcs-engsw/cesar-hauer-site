import { Link } from 'react-router-dom';
import { PageHero, Section } from '../components/Blocks';
import { YOUTUBE, type VideoCanal } from '../content/site';

// Vídeos do canal do CHD no lugar da antiga seção de artigos (pedido do CHD de 25/11/2026). A página mostra uma
// amostra do canal (YOUTUBE.videos) num player só, montado pelos ids (parâmetro "playlist" do player embutido), pelo
// domínio sem cookies do YouTube: sem script e sem chave. Sem canal configurado, a página mostra um aviso.

export const canalConfigurado = Boolean(YOUTUBE.canalUrl) && YOUTUBE.videos.length > 0;

export function Player({ videos, titulo }: { videos: VideoCanal[]; titulo: string }) {
  const [primeiro, ...demais] = videos.map((v) => v.id);
  // Ids do YouTube só têm letras, dígitos, "-" e "_": a vírgula vai literal, como na documentação do player.
  const query = demais.length ? `rel=0&playlist=${demais.join(',')}` : 'rel=0';
  return (
    <div className="video-frame">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${primeiro}?${query}`}
        title={titulo}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

// Player da Início: só o primeiro vídeo da amostra.
export function PlayerCanal() {
  const [video] = YOUTUBE.videos;
  return <Player videos={[video]} titulo={`${video.titulo}: vídeo de Cesar Hauer Doetzer no YouTube`} />;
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

  return (
    <>
      <PageHero
        eyebrow="Vídeos"
        title="Educação financeira em vídeo"
        lead="Fundamentos, carteira e comportamento do investidor, no canal do YouTube."
      />
      <Section>
        <div className="videos">
          <Player videos={YOUTUBE.videos} titulo="Vídeos de Cesar Hauer Doetzer no YouTube" />
          <ol className="videos__lista">
            {YOUTUBE.videos.map((v) => (
              <li key={v.id}>
                {v.titulo} <span className="videos__duracao">{v.duracao}</span>
              </li>
            ))}
          </ol>
          <p>
            <a className="btn btn--primary" href={YOUTUBE.canalUrl} target="_blank" rel="noopener noreferrer">
              Ver todos no canal
            </a>{' '}
            <Link to="/lista-de-espera" className="btn btn--ghost">
              Entrar na lista de espera do curso
            </Link>
          </p>
          <p className="disclaimer">Conteúdo educacional. Não constitui recomendação de investimento.</p>
        </div>
      </Section>
    </>
  );
}
