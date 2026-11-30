/**
 * /privacidade — como o site trata dados (LGPD), em linguagem simples
 */

import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PreferenciaPrivacidade from "@/components/privacidade/PreferenciaPrivacidade";
import { CONTATO } from "@/constants/contato";
import Container from "@/components/ui/Container";

export const metadata: Metadata = metaPagina({
  titulo: "Privacidade",
  descricao: "Como a ACMRB (Reciclaê) trata dados pessoais (LGPD): o que é coletado, seus direitos e como pedir acesso ou exclusão. Contato: reciclae25@gmail.com.",
  caminho: "/privacidade",
});

export default function PrivacidadePage() {
  return (
    <>
      <Header />
      <main className="bg-[linear-gradient(180deg,var(--color-brand-soft)_0,#fff_22rem)] pb-12 pt-22 sm:pb-16 sm:pt-30">
        <Container tamanho="estreito" className="prosa">
          <h1 className="text-left text-3xl font-black leading-tight text-brand-dark sm:text-4xl">Privacidade e cookies</h1>
          <p className="mt-4">
            A ACMRB (Reciclaê) respeita a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018). Esta página
            explica, em linguagem simples, quais dados pessoais o site coleta, por que, com quem ficam e como você
            exerce seus direitos. O contato do responsável pelo tratamento é o e-mail{" "}
            <a href={`mailto:${CONTATO.email}`}>{CONTATO.email}</a>
            {CONTATO.whatsappExibicao ? <> ou o WhatsApp {CONTATO.whatsappExibicao}</> : null}.
          </p>

          <h2>Quais dados coletamos e por quê</h2>
          <ul>
            <li>
              <strong>Conta de visitante:</strong> nome, e-mail, telefone, cidade e data de nascimento, para você
              entrar no site, pedir coletas e falar com a associação. O bairro e a forma preferida de contato são
              opcionais e você mesmo atualiza em Minha conta.
            </li>
            <li>
              <strong>Pedido de coleta:</strong> endereço, bairro, materiais, quantidade, data preferida, observações
              e, se você quiser, uma foto do material e um ponto no mapa (localização), para a equipe organizar a
              coleta.
            </li>
            <li>
              <strong>Mensagens:</strong> o texto que você envia no chat ou na conversa de um pedido de coleta.
            </li>
            <li>
              <strong>Contagem anônima de visitas:</strong> páginas vistas, tempo de permanência, origem (por exemplo
              Google ou Instagram), tipo de aparelho/navegador e cidade, estado e país aproximados.{" "}
              <strong>Não guardamos o seu endereço de IP.</strong>
            </li>
            <li>
              <strong>Segurança:</strong> tentativas de login (e-mail parcialmente escondido, sem IP) e um cookie com
              um número aleatório do aparelho, para barrar abusos.
            </li>
          </ul>
          <p>
            O CPF <strong>não é exigido</strong> no cadastro de visitante. Se no futuro houver um campo de CPF, ele
            será opcional, validado só se for preenchido, e não aparecerá em listas públicas nem em registros de log.
          </p>

          <h2>Contagem anônima de visitas</h2>
          <p>
            Para saber quantas pessoas visitam o site e quais páginas ajudam mais, guardamos no seu navegador um
            número aleatório (não é seu nome nem seu e-mail) e registramos as informações acima. Quem não criou
            conta tem esses registros apagados automaticamente depois de 24 horas; só ficam totais por dia, que não
            identificam ninguém.
          </p>
          <PreferenciaPrivacidade />

          <h2>Cookie de segurança</h2>
          <p>
            O site também guarda um cookie com o mesmo número aleatório do aparelho. Ele serve para a associação
            conseguir barrar acessos abusivos. Esse cookie é necessário para a segurança e não identifica você pelo
            nome.
          </p>

          <h2>Quem usa os dados e por quanto tempo</h2>
          <p>
            Os dados da conta, das coletas e das mensagens são usados só pela equipe da ACMRB para o atendimento, a
            coleta seletiva e a transparência da associação. Não vendemos seus dados. Os acessos feitos enquanto você
            está logado ficam ligados à sua conta e são vistos apenas pelo administrador responsável. A conta e o
            histórico permanecem enquanto a conta existir; você pode pedir a exclusão a qualquer momento. Fotos de
            coleta ficam em área privada, visíveis só para você e para a equipe autorizada.
          </p>

          <h2>Seus direitos (LGPD)</h2>
          <p>
            Você pode, a qualquer momento: confirmar se tratamos seus dados; acessar e corrigir o que estiver
            desatualizado; pedir a portabilidade (uma cópia); e pedir a exclusão da conta e dos dados que não
            precisemos guardar por obrigação legal. Também pode revogar o consentimento do cadastro, o que implica
            encerrar a conta de visitante.
          </p>
          <p>
            No próprio site, em{" "}
            <a href="/minha-conta">Minha conta</a>, você corrige seus dados, baixa uma cópia (“Baixar meus dados”)
            e pede a exclusão (“Excluir minha conta”), com confirmação e senha. Também pode falar com a gente pelo
            e-mail <a href={`mailto:${CONTATO.email}`}>{CONTATO.email}</a> ou pelo WhatsApp {CONTATO.whatsappExibicao}.
          </p>

          <h2>Segurança</h2>
          <p>
            As senhas ficam protegidas pelo serviço de autenticação (nunca em texto aberto), as conexões usam HTTPS e
            apenas a equipe autorizada acessa os cadastros. Formulários e rotas sensíveis têm limite de tentativas.
            Listas do painel mostram e-mail e telefone mascarados quando o valor completo não é necessário.
          </p>

          <p className="mt-8 text-sm text-ink-muted">Atualizado em 30 de novembro de 2026.</p>
        </Container>
      </main>
      <Footer />
    </>
  );
}
