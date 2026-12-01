/**
 * Valor do cookie de sessão do painel
 * ------------------------------------------------------------
 * Antes o valor era só "1", e qualquer um podia gravar esse cookie
 * no próprio navegador. Agora, quando HASH_SECRET existe, o valor é
 * uma assinatura HMAC (sem dado pessoal). Sem o segredo, mantém "1"
 * para o painel não travar, e avisa no log.
 * Usado no middleware (Edge) e nas rotas Node — só Web Crypto.
 */

const MARCA = "acmrb-painel-sessao-v1";
const PREFIXO = "v1.";
const LEGADO = "1";

async function hmacHex(segredo: string, texto: string): Promise<string> {
  const enc = new TextEncoder();
  const chave = await crypto.subtle.importKey("raw", enc.encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const assinatura = await crypto.subtle.sign("HMAC", chave, enc.encode(texto));
  return Array.from(new Uint8Array(assinatura))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Valor que deve ser gravado no cookie (assinado, ou "1" se faltar o segredo). */
export async function valorCookieSessaoPainel(): Promise<string> {
  const segredo = process.env.HASH_SECRET;
  if (!segredo) {
    console.error("[sessao-painel] HASH_SECRET não configurado: cookie do painel fica no modo antigo.");
    return LEGADO;
  }
  const sig = (await hmacHex(segredo, MARCA)).slice(0, 40);
  return `${PREFIXO}${sig}`;
}

function iguais(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** O cookie apresentado é o valor válido desta instância? */
export async function cookieSessaoPainelValido(valor: string | undefined | null): Promise<boolean> {
  if (!valor) return false;
  const esperado = await valorCookieSessaoPainel();
  if (iguais(valor, esperado)) return true;
  // Só aceita o valor antigo quando o segredo ainda não existe
  if (!process.env.HASH_SECRET && valor === LEGADO) return true;
  return false;
}

export const opcoesCookieSessaoPainel = (maxAge: number) => ({
  path: "/",
  maxAge,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  httpOnly: true,
});
