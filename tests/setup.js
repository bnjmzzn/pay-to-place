// tests/setup.js
import { existsSync } from "node:fs";

import { afterAll, vi } from "vitest";

for (const file of [".env.local", ".env"]) {
    if (existsSync(file)) {
        process.loadEnvFile(file);
    }
}

for (const name of ["SUPABASE_URL", "SUPABASE_SECRET_KEY", "DATABASE_URL"]) {
    if (!process.env[name]) {
        throw new Error(`${name} is not set, add it to .env`);
    }
}

process.env.BLOCKED_STRINGS = "zzblock, ,QQBan,";
process.env.XENDIT_WEBHOOK_TOKEN = "test-webhook-token";

vi.mock("@/lib/server/supabase", async (importOriginal) => {
    const original = await importOriginal();
    const { session } = await import("./helpers/session.js");

    return {
        ...original,
        createClient: async () => {
            const user = session.userId ? { id: session.userId } : null;

            return {
                auth: {
                    getUser: async () => {
                        return { data: { user }, error: null };
                    },
                },
            };
        },
    };
});

vi.mock("@/lib/server/captcha", () => {
    return {
        verifyCaptcha: async (token) => {
            return token !== "bad-captcha";
        },
    };
});

afterAll(async () => {
    const { cleanup } = await import("./helpers/db.js");

    await cleanup();
});
