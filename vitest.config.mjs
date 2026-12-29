// vitest.config.mjs
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const ALIAS_ROOT = fileURLToPath(new URL("./src/", import.meta.url));

export default defineConfig({
    resolve: {
        alias: {
            "@": ALIAS_ROOT,
        },
    },
    test: {
        environment: "node",
    },
});