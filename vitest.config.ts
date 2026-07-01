import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: {
    alias: {
      // Mirror the `@/*` -> `./src/*` path alias from tsconfig.json so test
      // imports resolve the same way the app does.
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
