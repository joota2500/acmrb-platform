# Documentação da ACMRB Platform

Índice dos guias em `docs/`:

- [Como rodar o projeto](COMO-RODAR.md) — instalar o Node, `.env.local` e `npm run dev`
- [Estrutura de pastas](ESTRUTURA.md)
- [Progresso das melhorias](PROGRESSO.md)
- [Acessos e segurança](ACESSOS-E-SEGURANCA.md)
- [Revisão defensiva de segurança](SEGURANCA-REVISAO.md) — achados e correções da branch `seguranca-revisao`
- [App de celular (Capacitor)](APP-CELULAR.md) — como gerar o APK/AAB e o app iOS
- Documentação da API (OpenAPI): no site, depois de entrar no painel, abra `/api-docs` (não é pública; quem não está logado como admin vê 404)

O banco (Supabase) está explicado em `supabase/README.md`.

## Como rodar os testes

Os testes automáticos **não pedem login**, não usam o painel secreto e não precisam das chaves reais (o Vitest não fala com o banco).

### Testes de funções (Vitest)

Na raiz do projeto:

```bash
npm test
```

Isso roda os testes de `tests/unit/` (validações, máscaras, formatadores, helpers e respostas 400/401/403/429 de algumas rotas, com as dependências simuladas).

Para rodar de novo ao salvar um arquivo:

```bash
npm run test:watch
```

### Testes no navegador (Cypress)

Primeiro ligue o site em um terminal:

```bash
npm run dev
```

Em outro terminal:

```bash
npm run test:e2e
```

São poucos testes do site público: a home abre, o menu leva à transparência, o formulário de contato mostra os erros de validação, e um endereço inexistente cai na página 404.

Para abrir a janela do Cypress (escolher o teste e ver o navegador):

```bash
npm run test:e2e:open
```

### Checagem de tipos

```bash
npm run typecheck
```

(`npm run lint` faz a mesma checagem, porque o projeto usa o TypeScript como lint.)

## Como ver o resultado no GitHub

A cada push (e em pull request) para a branch `branch-oficial`, o GitHub roda o fluxo em `.github/workflows/ci.yml`: tipos, Vitest, build e Cypress.

1. Abra o repositório no GitHub: [joota2500/acmrb-platform](https://github.com/joota2500/acmrb-platform).
2. Clique na aba **Actions** (no menu de cima, ao lado de Issues e Pull requests).
3. Clique na execução mais recente (o nome do fluxo é **CI**, e cada commit aparece na lista).
4. Entre no job **Tipos, testes e build** para ver se cada passo ficou verde.

As variáveis usadas nesse fluxo são **falsas**, só para o build não quebrar. Elas não são as chaves da Vercel nem o endereço de login do painel.
