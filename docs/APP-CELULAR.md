# App de celular da ACMRB (Capacitor)

O site roda no servidor (Next.js + rotas `/api`). O aplicativo **não** é uma cópia estática da pasta do build: ele abre o site publicado dentro de um WebView, no endereço:

`https://acmrb-platform.vercel.app`

Se no futuro o domínio oficial mudar, altere `server.url` em `capacitor.config.ts` e rode de novo o `npm run cap:sync`.

Identificação do app:

- **appId:** `br.org.acmrb.app`
- **appName:** `ACMRB`

Ícone e tela de abertura (provisórios) estão em `resources/`, feitos a partir da logo já usada no site (`public/icons/icon-512.png`). No Android Studio / Xcode dá para trocar por versões maiores depois.

Este guia **não** troca o jeito de o site funcionar no navegador, no PWA do painel nem no middleware.

## O que já está no repositório

- Pacotes: `@capacitor/core`, `@capacitor/cli`, `@capacitor/android` e `@capacitor/ios` (devDependencies)
- `capacitor.config.ts`
- `resources/icon.png` e `resources/splash.png`
- Scripts no `package.json` (abaixo)

As pastas `android/` e `ios/` **não vão no git** (são grandes e cada um gera no próprio computador). Elas também estão fora do `tsc` e do build do Next, para não quebrar a CI.

## O que o João precisa instalar no computador

1. Node.js (o mesmo já usado no site) e as dependências: `npm ci` ou `npm install`
2. **Android (APK / AAB):**
   - [Android Studio](https://developer.android.com/studio)
   - JDK 21 (o Android Studio costuma trazer um)
   - No primeiro uso, aceite as licenças do SDK e crie um emulador se quiser testar
3. **iOS (só em um Mac):**
   - Xcode (App Store) e as ferramentas de linha de comando
   - Uma conta de desenvolvedor Apple para publicar na App Store (depois)

Este ambiente Linux/o servidor da Vercel **não** geram o `.ipa` do iPhone. O APK pode ser gerado no Android Studio em qualquer sistema que ele suporte (Windows, macOS ou Linux).

## Gerar as pastas nativas (uma vez)

Na raiz do projeto, **depois** de `npm install`:

```bash
# Android
npx cap add android

# iOS (em um Mac)
npx cap add ios
```

Ou os atalhos:

```bash
npm run cap:add:android
npm run cap:add:ios
```

Isso cria `android/` e `ios/` no seu computador (continuam fora do git).

## Sincronizar e abrir o projeto

Sempre que mudar `capacitor.config.ts` ou a logo em `resources/`:

```bash
npm run cap:sync
```

Abrir no programa nativo:

```bash
npm run cap:android
npm run cap:ios
```

(`cap:ios` só funciona em um Mac com o Xcode instalado.)

## Gerar o APK (teste) e o AAB (Play Store)

1. `npm run cap:android` (abre o Android Studio)
2. Espere o Gradle terminar
3. Menu **Build → Build Bundle(s) / APK(s) → Build APK(s)** para testar no celular
4. Para a Play Store: **Build → Generate Signed App Bundle or APK** e escolha **Android App Bundle** (`.aab`). Vai pedir um keystore — **guarde esse arquivo e a senha em um lugar seguro**, fora do git e fora do `.env` do site. Sem ele não dá para atualizar o app depois.

## Gerar o app iOS

1. Em um Mac: `npm run cap:ios`
2. No Xcode, escolha um time de desenvolvimento (conta Apple)
3. Menu **Product → Archive**, depois **Distribute App**
4. A publicação na App Store passa pela revisão da Apple. Um app que só abre um site às vezes é recusado; se isso acontecer, a loja pede alguma função nativa ou o uso do PWA/Safari. Podemos conversar isso na hora.

## Ícone e tela de abertura

Hoje o ícone é a logo 512×512 do site. Para um ícone “completo” (vários tamanhos, inclusive adaptativo no Android):

1. Prepare uma imagem quadrada grande (1024×1024, fundo da marca)
2. Há ferramentas oficiais (`npx @capacitor/assets generate`), ou o Android Studio / Xcode geram os tamanhos
3. Rode `npm run cap:sync` de novo

A cor de fundo da marca é o verde `#166534`.

## O que este app não muda

- O site no navegador e o PWA (incluindo o login do painel no iPhone) continuam iguais
- O middleware, os cookies e as rotas `/api` continuam no servidor da Vercel
- Não é preciso ligar “exportação estática” no Next.js — isso quebraria as APIs

## Riscos e cuidados

- Se o domínio oficial mudar, atualize `server.url` e sincronize; senão o app continua abrindo o endereço antigo
- O app depende da internet e do site no ar (não funciona offline como um app 100% nativo)
- Não commite as pastas `android/` e `ios/`, nem o keystore, nem perfis da Apple
- Na primeira geração, o Android Studio pode pedir para aceitar licenças e baixar o SDK — isso é normal
- CORS / deep links / notificações push e a unificação com o banco do app antigo **não** entram nesta preparação; ficam para um passo seguinte, se o João quiser
