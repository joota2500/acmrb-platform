/**
 * Regras do login de VISITANTES (página /login)
 * ------------------------------------------------------------
 * Os esquemas (entrar, cadastro, recuperação) ficam em
 * src/lib/validacoes.ts, junto com os outros formulários do site.
 * MSG_CONTA_INVALIDA: mensagem genérica usada tanto para conta
 * inexistente quanto para administradores (o /login nunca revela
 * que existe conta de admin; eles entram pelo acesso restrito).
 */

export { esquemaCadastro, esquemaEntrar, esquemaRecuperar, errosDoZod, type ErrosCampos } from "@/lib/validacoes";

export const MSG_CONTA_INVALIDA = "E-mail ou senha incorretos.";
