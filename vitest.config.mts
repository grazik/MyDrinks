import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: ["{db,lib,src}/**/*.test.ts"],
    env: {
      // Overrides .env, which Prisma loads on import: a query that slips past
      // a mock must fail to connect, never reach a real database.
      DATABASE_URL: "postgresql://test:test@127.0.0.1:1/test",
    },
  },
});
