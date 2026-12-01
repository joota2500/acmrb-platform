/**
 * Perguntas frequentes da página inicial
 * ------------------------------------------------------------
 * Textos em um só lugar, para ficar fácil de editar. As respostas
 * usam só o que o site já publica (páginas, formulários e contato.ts).
 * Nada de horário, valor ou material que não esteja escrito no projeto.
 */

export type ItemFaq = {
  id: string;
  pergunta: string;
  /** Texto corrido (também vai no JSON-LD do Google) */
  resposta: string;
  /** Atalhos opcionais, mostrados abaixo da resposta */
  links?: { rotulo: string; href: string }[];
};

/** Quantas perguntas aparecem antes do botão “Ver mais” */
export const FAQ_INICIO_VISIVEIS = 3;

export const FAQ: ItemFaq[] = [
  {
    id: "o-que-e-a-acmrb",
    pergunta: "O que é a ACMRB?",
    resposta:
      "A ACMRB é a Associação dos Catadores de Materiais Recicláveis de Baturité, conhecida como Reciclaê. Ela organiza e valoriza o trabalho das catadoras e dos catadores, com coleta seletiva, reciclagem, educação ambiental e inclusão social no município. Foi fundada em 10 de julho de 2025.",
    links: [{ rotulo: "Conheça nossa história", href: "/quem-somos" }],
  },
  {
    id: "como-funciona-a-coleta",
    pergunta: "Como funciona a coleta de recicláveis?",
    resposta:
      "Você separa os materiais, consulta os dias de coleta do seu bairro ou pede uma retirada no seu endereço. A equipe da ACMRB busca o material e você acompanha o pedido pelo site.",
    links: [
      { rotulo: "Agendar coleta", href: "/agendar-coleta" },
      { rotulo: "Calendário por bairro", href: "/calendario-coleta" },
    ],
  },
  {
    id: "como-agendar",
    pergunta: "Como agendo uma coleta?",
    resposta:
      "É preciso criar uma conta de visitante e entrar no site. Depois, em Agendar coleta, você informa o endereço, os tipos de material, a quantidade aproximada e o dia e o período de preferência (manhã, tarde ou qualquer horário).",
    links: [
      { rotulo: "Agendar coleta", href: "/agendar-coleta" },
      { rotulo: "Entrar ou criar conta", href: "/login" },
    ],
  },
  {
    id: "acompanhar-pedido",
    pergunta: "Como acompanho o meu pedido de coleta?",
    resposta:
      "Com a mesma conta de visitante, abra Minhas coletas. Lá você vê o andamento de cada pedido, conversa com a equipe e, quando for o caso, cancela a solicitação.",
    links: [{ rotulo: "Minhas coletas", href: "/minhas-coletas" }],
  },
  {
    id: "materiais-aceitos",
    pergunta: "Quais materiais a associação aceita?",
    resposta:
      "No pedido de coleta você pode escolher papel e papelão, plástico, vidro, metal ou alumínio, óleo de cozinha, eletrônicos e outros recicláveis. Se tiver dúvida se o seu material entra nessa lista, fale com a associação pelo contato.",
    links: [
      { rotulo: "Agendar coleta", href: "/agendar-coleta" },
      { rotulo: "Falar com a associação", href: "/#contato" },
    ],
  },
  {
    id: "horario-e-area",
    pergunta: "Qual é o horário e a área de atendimento?",
    resposta:
      "A ACMRB atua em Baturité (CE). Os dias de coleta variam conforme o bairro e aparecem no calendário do site. Ao agendar, você escolhe um período de preferência (manhã, tarde ou qualquer horário). Não publicamos um expediente fixo: para combinar um horário específico, use o contato. A sede fica na Rua Kaolim, 252 – Manga, Baturité/CE.",
    links: [
      { rotulo: "Calendário de coleta", href: "/calendario-coleta" },
      { rotulo: "Falar com a associação", href: "/#contato" },
    ],
  },
  {
    id: "coleta-tem-custo",
    pergunta: "A coleta tem custo?",
    resposta:
      "Para empresas, o site informa que a coleta é feita sem custo. Para outros casos, o valor não está listado nas páginas públicas. Confirme com a associação pelo formulário de contato, WhatsApp ou e-mail.",
    links: [
      { rotulo: "Para empresas", href: "/para-empresas" },
      { rotulo: "Falar com a associação", href: "/#contato" },
    ],
  },
  {
    id: "apoiador-voluntario",
    pergunta: "Como faço para ser apoiador, parceiro ou voluntário?",
    resposta:
      "Empresas podem doar recicláveis, agendar coleta ou firmar parceria de logística reversa e campanhas — o caminho está em Para empresas. Quem quiser apoiar, doar ou se voluntariar pode escrever pelo contato do site (há o assunto “Doação/apoio”).",
    links: [
      { rotulo: "Para empresas", href: "/para-empresas" },
      { rotulo: "Falar com a associação", href: "/#contato" },
    ],
  },
  {
    id: "doacoes",
    pergunta: "Como faço uma doação?",
    resposta:
      "A forma prevista no site é doar materiais recicláveis (papelão, plástico, metal e outros), com coleta combinada. Para outros tipos de apoio, use o contato e escolha o assunto “Doação/apoio”.",
    links: [
      { rotulo: "Agendar coleta", href: "/agendar-coleta" },
      { rotulo: "Falar com a associação", href: "/#contato" },
    ],
  },
  {
    id: "transparencia-projetos",
    pergunta: "Onde vejo a transparência e os projetos da associação?",
    resposta:
      "A prestação de contas, os indicadores e os documentos públicos ficam na página Transparência. As campanhas e os projetos de educação ambiental estão em Projetos.",
    links: [
      { rotulo: "Transparência", href: "/transparencia" },
      { rotulo: "Projetos", href: "/projetos" },
    ],
  },
  {
    id: "privacidade-lgpd",
    pergunta: "Como a ACMRB trata os meus dados (LGPD)?",
    resposta:
      "A política de privacidade explica quais dados são coletados e os seus direitos: acessar, corrigir, baixar uma cópia e pedir a exclusão da conta. Isso também pode ser feito em Minha conta, depois de entrar no site.",
    links: [
      { rotulo: "Política de privacidade", href: "/privacidade" },
      { rotulo: "Minha conta", href: "/minha-conta" },
    ],
  },
  {
    id: "contato",
    pergunta: "Como falo com a associação?",
    resposta:
      "Use o formulário de contato na página inicial (WhatsApp ou e-mail). Também é possível chamar no WhatsApp (85) 98921-4864, escrever para reciclae25@gmail.com ou acompanhar o Instagram @reciclaae. A sede fica na Rua Kaolim, 252 – Manga, Baturité/CE.",
    links: [{ rotulo: "Ir para o contato", href: "/#contato" }],
  },
  {
    id: "preciso-de-cadastro",
    pergunta: "Preciso me cadastrar para usar o site?",
    resposta:
      "Não. Qualquer pessoa pode ler as páginas públicas (quem somos, notícias, transparência, projetos e o calendário). A conta de visitante só é necessária para agendar uma coleta e acompanhar os pedidos em Minhas coletas.",
    links: [{ rotulo: "Entrar ou criar conta", href: "/login" }],
  },
  {
    id: "denuncia-ambiental",
    pergunta: "O que eu faço se vir um descarte irregular?",
    resposta:
      "A denúncia ambiental oficial é feita pelo canal da AMAB, indicado na seção de denúncias da página inicial. A ACMRB encaminha a pessoa para esse sistema, que é o caminho adequado para registrar o caso.",
    links: [{ rotulo: "Denúncia ambiental", href: "/#denuncias" }],
  },
  {
    id: "empresa-parceira",
    pergunta: "Minha empresa pode ser parceira da ACMRB?",
    resposta:
      "Sim. Empresas podem doar recicláveis, agendar coleta e fechar parceria (logística reversa, campanhas e divulgação). Com autorização, a empresa pode aparecer na página de parceiros e no mapa de apoiadores. Há também um selo de parceiro em preparação.",
    links: [
      { rotulo: "Para empresas", href: "/para-empresas" },
      { rotulo: "Parceiros", href: "/parceiros" },
    ],
  },
];

/** Dados estruturados (FAQPage) para o Google, com as 15 perguntas */
export function jsonLdFaq() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.pergunta,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.resposta,
      },
    })),
  };
}
