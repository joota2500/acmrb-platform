/**
 * Manifesto do app do painel (instalação na tela inicial)
 * ------------------------------------------------------------
 * Fica na raiz do site para o iOS aplicar start_url e scope
 * corretamente (caminhos relativos a "/", sem query). Não exige
 * cookie: o caminho pode vir da query, do cookie ou do referer
 * (sempre conferido com as env do servidor). 404 se não for o login secreto.
 */

import { servirManifestoPainel } from "@/lib/manifestoPainelResposta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  return servirManifestoPainel(req);
}
