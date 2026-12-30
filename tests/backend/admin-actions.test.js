// tests/backend/admin-actions.test.js
import { randomUUID } from "node:crypto";

import { beforeAll, beforeEach, describe, expect, test } from "vitest";

import { banUser, creditGold, removeBuildings, unbanUser } from "@/api/schema/admin";
import { POST as remove } from "@/app/api/admin/buildings/remove/route";
import { POST as ban } from "@/app/api/admin/users/[id]/ban/route";
import { POST as credit } from "@/app/api/admin/users/[id]/credit/route";
import { POST as unban } from "@/app/api/admin/users/[id]/unban/route";

import { addBuilding, createUser, readBuildings, readEvents, readProfile } from "../helpers/db.js";
import { call, expectFail, expectOk } from "../helpers/request.js";
import { signIn, signOut } from "../helpers/session.js";

let admin;

function post(handler, id, body) {
    return call(handler, { method: "POST", params: { id }, body });
}

beforeAll(async () => {
    admin = await createUser({ role: "admin" });
});

beforeEach(() => {
    signIn(admin);
});

describe.each([
    ["ban", ban, { reason: "test" }],
    ["unban", unban, {}],
    ["credit", credit, { amount: 1, reason: "test" }],
    ["remove buildings", remove, { building_ids: [randomUUID()], reason: "test" }],
])("guard: %s", (label, handler, body) => {
    test("needs a session", async () => {
        signOut();

        expectFail(await post(handler, randomUUID(), body), "NO_SESSION");
    });

    test.each(["user", "banned"])("rejects role %s", async (role) => {
        signIn(await createUser({ role }));

        expectFail(await post(handler, randomUUID(), body), "NOT_ADMIN");
    });

    test("rejects broken JSON", async () => {
        expectFail(await post(handler, randomUUID(), "{nope"), "INVALID_INPUT");
    });
});

describe("POST /admin/users/:id/credit", () => {
    test("adds gold and logs who did it", async () => {
        const user = await createUser({ gold: 10 });
        const response = await post(credit, user.id, { amount: 5, reason: "  gift  " });
        const data = expectOk(response, creditGold.data);
        const [event] = await readEvents(user, "gold_credited");

        expect(data.gold_balance).toBe(15);
        expect(event).toMatchObject({
            actor_id: admin.id,
            gold_delta: 5,
            reason: "gift",
        });
    });

    test.each([
        ["zero amount", { amount: 0, reason: "r" }, "amount"],
        ["negative amount", { amount: -5, reason: "r" }, "amount"],
        ["decimal amount", { amount: 1.5, reason: "r" }, "amount"],
        ["text amount", { amount: "5", reason: "r" }, "amount"],
        ["missing amount", { reason: "r" }, "amount"],
        ["amount over the database integer limit", { amount: 3000000000, reason: "r" }, "amount"],
        ["blank reason", { amount: 5, reason: "   " }, "reason"],
        ["missing reason", { amount: 5 }, "reason"],
    ])("rejects %s and changes nothing", async (label, body, field) => {
        const user = await createUser({ gold: 10 });

        expectFail(await post(credit, user.id, body), "INVALID_INPUT", [field]);

        const profile = await readProfile(user);

        expect(profile.gold_balance).toBe(10);
    });

    test("handles unknown and invalid ids", async () => {
        const body = { amount: 5, reason: "r" };

        expectFail(await post(credit, randomUUID(), body), "USER_NOT_FOUND");
        expectFail(await post(credit, "abc", body), "INVALID_INPUT", ["id"]);
    });
});

describe("POST /admin/users/:id/ban", () => {
    test("bans and keeps buildings by default", async () => {
        const user = await createUser();
        await addBuilding(user);

        const data = expectOk(await post(ban, user.id, { reason: "spam" }), banUser.data);
        const profile = await readProfile(user);

        expect(data).toEqual({ removed_count: 0, refunded_gold: 0 });
        expect(profile.role).toBe("banned");
        expect(await readBuildings(user)).toHaveLength(1);
        expect(await readEvents(user, "user_banned")).toHaveLength(1);
    });

    test.each([
        [false, 0],
        [true, 30],
    ])("removes buildings with refund %s", async (refund, gold) => {
        const user = await createUser();
        await addBuilding(user, { gold: 10 });
        await addBuilding(user, { gold: 20 });

        const body = { reason: "spam", remove_buildings: true, refund };
        const data = expectOk(await post(ban, user.id, body), banUser.data);
        const profile = await readProfile(user);

        expect(data).toEqual({ removed_count: 2, refunded_gold: gold });
        expect(profile.gold_balance).toBe(gold);
        expect(await readBuildings(user)).toHaveLength(0);
    });

    test("rejects refund without removal", async () => {
        const user = await createUser();

        expectFail(await post(ban, user.id, { reason: "r", refund: true }), "INVALID_INPUT", ["refund"]);
    });

    test.each(["admin", "banned"])("cannot ban a target with role %s", async (role) => {
        const user = await createUser({ role });

        expectFail(await post(ban, user.id, { reason: "r" }), "NOT_BANNABLE");
    });

    test("cannot ban yourself", async () => {
        expectFail(await post(ban, admin.id, { reason: "r" }), "NOT_BANNABLE");
    });

    test("rejects bad input", async () => {
        const user = await createUser();

        expectFail(await post(ban, user.id, { reason: " " }), "INVALID_INPUT", ["reason"]);
        expectFail(await post(ban, user.id, { reason: "r", refund: "yes" }), "INVALID_INPUT");
        expectFail(await post(ban, "abc", { reason: "r" }), "INVALID_INPUT", ["id"]);
        expectFail(await post(ban, randomUUID(), { reason: "r" }), "USER_NOT_FOUND");
    });
});

describe("POST /admin/users/:id/unban", () => {
    test.each([
        ["with", { reason: "appeal" }, "appeal"],
        ["without", {}, null],
    ])("unbans %s a reason", async (label, body, reason) => {
        const user = await createUser({ role: "banned" });
        const data = expectOk(await post(unban, user.id, body), unbanUser.data);
        const profile = await readProfile(user);
        const [event] = await readEvents(user, "user_unbanned");

        expect(data).toEqual({});
        expect(profile.role).toBe("user");
        expect(event.reason).toBe(reason);
    });

    test("rejects a user who is not banned or does not exist", async () => {
        const user = await createUser();

        expectFail(await post(unban, user.id, {}), "NOT_BANNED");
        expectFail(await post(unban, randomUUID(), {}), "NOT_BANNED");
    });

    test("rejects bad input", async () => {
        expectFail(await post(unban, "abc", {}), "INVALID_INPUT", ["id"]);
        expectFail(await post(unban, randomUUID(), { reason: " " }), "INVALID_INPUT", ["reason"]);
    });
});

describe("POST /admin/buildings/remove", () => {
    test("refunds each owner their own gold", async () => {
        const first = await createUser();
        const second = await createUser();
        const one = await addBuilding(first, { gold: 10 });
        const two = await addBuilding(second, { gold: 25 });

        const body = { building_ids: [one.id, two.id], reason: "r", refund: true };
        const data = expectOk(await post(remove, undefined, body), removeBuildings.data);
        const firstProfile = await readProfile(first);
        const secondProfile = await readProfile(second);

        expect(data).toEqual({ removed_count: 2, refunded_gold: 35 });
        expect(firstProfile.gold_balance).toBe(10);
        expect(secondProfile.gold_balance).toBe(25);
        expect(await readEvents(first, "building_removed")).toHaveLength(1);
    });

    test("does not refund by default and counts duplicates once", async () => {
        const user = await createUser();
        const building = await addBuilding(user);
        const body = { building_ids: [building.id, building.id], reason: "r" };
        const data = expectOk(await post(remove, undefined, body), removeBuildings.data);
        const profile = await readProfile(user);

        expect(data).toEqual({ removed_count: 1, refunded_gold: 0 });
        expect(profile.gold_balance).toBe(0);
    });

    test("removes nothing for an unknown id", async () => {
        const body = { building_ids: [randomUUID()], reason: "r" };
        const data = expectOk(await post(remove, undefined, body), removeBuildings.data);

        expect(data).toEqual({ removed_count: 0, refunded_gold: 0 });
    });

    test.each([
        ["empty list", { building_ids: [], reason: "r" }, "building_ids"],
        ["invalid id", { building_ids: ["abc"], reason: "r" }, "building_ids.0"],
        ["missing list", { reason: "r" }, "building_ids"],
        ["blank reason", { building_ids: [randomUUID()], reason: " " }, "reason"],
    ])("rejects %s", async (label, body, field) => {
        expectFail(await post(remove, undefined, body), "INVALID_INPUT", [field]);
    });
});
