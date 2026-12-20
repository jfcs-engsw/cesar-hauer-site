# Site Cesar Hauer Doetzer

Site de apresentação do Cesar Hauer Doetzer: consultor de valores mobiliários, professor, palestrante e autor. Projeto FESB DNN2 (FSEB-SW/dnn2-consultoria-investimentos#8). Marca CHD v0.1.0 do `fesb-design-system` (ADR-0004).

Endereço definitivo: `https://cesarhauer.com.br` (domínio do Cesar, no Registro.br). Até a troca do DNS, também em `https://cesarhauer.76-13-230-98.sslip.io`. Cópia de avaliação no GitHub Pages (`https://jfcs-engsw.github.io/cesar-hauer-site/`), publicada pelo workflow a cada push na `main`.

## O que tem

| Área | Estado |
|---|---|
| Início, Sobre, Método PARSIFAL, Palestras, Artigos, Contato | Publicado. Textos de bio e método a validar com o Cesar; canais de contato entram em `src/content/site.ts` (`CONTATO`) |
| Vídeos (`/#/videos`) e player na Início | Amostra de 5 vídeos do canal @cesarhauerdoetzer num player só, aprovada pelo Julio e pelo CHD em 30/11/2026 (`YOUTUBE.videos` em `src/content/site.ts`), com os botões para o canal e para a lista de espera; a Início mostra o primeiro. Player sem cookies do YouTube, sem chave de API |
| Livro (`/#/livro`) | Publicado. O botão de compra aparece quando `LIVRO.linkEditora` (`src/content/site.ts`) for preenchido; até lá, aviso "link de compra em breve" |
| Cursos e página do curso Formação de Investidores (`/#/cursos/formacao-de-investidores`) | Um curso, duas modalidades (decisão 73): online, com 12 módulos e 92 aulas e o selo do pilar da tríade (mercado, disciplina, matemática), preço e condições (R$ 557 na pré-venda de 18 a 27/01/2027, R$ 797 cheio, R$ 637 leitor com cupom), acesso em 01/02/2027, garantia de 7 dias e 2 encontros ao vivo; e turma presencial em Curitiba, com o programa de 13 módulos e a lista de espera. Até 18/01/2027, e com a chave `VENDA_FORMACAO_DE_INVESTIDORES.compraLigada` desligada (`src/content/formacaoDeInvestidores.ts`), o botão é o da lista de espera; ligada, leva à compra do produto que a API tem à venda. Cupom na compra: `/#/comprar/formacao-de-investidores-leitor?cupom=CUPOM` |
| Lista de espera (`/#/lista-de-espera`) | Formulário hospedado da Brevo embutido (`LISTA_ESPERA.formUrl`); confirmação em duas etapas e consentimento LGPD na Brevo. Roteiro em `docs/deploy/lista-de-espera-brevo.md` |
| Aula aberta gratuita (`/#/aula-aberta`) | Em preparação (issue #42, A089 do plano DNN2-PT-01): textos marcados [RASCUNHO], data e hora só em `AULA_ABERTA` (`src/content/site.ts`), fora do menu até a aprovação (chave `noMenu`). Formulário com nome, e-mail, os dois consentimentos (texto e versão do aviso) e UTM da sessão para `POST /api/inscricoes` (FSEB-SW/chd-plataforma-api#46); envio desligado (`inscricaoLigada`) até a publicação da API com o evento aberto |
| Política de privacidade, termos de uso e avisos regulatórios (`/#/privacidade`, `/#/termos`, `/#/avisos`) | Texto provisório marcado, aguardando a revisão jurídica. `/#/legal/...` redireciona |
| Área do aluno (`/#/portal`): login por e-mail e senha ou Entrar com Google (o botão aparece quando a API tem o cliente OAuth), primeiro acesso e recuperação por código de 6 dígitos, meus cursos, módulos com progresso em etapas (aulas, quiz de cada módulo e projeto final), aula com player, materiais do curso para download (apostila, planilhas, modelos, com versão e data), quiz por módulo (`/#/portal/curso/:cursoId/quiz/:moduloId`, 4 de 5 conclui, sem bloquear os módulos seguintes), projeto final por autodeclaração na aula 11.2, configurações | Real, servida pela API `chd-plataforma-api` em `/api` (FSEB-SW/dnn2-consultoria-investimentos#17); sem a API, mostra "em implantação". Link só no rodapé enquanto o curso não abre |
| Compra (`/#/comprar/CODIGO`): dados do comprador, Pix ou cartão, aceite dos termos; leva à fatura do Asaas | Real quando a API tem o produto em `CHECKOUT_PRODUTOS` (sandbox até a autorização); fora disso, "compra indisponível". Sem link no site até a oferta ser decidida com o CHD (FSEB-SW/chd-plataforma-api#27) |
| UTM do pedido (`src/lib/utm.ts`) | As UTM vêm antes do `#` (`https://cesarhauer.com.br/?utm_source=brevo&utm_medium=email&utm_campaign=...&utm_content=...#/rota`); o site as lê na entrada, guarda na sessão do navegador (vale o último clique) e envia no `POST /api/checkout`, que as grava no pedido para o funil do painel de vendas. Sem UTM, nada muda |
| Gestão | Saiu do site: é o app próprio `FSEB-SW/chd-painel`. `/#/gestao` leva ao painel quando o build tem `VITE_PAINEL_URL` |

Saíram em 22/11/2026 (issue #12): checkout e agenda simulados, prévia da área do aluno e formulário de contato simulado. Nenhum link do site leva a eles.

## Fica para as próximas etapas

Gateway de pagamento e checkout real (decisão do Cesar em dezembro), agenda de consultoria, vídeos no Bunny Stream, remetente de e-mail do CHD (SPF, DKIM e DMARC), fotos oficiais e textos legais revisados.

## Rodar

```
npm install
npm run dev
npm run build   # tsc estrito + Vite; é a verificação do repositório
```

A área do aluno chama a API em `VITE_API_BASE` (padrão `/api`, mesmo domínio). Em `npm run dev`, o Vite encaminha `/api` para a `chd-plataforma-api` em `http://127.0.0.1:8000`. Nenhum segredo vai para este repositório: a sessão é um cookie HttpOnly emitido pela API, e o formulário da Brevo é um endereço público.

## Publicação na VPS FESB

Container `cesar-hauer-site` (nginx, só em `127.0.0.1:8081`) atrás do Caddy `proxy-fesb` (stack em `~/proxy-fesb` na VPS, HTTPS automático). Para publicar ou atualizar, da máquina do Julio:

```
ssh -i ~/.ssh/sig_deploy root@76.13.230.98 'bash ~/cesar-hauer-site/deploy/vps-deploy.sh'
```

O script é idempotente: atualiza o clone, reconstrói o container e, quando o DNS de `cesarhauer.com.br` e `www` já aponta para a VPS, acrescenta o bloco do domínio ao Caddyfile (certificado automático; `www` redireciona para o apex). Passo a passo do domínio, inclusive a parte do Cesar no Registro.br: `docs/deploy/dominio-cesarhauer-com-br.md`. A publicação conjunta com API e painel (`publicar-chd.sh` da `chd-plataforma-api`) também chama este script.
