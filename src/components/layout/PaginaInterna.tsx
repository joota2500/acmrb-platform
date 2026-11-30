/**
 * PaginaInterna — moldura das páginas da área do visitante e da coleta
 * ------------------------------------------------------------
 * Header + faixa de título (etiqueta, título, texto e botão opcionais)
 * + conteúdo + Footer. Usada em /mensagens, /minha-conta, /minhas-coletas,
 * /agendar-coleta e /calendario-coleta.
 * "compacto" deixa o título menor e o conteúdo preenche a tela (chat).
 */
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import { cn } from "@/utils/cn";

type Props = {
  etiqueta: string;
  titulo: string;
  descricao?: string;
  /** Botão ou link logo abaixo do texto */
  acao?: React.ReactNode;
  /** Conteúdo mais largo (ex.: lista de coletas); o padrão é a coluna estreita */
  largo?: boolean;
  /** Título mais baixo e área do conteúdo acompanhando a altura da tela */
  compacto?: boolean;
  /** No celular esconde o rodapé (útil no chat, pra o campo de envio ficar no fim da tela) */
  esconderRodapeNoCelular?: boolean;
  children: React.ReactNode;
};

export default function PaginaInterna({
  etiqueta,
  titulo,
  descricao,
  acao,
  largo = false,
  compacto = false,
  esconderRodapeNoCelular = false,
  children,
}: Props) {
  return (
    <>
      <Header />
      <main
        className={cn(
          "bg-[linear-gradient(180deg,#f0fdf4_0%,#fff_40%)] pt-22 lg:pt-28",
          compacto ? "flex min-h-dvh flex-col pb-0 sm:pb-8" : "min-h-[70vh] pb-10 sm:pb-16",
        )}
      >
        <Container
          tamanho={largo ? "largo" : "estreito"}
          className={cn(largo ? "max-w-6xl" : "max-w-3xl", compacto && "flex min-h-0 flex-1 flex-col")}
        >
          <header className={cn("flex flex-col items-center gap-2.5 text-center", compacto ? "mb-3 sm:mb-5" : "mb-7")}>
            <Badge tom="marca">{etiqueta}</Badge>
            <h1 className={cn("font-black leading-tight text-ink", compacto ? "text-xl sm:text-3xl" : "text-2xl sm:text-3xl")}>{titulo}</h1>
            {descricao && (
              <p className={cn("max-w-2xl leading-relaxed text-ink-soft", compacto ? "hidden text-sm sm:block sm:text-base" : "text-sm sm:text-base")}>
                {descricao}
              </p>
            )}
            {acao}
          </header>
          <div className={compacto ? "flex min-h-0 flex-1 flex-col" : undefined}>{children}</div>
        </Container>
      </main>
      <div className={esconderRodapeNoCelular ? "hidden sm:block" : undefined}>
        <Footer />
      </div>
    </>
  );
}
