/**
 * Esquemas zod compartilhados (mensagens em português)
 * ------------------------------------------------------------
 * Usados nos formulários (React Hook Form + zodResolver) e nas
 * rotas /api que recebem esses mesmos dados. As máscaras e o
 * algoritmo do CPF ficam em src/utils/validacao.ts.
 */

import { z } from "zod";
import { somenteDigitos, validarCPF } from "@/utils/validacao";

/* ---------- Regras soltas (também úteis fora do zod) ---------- */

/** Telefone brasileiro plausível: DDD 11–99, 8 ou 9 dígitos, celular com 9. */
export function telefoneValido(v: string | null | undefined): boolean {
  const d = somenteDigitos(v);
  if (d.length !== 10 && d.length !== 11) return false;
  if (Number(d.slice(0, 2)) < 11 || d[2] === "0") return false;
  if (d.length === 11 && d[2] !== "9") return false;
  if (/^(\d)\1+$/.test(d.slice(2))) return false;
  return true;
}

/** CEP brasileiro: 8 dígitos (com ou sem hífen). */
export function cepValido(v: string | null | undefined): boolean {
  return somenteDigitos(v).length === 8;
}

/** 62760000 → 62760-000 */
export function mascaraCep(v: string): string {
  const d = somenteDigitos(v).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

/** Idade em anos completos a partir de "AAAA-MM-DD" */
export function calcularIdade(data: string): number {
  const n = new Date(`${data}T00:00:00`);
  if (Number.isNaN(n.getTime())) return -1;
  const h = new Date();
  let idade = h.getFullYear() - n.getFullYear();
  const m = h.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && h.getDate() < n.getDate())) idade--;
  return idade;
}

/** Primeira mensagem de um erro do zod (útil nas rotas /api) */
export function mensagemZod(e: z.ZodError): string {
  return e.issues[0]?.message ?? "Dados inválidos.";
}

/** Converte o erro do zod em { campo: primeira mensagem } */
export function errosDoZod(e: z.ZodError): Record<string, string> {
  const saida: Record<string, string> = {};
  for (const i of e.issues) {
    const k = String(i.path[0] ?? "geral");
    if (!saida[k]) saida[k] = i.message;
  }
  return saida;
}

/* ---------- Campos reutilizáveis ---------- */

export const esquemaEmail = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Informe seu e-mail.")
  .email("E-mail inválido.");

/** Senha só no login: não exige força, só que não esteja vazia. */
export const esquemaSenhaLogin = z.string().min(1, "Informe sua senha.");

/** Senha no cadastro / redefinir / criar admin: 8+, maiúscula, minúscula e número. */
export const esquemaSenhaForte = z
  .string()
  .min(8, "A senha precisa de 8 ou mais caracteres.")
  .regex(/[A-Z]/, "A senha precisa de uma letra maiúscula.")
  .regex(/[a-z]/, "A senha precisa de uma letra minúscula.")
  .regex(/\d/, "A senha precisa de um número.");

export const senhaForteOk = (s: string) => esquemaSenhaForte.safeParse(s).success;

export const esquemaNome = z
  .string()
  .trim()
  .min(3, "Informe seu nome completo.")
  .max(120, "Nome muito longo.");

/** Nome e sobrenome (cadastro de visitante). */
export const esquemaNomeCompleto = z
  .string()
  .trim()
  .min(5, "Informe seu nome completo.")
  .max(100, "Nome muito longo.")
  .refine((v) => v.split(/\s+/).length >= 2, "Informe nome e sobrenome.");

export const esquemaTelefone = z
  .string()
  .trim()
  .refine(telefoneValido, "Informe um telefone/WhatsApp válido com DDD.");

/** Telefone opcional: vazio passa; se preencher, precisa ser válido. */
export const esquemaTelefoneOpcional = z
  .string()
  .trim()
  .refine((v) => !v || telefoneValido(v), "Informe um telefone/WhatsApp válido com DDD.");

export const esquemaCpf = z
  .string()
  .trim()
  .min(1, "Informe o CPF.")
  .refine(validarCPF, "CPF inválido. Confira os dígitos.");

/** CPF opcional: vazio passa; só valida se a pessoa preencher. O cadastro NÃO exige CPF. */
export const esquemaCpfOpcional = z
  .string()
  .trim()
  .refine((v) => !v || validarCPF(v), "CPF inválido. Confira os dígitos.");

export const esquemaCep = z
  .string()
  .trim()
  .min(1, "Informe o CEP.")
  .refine(cepValido, "CEP inválido. Use 8 dígitos, ex.: 62760-000.");

export const esquemaCidade = z.string().trim().min(2, "Informe sua cidade.").max(80, "Cidade muito longa.");

export const esquemaBairro = z.string().trim().max(80, "Bairro muito longo.");

export const esquemaNascimento = z
  .string()
  .min(1, "Informe sua data de nascimento.")
  .refine((v) => {
    const i = calcularIdade(v);
    return i >= 0 && i <= 120;
  }, "Data de nascimento inválida.")
  .refine((v) => calcularIdade(v) >= 13, "É preciso ter pelo menos 13 anos.");

/** Texto corrido com tamanho mínimo e máximo. */
export function esquemaTexto(rotulo: string, min: number, max: number) {
  return z
    .string()
    .trim()
    .min(min, min <= 1 ? `Informe ${rotulo}.` : `${rotulo} precisa ter pelo menos ${min} caracteres.`)
    .max(max, `${rotulo} pode ter no máximo ${max} caracteres.`);
}

export const esquemaMensagemChat = z
  .string()
  .trim()
  .min(1, "Digite uma mensagem.")
  .max(2000, "A mensagem pode ter no máximo 2000 caracteres.");

export const esquemaFormChat = z.object({ texto: esquemaMensagemChat });

/** Formulário do código TOTP: o resolver do react-hook-form recebe o objeto { codigo }. */
export const esquemaCodigoMfa = z.object({
  codigo: z
    .string()
    .trim()
    .transform((valor) => valor.replace(/\D/g, ""))
    .refine((valor) => /^\d{6}$/.test(valor), "Digite o código de 6 dígitos."),
});

/* ---------- Formulários prontos ---------- */

export const esquemaEntrar = z.object({
  email: esquemaEmail,
  senha: esquemaSenhaLogin,
});

export const esquemaRecuperar = z.object({
  email: esquemaEmail,
});

export const esquemaCadastro = z
  .object({
    nome: esquemaNomeCompleto,
    telefone: esquemaTelefone,
    cidade: esquemaCidade,
    nascimento: esquemaNascimento,
    email: esquemaEmail,
    senha: esquemaSenhaForte,
    confirmar: z.string().min(1, "Confirme a senha."),
    aceitePrivacidade: z.literal(true, { errorMap: () => ({ message: "Para criar a conta, aceite a política de privacidade." }) }),
  })
  .refine((d) => d.senha === d.confirmar, { path: ["confirmar"], message: "As senhas não conferem." });

export const esquemaRedefinirSenha = z
  .object({
    senha: esquemaSenhaForte,
    confirmar: z.string().min(1, "Confirme a senha."),
  })
  .refine((d) => d.senha === d.confirmar, { path: ["confirmar"], message: "As senhas não conferem." });

export const esquemaConta = z.object({
  nome: esquemaNome,
  telefone: esquemaTelefone,
  cidade: esquemaCidade,
  bairro: esquemaBairro.optional(),
  contato_preferido: z.enum(["whatsapp", "ligacao", "email"], { errorMap: () => ({ message: "Escolha como prefere ser contatado." }) }),
});

export const esquemaTrocarEmail = z.object({
  novoEmail: esquemaEmail,
  senhaAtual: esquemaSenhaLogin,
});

export const esquemaContato = z.object({
  nome: z.string().trim().min(2, "Informe seu nome (mínimo 2 letras).").max(80, "Nome muito longo."),
  assunto: z.string().min(1, "Escolha um assunto."),
  mensagem: z
    .string()
    .trim()
    .min(10, "Escreva uma mensagem com pelo menos 10 caracteres.")
    .max(1500, "A mensagem pode ter no máximo 1500 caracteres."),
  canal: z.enum(["whatsapp", "email"]),
});

export const esquemaCriarAdmin = z.object({
  nome: esquemaNome,
  email: esquemaEmail,
  senha: esquemaSenhaForte,
});

export const esquemaCriarVisitanteApi = z.object({
  acao: z.literal("criar"),
  nome: esquemaNome,
  email: esquemaEmail,
  senha: esquemaSenhaForte,
  telefone: esquemaTelefoneOpcional.optional(),
  cidade: z.string().trim().max(80).optional(),
  data_nascimento: z
    .string()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Data de nascimento inválida.")
    .optional(),
});


/** Formulário de agendar coleta (4 etapas). O pedido final ainda usa esquemaSolicitacao. */
const hojeISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const esquemaFormColeta = z
  .object({
    endereco: z.string().trim().min(5, "Informe o endereço com rua e número.").max(200, "Endereço muito longo."),
    bairroSel: z.string(),
    bairroOutro: z.string(),
    bairro: z.string().trim().min(2, "Escolha ou informe o bairro.").max(80, "Bairro muito longo."),
    materiais: z.array(z.string()).min(1, "Escolha pelo menos um tipo de material.").max(15),
    quantidade: z.string().trim().min(1, "Informe a quantidade aproximada.").max(60),
    data_preferida: z.string(),
    periodo: z.enum(["manha", "tarde", "qualquer"]),
    observacoes: z.string().max(1000, "Máximo de 1000 caracteres."),
    telefone: esquemaTelefoneOpcional,
  })
  .superRefine((d, ctx) => {
    if (d.data_preferida && d.data_preferida < hojeISO()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A data preferida não pode estar no passado.",
        path: ["data_preferida"],
      });
    }
  });

export type DadosFormColeta = z.infer<typeof esquemaFormColeta>;

export const CAMPOS_COLETA_ETAPA: Record<number, (keyof DadosFormColeta)[]> = {
  1: ["endereco", "bairro"],
  2: ["materiais", "quantidade"],
  3: ["data_preferida", "telefone", "observacoes"],
};

export type DadosEntrar = z.infer<typeof esquemaEntrar>;
export type DadosCadastro = z.infer<typeof esquemaCadastro>;
export type DadosConta = z.infer<typeof esquemaConta>;
export type DadosContato = z.infer<typeof esquemaContato>;
export type DadosTrocarEmail = z.infer<typeof esquemaTrocarEmail>;
export type ErrosCampos = Partial<Record<string, string>>;

/* ---------- Projetos e campanhas (painel) ---------- */

export const STATUS_PROJETO = ["rascunho", "publicado", "oculto"] as const;

/** Formulário de cadastrar/editar um projeto no painel. */
export const esquemaProjeto = z
  .object({
    titulo: z
      .string()
      .trim()
      .min(3, "Informe o título (mínimo 3 letras).")
      .max(120, "O título pode ter no máximo 120 caracteres."),
    slug: z
      .string()
      .trim()
      .max(80, "O endereço pode ter no máximo 80 caracteres.")
      .regex(/^[a-z0-9-]*$/, "Use só letras minúsculas, números e hífen.")
      .optional()
      .or(z.literal("")),
    descricao: z
      .string()
      .trim()
      .min(10, "Escreva uma descrição curta (mínimo 10 caracteres).")
      .max(500, "A descrição pode ter no máximo 500 caracteres."),
    conteudo: z
      .string()
      .trim()
      .max(20000, "O texto está longo demais.")
      .optional()
      .or(z.literal("")),
    meta: z
      .string()
      .trim()
      .max(200, "A meta pode ter no máximo 200 caracteres.")
      .optional()
      .or(z.literal("")),
    status: z.enum(STATUS_PROJETO, { errorMap: () => ({ message: "Escolha a situação do projeto." }) }),
    data_inicio: z.string().optional().or(z.literal("")),
    data_fim: z.string().optional().or(z.literal("")),
    imagem_url: z.string().optional().or(z.literal("")),
  })
  .refine((d) => !d.data_inicio || !d.data_fim || d.data_fim >= d.data_inicio, {
    message: "A data final não pode ser antes da data de início.",
    path: ["data_fim"],
  });

export type DadosProjeto = z.infer<typeof esquemaProjeto>;
