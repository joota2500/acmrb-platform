/**
 * DocumentacaoApi — referência visual da OpenAPI (só Tailwind)
 * ------------------------------------------------------------
 * Não usamos Swagger UI nem Redoc: esses pacotes são pesados e o
 * Swagger UI costuma precisar de 'unsafe-eval' na CSP, o que
 * afrouxaria a segurança do site. Aqui o próprio documento é
 * desenhado com HTML e Tailwind, no servidor, sem script extra.
 */

import type { DocumentoOpenApi, MetodoHttp, Operacao } from "@/lib/openapi";
import { cn } from "@/utils/cn";

const COR_METODO: Record<MetodoHttp, string> = {
  get: "bg-emerald-700 text-white",
  post: "bg-sky-800 text-white",
};

const COR_STATUS: Record<string, string> = {
  "200": "bg-emerald-100 text-emerald-900",
  "400": "bg-amber-100 text-amber-900",
  "401": "bg-orange-100 text-orange-900",
  "403": "bg-red-100 text-red-800",
  "404": "bg-zinc-200 text-zinc-800",
  "429": "bg-fuchsia-100 text-fuchsia-900",
  "500": "bg-red-100 text-red-800",
  "502": "bg-red-100 text-red-800",
};

export default function DocumentacaoApi({ doc }: { doc: DocumentoOpenApi }) {
  const rotas = Object.entries(doc.paths);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <p className="m-0 text-sm font-bold tracking-wide text-brand uppercase">Referência da API</p>
        <h1 className="m-0 text-3xl font-black text-ink md:text-4xl">{doc.info.title}</h1>
        <p className="m-0 text-sm text-zinc-500">Versão {doc.info.version}</p>
        <p className="m-0 whitespace-pre-wrap text-base leading-7 text-zinc-700">{doc.info.description}</p>
        {doc.servers[0] && (
          <p className="m-0 rounded-2xl border border-black/5 bg-white px-4 py-3 font-mono text-sm text-ink">
            Endereço base: {doc.servers[0].url}
          </p>
        )}
      </header>

      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
        {doc.tags.map((t) => (
          <li key={t.name} className="rounded-2xl border border-black/5 bg-white p-4">
            <strong className="block text-ink">{t.name}</strong>
            <span className="mt-1 block text-sm leading-6 text-zinc-600">{t.description}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-4">
        {rotas.map(([caminho, metodos]) =>
          (Object.entries(metodos) as [MetodoHttp, Operacao][]).map(([metodo, op]) => (
            <article key={`${metodo}:${caminho}`} className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
              <h2 className="m-0 flex flex-wrap items-center gap-2 border-b border-line bg-surface-alt px-4 py-3">
                <span className={cn("inline-flex min-w-14 justify-center rounded-lg px-2 py-0.5 text-xs font-black uppercase tracking-wide", COR_METODO[metodo])}>
                  {metodo}
                </span>
                <code className="break-all font-mono text-sm font-semibold text-ink">{caminho}</code>
              </h2>
              <div className="flex flex-col gap-4 px-4 py-4">
                <p className="m-0 text-base font-bold text-ink">{op.resumo}</p>
                <p className="m-0 text-sm leading-6 text-zinc-700">{op.descricao}</p>
                {op.autenticacao === "bearer" && (
                  <p className="m-0 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-950">
                    Pede o cabeçalho <code className="font-mono">Authorization: Bearer &lt;token&gt;</code> da sessão do visitante.
                  </p>
                )}
                {op.parametros && op.parametros.length > 0 && (
                  <section>
                    <h3 className="m-0 mb-2 text-sm font-extrabold text-zinc-800">Parâmetros</h3>
                    <ul className="m-0 grid list-none gap-2 p-0">
                      {op.parametros.map((p) => (
                        <li key={`${p.em}-${p.nome}`} className="rounded-xl bg-surface-alt px-3 py-2 text-sm">
                          <code className="font-mono font-bold text-ink">{p.nome}</code>
                          <span className="ml-2 text-xs font-semibold text-zinc-500">
                            {p.em === "path" ? "na URL" : p.em === "query" ? "na consulta" : "no cabeçalho"}
                            {p.obrigatorio ? " · obrigatório" : " · opcional"}
                          </span>
                          <p className="m-0 mt-1 text-zinc-700">{p.descricao}</p>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {op.corpo && (
                  <section>
                    <h3 className="m-0 mb-2 text-sm font-extrabold text-zinc-800">Corpo (JSON)</h3>
                    <p className="m-0 mb-2 text-sm text-zinc-700">{op.corpo.descricao}</p>
                    <pre className="m-0 overflow-x-auto rounded-xl bg-zinc-900 p-3 text-xs leading-5 text-emerald-100">{JSON.stringify(op.corpo.exemplo, null, 2)}</pre>
                  </section>
                )}
                <section>
                  <h3 className="m-0 mb-2 text-sm font-extrabold text-zinc-800">Respostas</h3>
                  <ul className="m-0 grid list-none gap-2 p-0">
                    {Object.entries(op.respostas).map(([status, r]) => (
                      <li key={status}>
                        <details className="rounded-xl border border-black/5 bg-surface-alt px-3 py-2">
                          <summary className="cursor-pointer text-sm font-semibold text-ink">
                            <span className={cn("mr-2 inline-flex min-w-10 justify-center rounded-md px-1.5 py-0.5 text-xs font-black", COR_STATUS[status] ?? "bg-zinc-200 text-zinc-800")}>
                              {status}
                            </span>
                            {r.descricao}
                          </summary>
                          {r.exemplo !== undefined && (
                            <pre className="mt-2 overflow-x-auto rounded-xl bg-zinc-900 p-3 text-xs leading-5 text-emerald-100">{JSON.stringify(r.exemplo, null, 2)}</pre>
                          )}
                        </details>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </article>
          )),
        )}
      </div>
    </div>
  );
}
