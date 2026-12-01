# Revisão defensiva de segurança (item 29)

Revisão feita na branch `seguranca-revisao`, a partir da `branch-oficial`.  
Objetivo: achar pontos fracos no **nosso** site e **corrigir** o que for seguro corrigir.  
Não há exploits, provas de conceito de ataque, payloads nem roteiros de exploração neste documento.

A `branch-oficial` e o site em produção **não mudam** até o João revisar esta branch e fazer o merge (ou um pull request) depois.

Nada deste texto contém segredos (chave do servidor, HASH_SECRET, CRON_SECRET, slug de login, DSN do Sentry ou senhas).

## Como foi revista

Leitura do código nas áreas combinadas: cabeçalhos e CSP, migrations/RLS, autenticação e MFA, cookies, limite de uso, uploads, validação, rotas `/api` (públicas e do painel), vazamento de erro, checagem de dono do dado, segredos no cliente, robots/noindex e PWA.

Não foi rodado scanner ofensivo nem teste contra o site publicado.

## Achados corrigidos nesta branch

### 1. Cookie de sessão do painel com valor previsível — **média**

**Onde:** o cookie httpOnly da sessão do painel era gravado com um valor fixo e simples, depois do `/api/admin/verificar`. O middleware e a página `/api-docs` só conferiam esse valor.

**Risco:** alguém poderia criar o mesmo cookie no próprio navegador e, sem estar logado de verdade, passar da trava da documentação da API e da reescrita do caminho do login do painel. A tela do painel ainda pede a sessão do Supabase, mas a documentação deixava de ficar escondida.

**Correção:** quando `HASH_SECRET` está configurado (como já deveria estar na Vercel), o cookie passa a ser uma assinatura HMAC, conferida de forma constante no tempo. O valor antigo deixa de ser aceito. Sem `HASH_SECRET`, o comportamento antigo permanece e um aviso vai para o log — neste caso o João precisa criar a variável e fazer um novo deploy depois do merge.

**O que o João vai notar:** depois do merge, é preciso **sair e entrar de novo no painel** (o cookie antigo deixa de valer).

### 2. Rotas `/api/admin` aceitavam sessão só com a senha (sem o autenticador) — **alta**

**Onde:** `autorizar()` em `src/lib/supabaseServidor.ts`, usada pelas rotas do painel (visitantes, dispositivos, administradores, segurança, e-mail da conta).

**Risco:** depois do login com senha, a sessão ainda está no primeiro nível. O portão de MFA existe na tela, mas as rotas da API não conferiam isso. Um token dessa fase poderia chamar as rotas do painel sem o código do autenticador.

**Correção:** as rotas do painel passam a recusar sessão que ainda está no primeiro nível, com a mensagem “Confirme o código do autenticador para continuar.” A rota de conferência do login (`/api/admin/verificar`) continua aceitando essa fase, porque ela roda **antes** do código do autenticador — senão ninguém consegue entrar.

### 3. Papel “deus” liberado por um e-mail fixo no código — **média**

**Onde:** `src/contexts/AuthContext.tsx`.

**Risco:** o painel no navegador tratava como ADM DEUS quem estivesse na tabela `admins` e tivesse um e-mail gravado no código, mesmo que o papel no banco fosse só `admin`. A RLS do banco continua sendo a trava verdadeira, mas a interface podia mostrar ações a mais.

**Correção:** o selo e as permissões da tela seguem só o papel `deus` gravado no banco. O e-mail fixo foi removido.

### 4. Redirecionamento confiava no host encaminhado — **média**

**Onde:** `origemDaRequisicao()` em `src/lib/manifestoPainelResposta.ts`, usada no manifesto do painel e na volta ao login.

**Risco:** o endereço de redirecionamento podia seguir um cabeçalho de host encaminhado que não é do nosso site.

**Correção:** o host encaminhado só é usado se estiver na lista de hosts conhecidos (endereço oficial, URL da Vercel e o host da própria requisição). Caso contrário, usa-se o host real da requisição. O protocolo em produção fica em HTTPS.

### 5. Busca de endereço (`/api/geocodificar`) era pública — **média**

**Onde:** `src/app/api/geocodificar/route.ts`. A tela de agendar coleta e o painel já só chamam isso com a pessoa logada, mas a rota em si não exigia sessão.

**Risco:** qualquer um podia usar a rota como atalho para os serviços de mapa, até o limite de uso.

**Correção:** a rota exige token da sessão (visitante ou admin). Sem login responde 401. O cliente passa o token no cabeçalho. O limite de uso continua.

### 6. Foto de coleta e logo — **baixa / média**

**Onde:** `enviarFoto` em `src/services/coletas.ts` e `enviarLogo` em `src/services/apoiadoresAdmin.ts`.

**Risco:** o caminho da foto no Storage usava o `userId` recebido pela função (o banco já impede pasta de outra pessoa). Logo aceitava SVG, formato que em alguns casos carrega script se a pessoa abrir o arquivo direto (no site a logo vai como imagem, o que reduz o risco).

**Correção:** a foto só sobe se o id for o da pessoa logada na sessão. Logo nova aceita só PNG, JPG ou WEBP (sem SVG).

### 7. Cabeçalhos e noindex de áreas privadas — **baixa**

**Onde:** `next.config.js`. O middleware já punha `X-Robots-Tag` nos logins secretos; `/admin`, `/login`, conta e `/api-docs` dependiam mais do metadata da página.

**Correção:** nas páginas privadas foram acrescentados `X-Robots-Tag: noindex, nofollow` e `Cache-Control: private, no-store`. Em todas as respostas entram também `Cross-Origin-Opener-Policy: same-origin-allow-popups` e `X-Permitted-Cross-Domain-Policies: none`. A CSP **não** foi afrouxada.

### 8. Mensagem de erro da chave do servidor nas rotas do painel — **baixa**

**Onde:** `autorizar()` devolvia um texto longo se a chave do servidor estivesse faltando.

**Correção:** o detalhe vai só para o log do servidor; o cliente recebe uma frase genérica.

## O que foi olhado e já estava em bom estado (sem correção agora)

- **CSP e demais cabeçalhos** (frame-ancestors, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, poweredByHeader desligado). A CSP ainda usa `'unsafe-inline'` por causa do Next.js — trocar por nonce é melhoria futura e mexeria em todas as páginas.
- **RLS e as migrations** (incluindo a revisão de novembro/2026): visitante só vê e altera o que é dele nas coletas; leitura pública só do que é publicado; escrita de notícias/projetos/apoiadores restrita a admin. Não foi concedido acesso a mais ninguém. Não rodei SQL no banco de produção.
- **Login, captcha, limite de tentativas, MFA na tela do painel** (o buraco era a API, item 2).
- **Cookies do painel** já eram httpOnly, Secure em produção e SameSite=lax (faltava o valor ser imprevisível — item 1).
- **Limite de uso** nas rotas de CNPJ, login, conta, coletas e mensagens.
- **Validação** com zod nos formulários e tamanho/tipo nas imagens de notícias e projetos.
- **Cron de limpeza** com comparação em tempo constante do segredo, sem imprimir o valor.
- **Documentação da API** já era 404 para quem não é admin, sem rotas internas no OpenAPI.
- **robots.txt** não lista o caminho secreto de login (de propósito).
- **Json-LD** escapa `<` para não fechar a tag script.

## Riscos que ficam (para o João saber)

- **`HASH_SECRET` é importante.** Se ele não estiver na Vercel, o cookie do painel continua no modo antigo e o hash da rede pode cair no reserva (a chave do servidor). Confira se a variável existe em Production e Preview.
- **CSP com `'unsafe-inline'`** é o compromisso atual com o Next.js; não afrouxamos, mas também não apertamos com nonce nesta revisão.
- **`img-src https:`** aceita imagem de qualquer site HTTPS (precisa para os mapas). É um risco baixo e conhecido.
- **A rota pública de CNPJ** continua sem login, só com limite de uso — é consulta a dado aberto, mas pode ser usada em excesso (o 429 já existe).
- **O cookie do aparelho** não é httpOnly de propósito (o navegador precisa do mesmo id nas estatísticas). Ele não libera o painel.
- CORS, deep links, push e unificação dos bancos (parte antiga do item 28) continuam para depois.

## Como o João aplica isto

1. Revise esta branch (`seguranca-revisao`) e o que mudou no código.
2. Confira se `HASH_SECRET` está definido na Vercel (Production e Preview).
3. Abra um pull request para `branch-oficial` (ou faça o merge quando estiver de acordo).
4. Depois do deploy, **saia e entre de novo no painel**.
5. Teste: login do painel + código do autenticador, agendar coleta (busca de endereço no mapa), enviar logo de apoiador, abrir `/api-docs` só logado no painel.

A oficial e o site no ar **não mudam** enquanto este merge não for feito.
