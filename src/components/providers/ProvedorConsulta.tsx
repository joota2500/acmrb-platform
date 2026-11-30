"use client";

/**
 * ProvedorConsulta — TanStack Query no site todo
 * ------------------------------------------------------------
 * Coloca o cache de consultas no layout (só no navegador).
 * Listas do painel e do visitante reaproveitam os dados por ~30 s,
 * tentam de novo 1 vez se falhar e não recarregam só porque a aba
 * voltou a ficar visível (o foco da janela).
 */

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export default function ProvedorConsulta({ children }: { children: React.ReactNode }) {
  const [cliente] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;
}
