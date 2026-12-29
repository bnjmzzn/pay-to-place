// tests/core/topup.test.js
import { randomUUID } from "node:crypto";

import { beforeEach, describe, expect, test } from "vitest";

import { getTopup } from "@/api/schema/topups";
import { GET } from "@/app/api/topups/[id]/route";

import { addTopup, createUser } from "../helpers/db.js";
import { call, expectFail, expectOk } from "../helpers/request.js";
import { signIn, signOut } from "../helpers/session.js";

function get(id) {
    return call(GET, { params: { id } });
}

describe("GET /topups/:id", () => {
    beforeEach(signOut);

    test("needs a session", async () => {
        expectFail(await get(randomUUID()), "NO_SESSION");
    });

    test("returns own topup", async () => {
        const user = await createUser();
        const topup = await addTopup(user);
        signIn(user);

        const data = expectOk(await get(topup.id), getTopup.data);

        expect(data.id).toBe(topup.id);
    });

    test("hides another user's topup", async () => {
        const owner = await createUser();
        const topup = await addTopup(owner);
        signIn(await createUser());

        expectFail(await get(topup.id), "TOPUP_NOT_FOUND");
    });

    test("handles unknown and invalid ids", async () => {
        signIn(await createUser());

        expectFail(await get(randomUUID()), "TOPUP_NOT_FOUND");
        expectFail(await get("abc"), "INVALID_INPUT", ["id"]);
    });
});
