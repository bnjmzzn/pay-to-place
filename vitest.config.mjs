// vitest.config.mjs
import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
    resolve: {
        alias: {
            "@": path.join(import.meta.dirname, "src"),
        },
    },
    test: {
        include: ["tests/**/*.test.js"],
        setupFiles: ["tests/setup.js"],
        fileParallelism: false,
        testTimeout: 30000,
        hookTimeout: 90000,
    },
});
