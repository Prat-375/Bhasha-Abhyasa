import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./test/setup.js"],
    // The first run downloads a MongoDB binary; give it time.
    hookTimeout: 120_000,
  },
});
