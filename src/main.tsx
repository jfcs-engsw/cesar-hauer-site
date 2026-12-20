import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import './marca-chd/tokens.css';
import './styles.css';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import { Contato, Cursos, Livro, Metodo, NotFound, Palestras, Sobre } from './pages/Institucional';
import Videos from './pages/Videos';
import Materiais from './pages/Materiais';
import { Avisos, Privacidade, Termos } from './pages/Legais';
import { CursoFormacaoDeInvestidores } from './pages/CursoFormacaoDeInvestidores';
import { Comprar } from './pages/Comprar';
import ListaDeEspera from './pages/ListaDeEspera';
import AulaAberta from './pages/AulaAberta';
import { PortalAula, PortalCurso, PortalHome, PortalQuiz } from './pages/Portal';
import { Consultoria } from './pages/Consultoria';
import PainelRedirect from './pages/PainelRedirect';
import Configuracoes from './pages/Configuracoes';
import { capturarUtm } from './lib/utm';

// Endereços antigos /legal/... continuam funcionando (QR codes e links já distribuídos).
function LegalAntigo() {
  const { page = '' } = useParams();
  const destino: Record<string, string> = { avisos: '/avisos', privacidade: '/privacidade', termos: '/termos' };
  return destino[page] ? <Navigate to={destino[page]} replace /> : <NotFound />;
}

// UTM antes do #: lidas uma vez, na entrada do site, antes de qualquer rota.
capturarUtm();

// HashRouter: o nginx do container e o GitHub Pages não reescrevem rotas. Rotas limpas ficam para depois.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route path="gestao/*" element={<PainelRedirect />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="sobre" element={<Sobre />} />
          <Route path="metodo" element={<Metodo />} />
          <Route path="livro" element={<Livro />} />
          <Route path="palestras" element={<Palestras />} />
          <Route path="cursos" element={<Cursos />} />
          <Route path="cursos/:slug" element={<CursoFormacaoDeInvestidores />} />
          <Route path="comprar/:produto" element={<Comprar />} />
          <Route path="lista-de-espera" element={<ListaDeEspera />} />
          {/* Aula aberta (issue #42): fora do menu até a aprovação (AULA_ABERTA.noMenu), só por link direto. */}
          <Route path="aula-aberta" element={<AulaAberta />} />
          <Route path="portal" element={<PortalHome />} />
          <Route path="portal/configuracoes" element={<Configuracoes />} />
          <Route path="portal/curso/:cursoId" element={<PortalCurso />} />
          <Route path="portal/curso/:cursoId/aula/:aulaId" element={<PortalAula />} />
          <Route path="portal/curso/:cursoId/quiz/:moduloId" element={<PortalQuiz />} />
          <Route path="consultoria" element={<Consultoria />} />
          <Route path="videos" element={<Videos />} />
          <Route path="materiais" element={<Materiais />} />
          {/* A seção de artigos saiu em 25/11/2026 (o CHD não tem artigos publicados): endereços antigos vão para Vídeos. */}
          <Route path="blog/*" element={<Navigate to="/videos" replace />} />
          <Route path="contato" element={<Contato />} />
          <Route path="privacidade" element={<Privacidade />} />
          <Route path="termos" element={<Termos />} />
          <Route path="avisos" element={<Avisos />} />
          <Route path="legal/:page" element={<LegalAntigo />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  </StrictMode>,
);
