import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve("src"),
      // Só existe para impedir uso no navegador; nos testes não faz nada.
      "server-only": path.resolve("tests/server-only.ts"),
    },
  },
  test: { include: ["tests/**/*.test.ts"] },
});
