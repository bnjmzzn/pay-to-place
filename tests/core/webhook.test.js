// tests/core/webhook.test.js
import { randomUUID } from "node:crypto";

import { describe, expect, test } from "vitest";

import { POST } from "@/app/api/webhooks/payment/route";

import { RUN, addTopup, createUser, readEvents, readProfile, readTopup } from "../helpers/db.js";
import { call, expectFail, expectOk } from "../helpers/request.js";

function send(body, token = "test-webhook-token") {
    return call(POST, {
        method: "POST",
        headers: { "x-callback-token": token },
        body,
    });
}

function completed(topupId, amount = 50) {
    return {
        event: "payment_session.completed",
        data: {
            status: "COMPLETED",
            currency: "PHP",
            reference_id: topupId,
            payment_id: `${RUN}-${randomUUID()}`,
            amount,
        },
    };
}

describe("POST /webhooks/payment", () => {
    test.each([
        ["wrong", "nope"],
        ["empty", ""],
    ])("rejects a %s token", async (label, token) => {
        expectFail(await send(completed(randomUUID()), token), "BAD_SIGNATURE");
    });

    test("rejects broken JSON", async () => {
        expectFail(await send("{nope"), "INVALID_INPUT");
    });

    test("credits gold once even if delivered twice", async () => {
        const user = await createUser();
        const topup = await addTopup(user);
        const body = completed(topup.id);

        expectOk(await send(body));
        expectOk(await send(body));

        const profile = await readProfile(user);

        expect(profile.gold_balance).toBe(50);
        expect(await readEvents(user, "topup_completed")).toHaveLength(1);
    });

    test("rejects a wrong paid amount", async () => {
        const user = await createUser();
        const topup = await addTopup(user);

        expectFail(await send(completed(topup.id, 1)), "AMOUNT_MISMATCH");

        const profile = await readProfile(user);

        expect(profile.gold_balance).toBe(0);
    });

    test("rejects an unknown topup", async () => {
        expectFail(await send(completed(randomUUID())), "TOPUP_NOT_FOUND");
    });

    test("ignores other events", async () => {
        expectOk(await send({ event: "something.else", data: {} }));
    });

    test("marks a pending topup as expired", async () => {
        const user = await createUser();
        const topup = await addTopup(user);

        expectOk(await send({
            event: "payment_session.expired",
            data: { reference_id: topup.id },
        }));

        const row = await readTopup(topup.id);

        expect(row.status).toBe("expired");
    });
});
