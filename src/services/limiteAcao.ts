/**
 * Checa o limite de uso (coleta, mensagem, contato) no servidor.
 * Se a rota estiver fora do ar, não impede a ação (falha aberta).
 */

import { supabase } from "@/lib/supabase";

export type AcaoLimitada = "coleta" | "mensagem" | "contato";

export async function checarLimite(acao: AcaoLimitada): Promise<{ ok: boolean; mensagem?: string }> {
  try {
    const { data } = await supabase.auth.getSession();
    const r = await fetch("/api/seguranca/limite", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}),
      },
      body: JSON.stringify({ acao }),
    });
    if (r.status === 429) {
      const j = (await r.json().catch(() => ({}))) as { mensagem?: string; erro?: string };
      return { ok: false, mensagem: j.mensagem ?? j.erro ?? "Muitas tentativas, tente de novo em alguns segundos." };
    }
    return { ok: true };
  } catch {
    return { ok: true };
  }
}

/** Se o banco recusou o insert por excesso (gatilho), devolve a mensagem amigável. */
export function mensagemDoLimite(erro: { message?: string } | null | undefined, reserva: string): string {
  const m = erro?.message ?? "";
  if (/muitas tentativas/i.test(m)) return m;
  return reserva;
}
