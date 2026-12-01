import { defineConfig } from "cypress";

/**
 * Cypress: poucos testes do site público no navegador.
 * O servidor precisa estar ligado (npm run dev ou npm start).
 * baseUrl aponta para o site local — nunca para o painel secreto.
 */
export default defineConfig({
  e2e: {
    baseUrl: "http://127.0.0.1:3000",
    supportFile: "cypress/support/e2e.ts",
    specPattern: "cypress/e2e/**/*.cy.ts",
    video: false,
    screenshotOnRunFailure: false,
    defaultCommandTimeout: 12000,
    pageLoadTimeout: 60000,
    viewportWidth: 1280,
    viewportHeight: 720,
  },
});
