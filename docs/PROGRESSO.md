# Progresso da melhoria do site (ACMRB)

Lista para acompanhar o que já foi feito e o que falta, na ordem em que vamos fazendo.
Trabalho feito na branch `branch-oficial`, que é a única branch do projeto (as antigas já estão dentro dela).

Responsável: João Victor Rocha Costa

## Feito

- [x] **Nomes atualizados** — créditos e textos com o nome do João Victor, script de início sem caminho fixo
- [x] **Organização das pastas** — `components`, `hooks`, `services`, `utils`, `constants` e `types` cada um no seu lugar
- [x] **Visual padrão (parcial)** — fonte Inter, cores da marca em tokens do Tailwind, cabeçalho, rodapé, login, área do visitante e agendamento de coleta
- [x] **Botões padronizados** — um só componente de botão em todo o site
- [x] **Alertas com SweetAlert2** — todos os `alert()` e `confirm()` trocados
- [x] **Home nova** — visual todo em Tailwind (sem CSS antigo):
  - [x] Hero com título forte, botões, selos de confiança e faixa de números de impacto
  - [x] Quem somos com foto e cards de valores
  - [x] Operação integrada (públicos, passo a passo e compromissos)
  - [x] Coleta seletiva com calendário por bairro
  - [x] Transparência em números (seção escura com metas)
  - [x] Logística reversa
  - [x] Plataforma institucional (links, documentos e dados oficiais)
  - [x] Notícias, denúncia ambiental, mapa de apoiadores e contato
  - [x] Componentes novos reaproveitáveis: `TituloSecao`, `FaixaCta` e o hook `useAparecer`
- [x] **Telas com visual novo (Tailwind, sem CSS antigo)**: Quem somos, lista de notícias, notícia aberta, Transparência, Parceiros, menu (nav), Associados e Mapa
- [x] **Painel admin (parte 1)**: estrutura do painel (menu lateral, gaveta, topo, barra inferior) e Visão geral + Visão do Mapa, sem `admin-shell.css`, `admin-visao-geral.css` e `admin-visao-mapa.css`
- [x] **Logins separados (parte 1)**: atalho dos 5 cliques removido; login do admin e do ADM DEUS em endereços secretos vindos da env, `/admin/login` dá 404, limite de tentativas e verificação em 2 etapas
- [x] **Segurança já pronta**: RLS ligada em todas as tabelas, chave secreta (service_role) só no servidor, `.env` fora do git (nenhum segredo no histórico), cabeçalhos de segurança (CSP, X-Frame-Options, HSTS...), rotas do painel conferem o token (JWT) e o papel, respostas 429 no login

## Lista mestre (fazer um item por vez, nesta ordem)

Combinado: termina um item, marca aqui com [x] e passa para o próximo.

### Segurança rápida
- [x] 1. **Páginas de erro** — 404 própria em português, `error.tsx` e `global-error.tsx` (mensagem amigável, detalhes só no log, nada de stack trace na tela); respostas da API sem texto cru do banco
- [x] 2. **Segredos na Vercel** *(tarefa do João)* — criar `CRON_SECRET` e `HASH_SECRET` (valores aleatórios longos) em Production e Preview e no `.env.local`; fazer Redeploy (hoje a limpeza diária `/api/cron/limpeza` está desligada). Depois tirar do código o valor reserva fixo do hash
- [x] 3. **Login mais protegido no Supabase** — ligar CAPTCHA (Turnstile) e revisar os limites do Supabase Auth (o bloqueio do site é feito antes do login, mas dá para chamar o Supabase direto)
  - [x] Código pronto: quadrinho "não sou um robô" (Turnstile) no login, cadastro, recuperação, login do painel e troca de senha; liga sozinho com `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
  - [x] *(tarefa do João)* criar o Turnstile, pôr as chaves na Vercel e no Supabase e ajustar os limites — passo a passo em `docs/ACESSOS-E-SEGURANCA.md` (seção 7) — feito: o captcha já funciona no endereço oficial
- [x] 3.1. **Tela de login do usuário nova** *(pedido do João)* — `/login` em 2 colunas no computador (painel verde da marca + cartão do formulário), sem rolagem nenhuma em 1366x768, 1280x800 e 1920x1080; no celular também sem rolagem (360x640 até 412x915), cadastro em 2 passos; abas, ícones, mostrar senha e foco acessível
- [x] 3.2. **Tela de login do painel (admin e ADM DEUS) nova** *(pedido do João)* — mesmo padrão do `/login`: 2 colunas no computador (painel verde com os itens de segurança + cartão), cartão compacto no celular/tablet e tela do código de 2 etapas no mesmo estilo; sem rolagem (vertical nem horizontal) em 360x640, 390x844, 412x915, 768x1024, 1024x768, 1280x720, 1366x768 e 1440x900, com o captcha aparecendo e também com a mensagem de erro do captcha
- [x] 4. **Revisão do banco** — regras (RLS) e permissões revisadas; correções em `supabase/migrations/20261124100000_revisao_rls.sql` (views públicas só leitura — antes dava para apagar apoiadores pela view —, anon sem escrita nem leitura de dados pessoais, funções com search_path fixo). Diagnóstico em `supabase/diagnosticos/revisao_rls.sql`
  - [x] *(tarefa do João)* colar e rodar `supabase/migrations/20261124100000_revisao_rls.sql` no SQL Editor; o resultado tem que ser "tudo certo" — rodado em 24/11, deu "tudo certo"
  - [x] conferido no site real: apagar pelas views agora dá "permissão negada", páginas públicas (home, parceiros, notícias, calendário) continuam mostrando os dados

### Front (visual e componentes)
- [x] 5. **Admin: notícias** — lista e editor refeitos só com Tailwind (cartões de números com ícone, filtros num cartão, lista com miniatura e botões de ação, editor em blocos com rodapé fixo); `admin-noticias.css` apagado. Todas as funções continuam iguais
- [x] 6. **Admin: apoiadores e logística reversa** — as duas telas refeitas só com Tailwind no padrão do painel de notícias (topo com botão de novo, cartões de números, filtros num cartão, lista com logo e selos coloridos, botões só com ícone no celular, esqueleto ao carregar, estados vazio/erro/sem permissão, formulário em blocos na gaveta com rodapé fixo); `admin-apoiadores.css` apagado (classes em `components/admin/apoiadores/estilos.ts`). Mesmas funções e gravação só nas tabelas (nunca nas views públicas). Sem rolagem lateral de 360 a 1366 px
- [x] 7. **Admin: coletas e calendário** — as duas telas refeitas só com Tailwind no padrão de notícias/apoiadores (topo com botão, cartões de números — nas coletas eles filtram pelo status —, abas e filtros num cartão, lista com selos coloridos de status, botões só com ícone no celular, esqueleto ao carregar, estados vazio/erro/sem permissão). O detalhe da coleta e o formulário do calendário abrem na gaveta com cabeçalho e rodapé fixos. `admin-coletas.css` e `admin-calendario.css` apagados. Mesmas funções (enviado→recebido ao abrir, status/data/janela, foto privada por link assinado, chat, mapa, rota do dia). Sem rolagem lateral de 360 a 1366 px
- [x] 8. **Admin: mensagens** — tela refeita só com Tailwind no padrão dos itens 5-7 (topo com botão de atualizar, cartões de números que filtram — conversas, não lidas, aguardando resposta, respondidas —, busca e filtro num cartão, lista com selos lida/não lida/aguardando/respondida, botões só com ícone no celular, esqueleto ao carregar, estados vazio/erro/sem permissão). A conversa abre na gaveta com cabeçalho e rodapé fixos (contato, WhatsApp, ligar, e-mail e o chat). `admin-mensagens.css` apagado. Mesmas funções (tempo real, atualização automática, marcar como lida ao abrir) e mesma regra do banco (só admin ativo). Sem rolagem lateral de 360 a 1366 px
- [x] 9. **Admin: visitantes (ADM DEUS)** — tela refeita só com Tailwind no padrão dos itens 5-8 e com mais informações: aba nova **Visão geral** (cadastrados ativos/inativos, online agora, novos hoje/7/30 dias, quem pediu coleta, quem usa o chat, logins em 30 dias, gráfico de cadastros e logins por dia, top cidades, bairros, aparelhos/navegadores e páginas mais vistas). **Cadastrados** em cartões com selos (ativo/inativo, online, novo, coletas, mensagens novas no chat), e-mail e telefone mascarados na lista, busca e filtros num cartão, botões só com ícone no celular, esqueleto, estados vazio/erro/sem permissão. Detalhe e novo visitante na gaveta com cabeçalho e rodapé fixos; aba nova **Histórico** (pedidos de coleta, últimas mensagens, logins e visitas). Mesmas funções (editar, ativar/desativar, expulsar, redefinir senha, excluir, aparelhos) pela rota /api/admin/visitantes. `admin-visitantes.css`, `admin-visitante-detalhe.css` e `admin-visitante-novo.css` apagados (o pouco que as abas de acessos/aparelhos ainda usam foi para os CSS delas, que somem no item 10). Sem rolagem lateral de 360 a 1366 px
- [x] 10. **Admin: acessos e aparelhos (ADM DEUS)** — abas Tempo real, Acessos, Visitas, Aparelhos e Segurança refeitas só com Tailwind no padrão dos itens 5-9 (cartões de números com ícone, filtros e períodos em chips, filtros num cartão, gráfico por dia e rankings em blocos, tabelas que viram cartões no celular com o nome de cada campo, selos coloridos de situação, faixa vermelha/âmbar nos aparelhos bloqueados/suspensos). Gaveta do aparelho e janela de bloquear/suspender/expulsar no mesmo estilo. `admin-acessos.css` e `admin-aparelhos.css` apagados (classes em `components/admin/acessos/estilos.ts`); do painel só sobrou o `admin-geo.css` (mapa, fora deste item). Mesmas funções e mesmas regras do banco (só ADM DEUS)
- [x] 11. ~~**Denúncias** — tirar a seção "em breve" de Denúncias do painel; no site fica só o link para a denúncia ambiental da prefeitura/AMAB (já existe na home)~~ — **PULADO** (João: não precisa)
- [x] 12. **Componentes que faltam** — `Tooltip` (`components/ui/Tooltip.tsx`: balão ao passar o mouse, focar pelo teclado ou tocar; automático em todo botão/link só com ícone que tem aria-label, ou com `data-dica`/`<Tooltip>`; sempre dentro da tela). Toast único (`components/ui/Toast.tsx`, `<Avisos />` no layout): mesmo canto e mesmo visual no site todo para sucesso/erro/atenção/info; o `avisar()` virou toast (sem caixa com OK) e as telas do painel usam o mesmo; SweetAlert2 ficou só para confirmações (`confirmar`/`ConfirmDialog`). Esqueletos (`components/ui/Esqueleto.tsx`) no lugar do "carregando" em Quem somos (diretoria e parceiros), Calendário por bairro, Meus pedidos de coleta e no carregamento da home
- [x] 12.1. **Visual geral do admin** *(pedido do João)* — sem trocar de framework (Next.js já faz as rotas; Vite quebraria o middleware da rota secreta, o SSR e a Vercel). Barra lateral verde com grupos, item aberto em destaque (pílula branca), busca "Buscar seção…" e cartão do usuário com papel e Sair; recolhida mostra só ícones com balão (Tooltip). Gaveta no celular/tablet com busca e usuário. Cabeçalho fixo com caminho "Painel › Grupo", título, busca de seção (pílula no computador, ícone no celular), sino com mensagens não lidas, Ver site e menu do usuário com selo do papel (ADM DEUS dourado). Janela nova **Ir para…** (Ctrl+K / ⌘K, setas e Enter, busca sem acento). Troca de seção com fade. O CSS solto `.admin-shell` do globals.css virou classes Tailwind no `AdminContainer`. Testado em 390x844 e 1366x768
- [x] 13. **Página "Para empresas"** — `/para-empresas` (no menu Parceiros e no rodapé): como ajudar (doar recicláveis, agendar coleta, virar parceira), benefícios (selo em breve, destaque em Parceiros, responsabilidade ambiental, logística reversa), como funciona em 4 passos e botões de WhatsApp/e-mail com os contatos de `constants/contato.ts` (sem formulário de cotação)
- [x] 14. **Selo de parceiro** — página em desenvolvimento (selo real depois): `/selo-parceiro` no menu Parceiros (ao lado de Para empresas) e no rodapé. Texto explicativo (emissão pela associação, vínculo com a AMAB), prévia do selo marcada como exemplo, e contato por WhatsApp e e-mail. Sem geração de certificado em PDF por enquanto
- [ ] 15. **Rastreio da coleta** — quem pediu a coleta acompanha: solicitada → confirmada → a caminho → concluída
- [ ] 16. **Projetos e campanhas** — página `/projetos` de verdade (hoje é "em breve") e a seção Projetos do painel
- [x] 17. **Mapa de pontos de entrega** — locais onde a população pode deixar recicláveis. Categoria nova "Ponto de entrega" em Apoiadores (marcador vermelho e maior no mapa, popup com endereço e "como chegar"). SQL: `supabase/migrations/20261124110000_ponto_entrega.sql` (cria a categoria e o ponto "CMR – Ponto de entrega ACMRB", próximo ao CMTR/antigo lixão, sem coordenadas — marcar o local pelo painel)
- [x] 18. ~~**Doações** — página "em desenvolvimento" com contato dos associados e e-mail (Pix fica para depois)~~ — **PULADO** (João: não vamos fazer)
- [ ] 19. **Catálogo de materiais (só preparar)** — o catálogo com estoque já existe no app do celular; deixar a rota e os tipos prontos para ligar quando os bancos forem unificados
- [x] 20. **Acabamento** — PWA: `src/app/manifest.ts` (nome ACMRB, ícones 192/512 e maskable), service worker `public/sw.js` (só arquivos estáticos e `offline.html`; nunca cacheia `/api`, Supabase, login, painel ou páginas da conta), página `/offline` (noindex, fora do sitemap) e botão discreto “Instalar app” (e dica no iPhone). Imagens: fotos públicas com `next/image` (fotos enviadas pelo usuário em prévia/blob, o mapa Leaflet e a lupa da galeria continuam em `<img>`), `remotePatterns` do Supabase no `next.config.js`, e as fotos grandes de `public/images` compactadas (mesmo nome `.jpg`). SEO já existente (tags, JSON-LD, sitemap, robots e verificação do Google) foi mantido; metadados completos em `/em-breve` e `/privacidade`; `/selo-parceiro` já estava no sitemap. O 404 e o `themeColor` / `apple-icon` já existiam

### Back (servidor e banco)
- [x] 21. **Validação dos formulários e no servidor** — React Hook Form + `zod` (`src/lib/validacoes.ts`, mensagens em português). Formulários: login/cadastro/recuperar e redefinir senha do visitante, Minha conta, Segurança da conta (trocar e-mail e código MFA), contato, agendar coleta (validação por etapa + resumo), mensagens (texto aparado, máx. 2000) e login do admin (inclui o código MFA). Erros em vermelho abaixo de cada campo (`aria-invalid`); botão de envio desabilitado enquanto envia. No servidor, `zod` nas rotas `/api` que recebem esses dados de formulário (`/api/admin/conta/email`, `/api/admin/administradores` e `/api/admin/visitantes` criar/editar). As demais rotas (cron, analytics, geocodificar, dispositivo etc.) não foram reescritas porque não recebem esses campos. Captcha, Supabase e o fluxo MFA continuam iguais. A rota secreta do admin não foi alterada
- [x] 22. **Limite por usuário** — além do limite por rede, as rotas sensíveis também limitam por conta logada (`limitarRota` + `/api/seguranca/limite`). Reaproveita `rate_limit_hit` / `login_tentativas`. Vale para login, cadastro, recuperação, APIs do painel, CNPJ, geocodificar, contato, chat, mensagens de coleta e pedidos de coleta. Resposta 429 com “muitas tentativas, tente de novo em X segundos”. Uso normal não é travado. SQL extra (gatilhos no banco): `supabase/migrations/20261130120000_limite_por_usuario.sql`
- [x] 23. **Contas separadas no banco e MFA** — papéis visitante / admin / deus (funções `papel_da_sessao` e `is_visitante` na migration `20261130130000_papeis_da_sessao.sql`). O app autenticador passou a ser obrigatório para admin e superiores ao entrar no painel: se ainda não cadastrou, a tela guia o QR e o código (não trava a conta). Visitantes continuam opcionais. Nas contas do painel não dá para desligar o MFA. O MFA não é exigido no RLS, para ninguém ficar sem caminho de cadastro
- Correção (confirmação do autenticador): o botão “Confirmar e entrar no painel” não saía da tela do QR e não mostrava erro. Causa: `zodResolver(esquemaCodigoMfa)` recebia o objeto do formulário `{ codigo }`, mas o esquema era só `z.string()`, então a validação falhava em silêncio (`Expected string, received object`) e o `handleSubmit` não chamava a confirmação. O esquema passou a ser `z.object({ codigo })`; a confirmação agora faz `challenge` + `verify` com o `factorId` do enroll e o `challengeId`, mostra o erro do Supabase em português, deixa o botão em “carregando” e, se der certo, renova a sessão e confere AAL2 antes de abrir o painel.
- Correção (logout do painel): ao sair (menu, Minha conta, expiração da sessão), o admin volta ao login secreto via `/api/pwa/voltar-login-admin` (o endereço vem da env no servidor, não do pacote JS). Quem abre `/admin` sem sessão continua indo à home, para não expor o endereço. O login do visitante no site público não mudou.
- Visual do login do painel no celular: logo ACMRB/Reciclaê, fundo em degradê verde, cartão arredondado, ícone de cadeado e campos com 16px (sem zoom no iPhone). O mesmo cuidado foi aplicado à tela do autenticador (`MfaPortao`).
- PWA do painel: o manifesto passa a usar URLs absolutas de `start_url` e `scope` (a origem do site), `display: standalone` e `display_override`, `id` estável e ícones maskable 192/512. Assim o `/admin` permanece no mesmo escopo e não abre a barra do navegador. Quem já tinha o ícone na tela inicial precisa apagar e instalar de novo a partir do login secreto.
- Correção (PWA do painel no iPhone): o Next 15 só emitia `mobile-web-app-capable` (sem o prefixo `apple-`, que o Safari usa). O HTML do `/admin` caía no manifesto público (`start_url` `/`). O manifesto do painel passou para `/manifest-painel.webmanifest` (raiz, sem query; `start_url` e `scope` relativos; também aceita cookie ou referer). Inclui `apple-mobile-web-app-capable`, `viewport-fit=cover` e `manifest-src 'self'`. Depois do deploy, apagar o ícone, limpar os dados do site no Safari e instalar de novo pelo login secreto, com “Abrir como App da Web” ligado.
- [x] 24. **LGPD** — política em `/privacidade` atualizada (dados reais coletados, direitos, contato reciclae25@gmail.com). Consentimento com caixa de seleção no cadastro, ligada à política. Em `/minha-conta`: “Baixar meus dados” e “Excluir minha conta” (confirmação SweetAlert2 + senha; rotas `/api/conta/dados` e `/api/conta/excluir` usam a chave do servidor, que não vai ao cliente). E-mail e telefone mascarados na lista de mensagens do painel (visitantes já estavam). CPF **não é obrigatório** e não foi acrescentado no cadastro (fica para depois; o esquema opcional já existe em `validacoes.ts`). SQL: `supabase/migrations/20261130140000_lgpd_consentimento.sql`
- [ ] 25. **Testes** — Vitest (funções e rotas: 400, 401, 403, 429) e Cypress (login, agendar coleta, painel)
- [ ] 26. **GitHub Actions** — a cada push roda tipos, lint, testes e build

### App do celular (mesmo banco)
- [ ] 27. **API v1 + Swagger** — rotas `/api/v1` documentadas em `/api-docs` e tipos do banco gerados (`supabase gen types`)
- [ ] 28. **Preparar o app** — CORS com a lista de origens do app, deep links (redefinir senha, abrir coleta), notificações push e unificação dos bancos (liga o catálogo do item 19)

### Final
- [ ] 29. **Teste de ataque leve (pentest)** — OWASP ZAP no preview, tentar ver dado de outra conta (IDOR), conferir 429 e a RLS com duas contas

### Fora da lista (decidido não fazer agora)
Formulário de cotação no painel, painel de impacto, área do catador e kit de imprensa. Denúncias com foto/mapa: não, fica só o link da AMAB.

## Novas bibliotecas (aprovadas pelo João)

Em ordem de prioridade:

- [x] **Vercel Analytics + Speed Insights** — `<Analytics />` e `<SpeedInsights />` no layout principal (precisa ligar no painel da Vercel)
- [x] **Sonner** — os avisos rápidos (toast) do site agora são do Sonner; o jeito de usar (`aviso()`, `useToast()`, `avisar()`) continua o mesmo
- [x] **Sentry** — código pronto, falta o DSN do João (`NEXT_PUBLIC_SENTRY_DSN` na Vercel). Avisa quando der erro no site em produção; sem a variável fica desligado. Versão mínima: sem source maps e sem token
- [x] **React Hook Form + zod** — `@hookform/resolvers` instalado (react-hook-form e zod já estavam no projeto). Esquemas em `src/lib/validacoes.ts` e formulários migrados no item 21
- [x] **TanStack Query no admin (e listas do visitante)** — `@tanstack/react-query` com `QueryClientProvider` no layout (`staleTime` 30s, `retry` 1, `refetchOnWindowFocus` false). Listas migradas: notícias, apoiadores, coletas do painel, calendário, mensagens (lista de conversas; o tempo real só invalida o cache), visitantes (visão geral e cadastrados), associados e minhas coletas. Depois de criar/editar/excluir a lista atualiza sozinha. O chat (mensagens dentro da conversa) ficou no carregamento antigo, para não arriscar o tempo real e o envio otimista
- [x] **Recharts no painel de visitantes** — gráfico de cadastros/logins dos 30 dias e os tops (cidades, bairros, aparelhos, páginas) em barras do Recharts, com balão dos números ao passar o mouse/tocar
- [x] **Leaflet** — o mapa do site já era Leaflet com OpenStreetMap (grátis, sem chave), carregado só no navegador, com popups e marcadores próprios (sem ícone quebrado) e liberado na CSP; o react-leaflet não foi necessário. Falta só o item 17 (cadastrar os pontos de entrega)
- [x] **Framer Motion nas páginas públicas** — seções e cartões já entravam com fade/subida; agora também a troca de página (`app/template.tsx`) e reducedMotion "user" para quem pede menos movimento
- [x] **jsPDF: certificado/selo de parceiro** (item 14) — página `/selo-parceiro` em desenvolvimento (prévia do selo + contato). O certificado em PDF de verdade e o jsPDF ficam para depois; a biblioteca não foi instalada
- [ ] **Capacitor: app de celular** (item 28, no fim)

Ficam para depois: **next-intl** (site em outra língua) e **Resend** (envio de e-mails).

## Observações

- **Regra de testes de tela (a partir do item 10):** layout responsivo para todos os aparelhos, mas o teste de rolagem lateral é feito só em **celular 390x844** e **computador 1366x768**, com um único `tsc` + `next build` numa cópia limpa em /tmp.

- O projeto usa Next.js: as rotas são as pastas de `src/app`, por isso não usamos o react-router-dom.
- O banco é o Supabase (PostgreSQL gerenciado), que já faz hash de senha e JWT no login.
- Estilo: só **Tailwind** (com os tokens de `globals.css`). Não usamos Bootstrap nem PrimeCSS de propósito: misturar bibliotecas de CSS deixa o site mais pesado e com estilos brigando, e o Tailwind já faz tudo isso.
- Back-end: as rotas `src/app/api` do Next já são o servidor (Node.js), por isso não usamos Express.
- Login: o Supabase Auth gera o JWT; as rotas conferem o token no servidor e o banco usa `auth.uid()` na RLS.
- Contraste de texto (pedido do João): hierarquia mais forte em /para-empresas (Como ajudar e Como funciona; números do passo sem duplicar; ponto final do passo 4) e em /selo-parceiro (seção “O que estamos preparando” em cartão claro, com frases em destaque). Auditoria: fundos escuros com texto mais claro (home, login, projetos, rodapé, menu); o modo escuro automático do sistema foi desligado no layout porque pintava o fundo de preto e deixava o texto cinza. O rodapé e as faixas verdes escuras continuam escuros, com letra clara.
- Atualizar este arquivo a cada tarefa concluída.
