// UTM do pedido (issue #38; doc 42 do dnn2, seção 9, item 2). O site usa HashRouter: as UTM vêm na query antes do #
// (https://cesarhauer.com.br/?utm_source=brevo&utm_content=P1#/cursos/formacao-de-investidores), e nenhuma rota as
// enxerga. Na entrada do site, elas vão para a sessão do navegador (último clique vale) e seguem no POST /api/checkout.
// Nada de dado pessoal: só os cinco campos UTM, até 100 caracteres.

const CHAVE = 'chd_utm';
const CAMPOS = ['source', 'medium', 'campaign', 'content', 'term'] as const;

export type Utm = Partial<Record<(typeof CAMPOS)[number], string>>;

export function capturarUtm(busca: string = window.location.search): void {
  try {
    const q = new URLSearchParams(busca);
    const utm: Utm = {};
    for (const c of CAMPOS) {
      const v = (q.get(`utm_${c}`) ?? '').trim().slice(0, 100);
      if (v) utm[c] = v;
    }
    if (Object.keys(utm).length) sessionStorage.setItem(CHAVE, JSON.stringify(utm));
  } catch {
    // Sessão indisponível (modo privado restrito): segue sem UTM.
  }
}

export function lerUtm(): Utm | undefined {
  try {
    const dados = JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null');
    return dados && typeof dados === 'object' ? (dados as Utm) : undefined;
  } catch {
    return undefined;
  }
}
