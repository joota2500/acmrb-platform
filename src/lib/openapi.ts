/**
 * Especificação OpenAPI 3 das rotas /api públicas e de usuário
 * ------------------------------------------------------------
 * Usada pela página /api-docs (só para administrador logado).
 * De propósito NÃO descreve:
 *   - rotas do painel (/api/admin/…)
 *   - rotas internas de PWA e de limpeza automática
 *   - endereços secretos de login, nomes de cookie de sessão
 *     do painel ou qualquer segredo (.env)
 * Assim a documentação não ajuda quem queira atacar o painel.
 */

export type MetodoHttp = "get" | "post";

export type RespostaOp = {
  descricao: string;
  exemplo?: unknown;
};

export type ParametroOp = {
  nome: string;
  em: "path" | "query" | "header";
  obrigatorio?: boolean;
  descricao: string;
  exemplo?: string;
};

export type Operacao = {
  tags: string[];
  resumo: string;
  descricao: string;
  autenticacao?: "bearer";
  parametros?: ParametroOp[];
  corpo?: { descricao: string; exemplo: unknown };
  respostas: Record<string, RespostaOp>;
};

export type DocumentoOpenApi = {
  openapi: "3.0.3";
  info: { title: string; version: string; description: string };
  servers: { url: string; description: string }[];
  tags: { name: string; description: string }[];
  paths: Record<string, Partial<Record<MetodoHttp, Operacao>>>;
};

const respostaErro = (texto: string) => ({
  descricao: texto,
  exemplo: { erro: texto },
});

/** Monta o documento. `base` é o endereço do site (sem barra no fim). */
export function documentoOpenApi(base: string): DocumentoOpenApi {
  const raiz = base.replace(/\/$/, "") || "https://acmrb-platform.vercel.app";
  return {
    openapi: "3.0.3",
    info: {
      title: "API da ACMRB",
      version: "1.0.0",
      description:
        "Rotas HTTP do site da Associação dos Catadores de Materiais Recicláveis de Baturité (Reciclaê).\n\n" +
        "Autenticação: as rotas da conta do visitante pedem o cabeçalho " +
        "`Authorization: Bearer` com o token de acesso da sessão (o mesmo do login em /login).\n\n" +
        "Várias rotas têm limite de uso e respondem 429 quando passa da conta. " +
        "As rotas do painel administrativo existem, exigem sessão de administrador e não são descritas aqui.",
    },
    servers: [{ url: raiz, description: "Site da ACMRB" }],
    tags: [
      { name: "Público", description: "Podem ser chamadas sem login (com limite de uso)." },
      { name: "Conta", description: "Só o visitante logado, sobre a própria conta (LGPD)." },
      { name: "Uso do site", description: "Ajudam as páginas do próprio site (limite de ações e avisos)." },
    ],
    paths: {
      "/api/cnpj/{cnpj}": {
        get: {
          tags: ["Público"],
          resumo: "Consultar um CNPJ na Receita (dados abertos)",
          descricao:
            "Busca os dados públicos de um CNPJ (razão social, endereço, etc.). " +
            "O número pode ir com ou sem pontuação. Há limite de consultas por minuto.",
          parametros: [
            { nome: "cnpj", em: "path", obrigatorio: true, descricao: "CNPJ com 14 dígitos (com ou sem máscara).", exemplo: "00000000000000" },
          ],
          respostas: {
            "200": {
              descricao: "Dados públicos encontrados.",
              exemplo: {
                razao_social: "Exemplo Ltda",
                nome_fantasia: "Exemplo",
                logradouro: "Rua das Flores",
                numero: "10",
                bairro: "Centro",
                municipio: "Baturité",
                uf: "CE",
                cep: "62760000",
                fonte: "BrasilAPI",
              },
            },
            "400": respostaErro("CNPJ inválido."),
            "404": respostaErro("CNPJ não encontrado na Receita."),
            "429": respostaErro("Muitas consultas seguidas. Aguarde um minuto."),
            "502": respostaErro("Serviço de CNPJ indisponível agora. Tente mais tarde."),
          },
        },
      },
      "/api/geocodificar": {
        get: {
          tags: ["Público"],
          resumo: "Buscar coordenadas de um endereço",
          autenticacao: "bearer",
          descricao:
            "Devolve uma lista de pontos no mapa (latitude, longitude e nome) a partir de um texto, rua, bairro ou CEP. " +
            "Informe pelo menos 3 caracteres em q, logradouro, bairro ou cep. Exige visitante ou administrador logado. Há limite de buscas por minuto.",
          parametros: [
            { nome: "q", em: "query", descricao: "Texto livre (endereço completo ou pedaço)." },
            { nome: "logradouro", em: "query", descricao: "Nome da rua." },
            { nome: "numero", em: "query", descricao: "Número do imóvel." },
            { nome: "bairro", em: "query", descricao: "Bairro." },
            { nome: "cidade", em: "query", descricao: "Cidade." },
            { nome: "uf", em: "query", descricao: "Sigla do estado (ex.: CE)." },
            { nome: "cep", em: "query", descricao: "CEP com ou sem hífen." },
          ],
          respostas: {
            "200": {
              descricao: "Lista de resultados, do mais preciso para o menos preciso.",
              exemplo: {
                resultados: [{ lat: -4.33, lng: -38.88, nome: "Centro, Baturité - CE", fonte: "nominatim", precisao: "rua", rotulo_precisao: "Rua" }],
                consultados: 1,
              },
            },
            "400": respostaErro("Informe um endereço, bairro ou CEP."),
            "401": respostaErro("Entre na sua conta para buscar o endereço."),
            "429": respostaErro("Muitas buscas seguidas. Aguarde um minuto e tente de novo."),
            "502": respostaErro("Serviços de mapa indisponíveis agora."),
          },
        },
      },
      "/api/materiais": {
        get: {
          tags: ["Público"],
          resumo: "Catálogo de materiais (em preparação)",
          descricao:
            "No futuro lista o catálogo de materiais recicláveis. Hoje responde 200 com uma lista vazia e um aviso de preparação " +
            "(ainda não está ligado ao banco). Não é um erro.",
          respostas: {
            "200": {
              descricao: "Lista (hoje vazia) e recado de preparação.",
              exemplo: { materiais: [], status: "preparacao", mensagem: "Catálogo em preparação." },
            },
          },
        },
      },
      "/api/conta/dados": {
        post: {
          tags: ["Conta"],
          resumo: "Baixar uma cópia dos próprios dados (LGPD)",
          descricao:
            "Devolve um JSON com o perfil do visitante logado, os pedidos de coleta e as mensagens da conta. " +
            "Administradores não usam esta rota (recebem 403). Não envia corpo.",
          autenticacao: "bearer",
          respostas: {
            "200": {
              descricao: "Cópia dos dados da pessoa logada.",
              exemplo: { gerado_em: "2026-11-30T12:00:00.000Z", titular: { email: "pessoa@example.com" }, perfil: {}, pedidos_de_coleta: [], mensagens_das_coletas: [] },
            },
            "401": respostaErro("Sessão ausente. Entre novamente."),
            "403": respostaErro("Administradores gerenciam a conta pelo painel, não por aqui."),
            "429": respostaErro("Muitas tentativas. Aguarde um pouco e tente de novo."),
            "500": respostaErro("Não foi possível atender agora. Tente de novo em instantes."),
          },
        },
      },
      "/api/conta/excluir": {
        post: {
          tags: ["Conta"],
          resumo: "Excluir a própria conta de visitante (LGPD)",
          descricao:
            "Apaga a conta do visitante logado depois de conferir a senha. Contas de administrador não podem ser apagadas por aqui. " +
            "A ação é irreversível.",
          autenticacao: "bearer",
          corpo: {
            descricao: "A senha atual confirma que foi a própria pessoa quem pediu a exclusão.",
            exemplo: { senha: "sua-senha" },
          },
          respostas: {
            "200": { descricao: "Conta excluída.", exemplo: { ok: true } },
            "400": respostaErro("Informe sua senha para confirmar a exclusão."),
            "401": respostaErro("Sessão ausente. Entre novamente."),
            "403": respostaErro("Senha incorreta. A conta não foi alterada."),
            "429": respostaErro("Muitas tentativas. Aguarde um pouco e tente de novo."),
            "500": respostaErro("Não foi possível excluir a conta agora."),
          },
        },
      },
      "/api/seguranca/limite": {
        post: {
          tags: ["Uso do site"],
          resumo: "Conferir se uma ação ainda está dentro do limite",
          descricao:
            "O site chama esta rota antes de enviar um pedido de coleta, uma mensagem ou o formulário de contato, para não passar do limite. " +
            "Com login, a conta é por usuário; sem login, por rede. " +
            "O corpo aceita acao igual a coleta, mensagem ou contato.",
          corpo: {
            descricao: "Qual ação a página quer fazer. O token do visitante é opcional (sem login a conta é por rede).",
            exemplo: { acao: "coleta" },
          },
          respostas: {
            "200": { descricao: "Pode seguir.", exemplo: { ok: true } },
            "400": respostaErro("Ação inválida."),
            "429": {
              descricao: "O limite desta ação estourou. Espere o tempo indicado e tente de novo.",
              exemplo: { erro: "Muitas tentativas.", mensagem: "Aguarde um pouco.", segundos: 60 },
            },
          },
        },
      },
      "/api/seguranca/login": {
        post: {
          tags: ["Uso do site"],
          resumo: "Verificar se o login, o cadastro ou a recuperação podem seguir",
          descricao:
            "Usada pelas telas de entrar, cadastrar e recuperar senha do visitante. " +
            "Antes da tentativa (acao = verificar) responde se está liberado ou bloqueado por excesso de tentativas. " +
            "Depois (acao = resultado) o site avisa se a tentativa deu certo, para o servidor registrar o evento. " +
            "O tipo é login, cadastro ou recuperar. Esta rota não troca a senha nem cria a sessão: isso continua a cargo do login do site.",
          corpo: {
            descricao: "acao (verificar ou resultado), tipo e e-mail. No resultado, também sucesso (true/false).",
            exemplo: { acao: "verificar", tipo: "login", email: "pessoa@example.com" },
          },
          respostas: {
            "200": { descricao: "Pode tentar (permitido: true) ou, em alguns casos, também quando os dados vêm incompletos (o site não é impedido por um erro desta rota).", exemplo: { permitido: true } },
            "429": {
              descricao: "Muitas tentativas. A resposta traz uma mensagem em português e, quando houver, quantos segundos falta esperar.",
              exemplo: { permitido: false, segundos: 120, mensagem: "Acesso bloqueado por segurança após várias tentativas." },
            },
          },
        },
      },
    },
  };
}

/** Caminhos descritos no documento (útil nos testes). */
export function caminhosDocumentados(doc: DocumentoOpenApi): string[] {
  return Object.keys(doc.paths);
}
