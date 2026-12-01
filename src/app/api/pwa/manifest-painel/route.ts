/**
 * Manifesto do app do painel (rota antiga, mantida por compatibilidade)
 * ------------------------------------------------------------
 * A instalação nova usa /manifest-painel.webmanifest (raiz do site).
 * Esta rota responde o mesmo conteúdo, inclusive com ?caminho= válido,
 * sem exigir cookie e sem redirecionar.
 */

import { servirManifestoPainel } from "@/lib/manifestoPainelResposta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  return servirManifestoPainel(req);
}
