// tests/backend/user-history.test.js
import { beforeAll, beforeEach, describe, expect, test } from "vitest";

import { myBuildings } from "@/api/schema/buildings";
import { myEvents } from "@/api/schema/events";
import { myTopups } from "@/api/schema/topups";
import { GET as getBuildings } from "@/app/api/buildings/me/route";
import { GET as getEvents } from "@/app/api/events/me/route";
import { GET as getTopups } from "@/app/api/topups/me/route";

import { addBuilding, addEvent, addTopup, createUser } from "../helpers/db.js";
import { call, expectFail, expectOk } from "../helpers/request.js";
import { signIn, signOut } from "../helpers/session.js";

let user;

async function list(handler, schema, query) {
    return expectOk(await call(handler, { query }), schema.data);
}

beforeAll(async () => {
    user = await createUser();

    const stranger = await createUser();

    for (const owner of [user, stranger]) {
        await addBuilding(owner);
        await addTopup(owner, { status: "expired", createdAt: "2001-03-09T16:00:00Z" });
        await addTopup(owner, { status: "completed", createdAt: "2001-03-10T16:00:00Z" });
        await addEvent("building_placed", owner, { actor: owner, goldDelta: -50, reason: null });
        await addEvent("user_banned", owner);
        await addEvent("user_unbanned", owner);
        await addEvent("building_removed", owner);
        await addEvent("gold_credited", owner, { goldDelta: 5 });
    }
});

beforeEach(() => {
    signIn(user);
});

describe.each([
    ["events", getEvents],
    ["topups", getTopups],
    ["buildings", getBuildings],
])("GET /%s/me guard", (label, handler) => {
    test("needs a session", async () => {
        signOut();

        expectFail(await call(handler), "NO_SESSION");
    });

    test("rejects bad paging and attempts to pick another user", async () => {
        expectFail(await call(handler, { query: { limit: "101" } }), "INVALID_INPUT", ["limit"]);
        expectFail(await call(handler, { query: { user_id: user.id } }), "INVALID_INPUT");
    });
});

describe("GET /events/me", () => {
    test("shows only own gold changes by default and hides the actor", async () => {
        const page = await list(getEvents, myEvents);
        const types = page.items
            .map((item) => item.type)
            .sort();

        expect(types).toEqual(["building_placed", "gold_credited"]);

        for (const item of page.items) {
            expect(item).not.toHaveProperty("actor_id");
            expect(item).not.toHaveProperty("actor");
        }
    });

    test("shows moderation history", async () => {
        const page = await list(getEvents, myEvents, { view: "moderation" });
        const types = page.items
            .map((item) => item.type)
            .sort();

        expect(types).toEqual(["building_removed", "gold_credited", "user_banned", "user_unbanned"]);
    });

    test("rejects an unknown view", async () => {
        expectFail(await call(getEvents, { query: { view: "all" } }), "INVALID_INPUT", ["view"]);
    });
});

describe("GET /topups/me", () => {
    test("shows only own topups", async () => {
        const page = await list(getTopups, myTopups);

        expect(page.total).toBe(2);
    });

    test.each([
        [{ status: "completed" }, "completed"],
        [{ from: "2001-03-11" }, "completed"],
        [{ to: "2001-03-10" }, "expired"],
    ])("filters by %o", async (query, status) => {
        const page = await list(getTopups, myTopups, query);

        expect(page.total).toBe(1);
        expect(page.items[0].status).toBe(status);
    });
});

describe("GET /buildings/me", () => {
    test("shows only own buildings", async () => {
        const page = await list(getBuildings, myBuildings);

        expect(page.total).toBe(1);
    });
});
