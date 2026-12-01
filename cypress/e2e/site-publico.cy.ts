/**
 * Testes de ponta a ponta do site público.
 * Sem login, sem segredos e sem abrir o painel administrativo.
 */

describe("Site público", () => {
  it("abre a home com o título da associação", () => {
    cy.visit("/");
    cy.title().should("include", "ACMRB");
    cy.contains("Transforme Baturité.").should("exist");
    cy.contains("Reciclaê").should("exist");
  });

  it("navega do menu para a página de transparência e volta", () => {
    cy.visit("/");
    // Transparência é um submenu no desktop. O clique prende o painel
    // aberto (não fecha quando o Cypress tira o ponteiro). O seletor
    // fica no menu principal para não pegar o link do rodapé.
    cy.get('nav[aria-label="Menu principal"]')
      .contains("button", "Transparência")
      .should("be.visible")
      .click();
    cy.get('nav[aria-label="Menu principal"]')
      .contains("a", "Prestação de contas")
      .should("be.visible")
      .click();
    cy.location("pathname").should("eq", "/transparencia");
    cy.contains(/transparência/i).should("exist");
    cy.get('header button[aria-label="ACMRB - voltar ao início"]').click();
    cy.location("pathname").should("eq", "/");
  });

  it("valida o formulário de contato quando os campos estão vazios", () => {
    cy.visit("/#contato");
    cy.get("#contato-nome").scrollIntoView().should("exist");
    cy.contains("button", "Abrir no WhatsApp").click();
    cy.get("#contato-nome-erro").should("contain", "Informe seu nome");
    cy.contains("Escolha um assunto.").should("exist");
    cy.contains("pelo menos 10 caracteres").should("exist");
  });

  it("mostra a página 404 em um endereço que não existe", () => {
    cy.visit("/pagina-inexistente-teste-ci", { failOnStatusCode: false });
    cy.contains("404").should("exist");
    cy.contains("Página não encontrada").should("exist");
    cy.contains("a", "Voltar ao início").click();
    cy.location("pathname").should("eq", "/");
  });

  it("mostra as perguntas escondidas do FAQ ao clicar em Ver mais", () => {
    cy.visit("/");
    cy.get("#faq").scrollIntoView();
    cy.contains("#faq h2", "Perguntas frequentes").should("be.visible");
    // as 3 primeiras estão à mostra; as outras 12 ficam em #faq-mais
    cy.contains("#faq", "O que é a ACMRB?").should("be.visible");
    cy.get("#faq-mais").should("not.be.visible");
    cy.contains("#faq-mais", "Quais materiais a associação aceita?").should("not.be.visible");
    cy.get('#faq button[aria-controls="faq-mais"]')
      .should("have.attr", "aria-expanded", "false")
      .click();
    cy.get('#faq button[aria-controls="faq-mais"]').should("have.attr", "aria-expanded", "true");
    cy.get("#faq-mais").should("be.visible");
    cy.contains("#faq-mais", "Quais materiais a associação aceita?").should("be.visible");
    cy.contains("#faq button", "Ver menos").click();
    cy.get("#faq-mais").should("not.be.visible");
    cy.get('#faq button[aria-controls="faq-mais"]').should("have.attr", "aria-expanded", "false");
  });
});
