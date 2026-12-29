// tests/core/me.test.js
import { beforeEach, describe, expect, test } from "vitest";

import { me } from "@/api/schema/auth";
import { GET } from "@/app/api/auth/me/route";

import { addEvent, createUser } from "../helpers/db.js";
import { call, expectFail, expectOk } from "../helpers/request.js";
import { signIn, signOut } from "../helpers/session.js";

describe("GET /auth/me", () => {
    beforeEach(signOut);

    test("needs a session", async () => {
        expectFail(await call(GET), "NO_SESSION");
    });

    test("returns own profile", async () => {
        const user = await createUser({ gold: 77 });
        signIn(user);

        const data = expectOk(await call(GET), me.data);

        expect(data).toMatchObject({
            id: user.id,
            gold_balance: 77,
            ban_reason: null,
        });
    });

    test("shows the latest ban reason", async () => {
        const user = await createUser({ role: "banned" });
        await addEvent("user_banned", user, { reason: "old", createdAt: new Date("2001-01-01") });
        await addEvent("user_banned", user, { reason: "new" });
        signIn(user);

        const data = expectOk(await call(GET), me.data);

        expect(data.ban_reason).toBe("new");
    });
});
