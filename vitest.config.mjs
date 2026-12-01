import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const raiz = path.dirname(fileURLToPath(import.meta.url));

/** Configuração do Vitest. O atalho @ aponta para src/, igual ao Next.js. */
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(raiz, "./src") },
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    restoreMocks: true,
  },
});
