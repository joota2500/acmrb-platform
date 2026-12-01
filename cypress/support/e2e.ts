/**
 * Ajustes globais do Cypress.
 * O mapa (Leaflet) às vezes solta um erro ao sair da home;
 * isso é do mapa, não do teste, então ignoramos só esse caso.
 */
Cypress.on("uncaught:exception", (err) => {
  if (err.message.includes("_leaflet_pos") || err.message.toLowerCase().includes("leaflet")) {
    return false;
  }
  return true;
});
