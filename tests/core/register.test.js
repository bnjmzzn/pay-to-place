// tests/core/register.test.js
import { describe, expect, test } from "vitest";

import { register } from "@/api/schema/auth";
import { POST } from "@/app/api/auth/register/route";

import { RUN } from "../helpers/db.js";
import { call, expectFail, expectOk } from "../helpers/request.js";

function send(overrides) {
    const body = {
        username: `${RUN}new`,
        password: "password123",
        captcha_token: "ok",
        ...overrides,
    };

    return call(POST, { method: "POST", body });
}

describe("POST /auth/register", () => {
    test("creates a user with trimmed lowercase name and safe defaults", async () => {
        const response = await send({ username: `  ${RUN.toUpperCase()}REG ` });
        const data = expectOk(response, register.data);

        expect(data).toMatchObject({
            username: `${RUN}reg`,
            role: "user",
            gold_balance: 0,
            ban_reason: null,
        });
    });

    test("rejects a taken username", async () => {
        expectOk(await send({ username: `${RUN}dup` }));
        expectFail(await send({ username: `${RUN}DUP` }), "USERNAME_TAKEN");
    });

    test.each([
        ["too short", "ab"],
        ["too long", "a".repeat(21)],
        ["has a space", "bad name"],
        ["has a dash", "bad-name"],
        ["has non ascii", "nameé"],
        ["not a string", 12345],
    ])("rejects a username that is %s", async (label, username) => {
        expectFail(await send({ username }), "INVALID_INPUT", ["username"]);
    });

    test.each([
        ["too short", "a".repeat(7)],
        ["too long", "a".repeat(65)],
    ])("rejects a password that is %s", async (label, password) => {
        expectFail(await send({ password }), "INVALID_INPUT", ["password"]);
    });

    test("rejects a failed captcha", async () => {
        expectFail(await send({ captcha_token: "bad-captcha" }), "CAPTCHA_FAILED");
    });

    test("rejects extra fields such as role", async () => {
        expectFail(await send({ role: "admin" }), "INVALID_INPUT");
    });

    test("rejects broken JSON", async () => {
        expectFail(await call(POST, { method: "POST", body: "{nope" }), "INVALID_INPUT");
    });
});
