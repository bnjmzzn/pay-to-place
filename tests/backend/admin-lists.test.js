// tests/backend/admin-lists.test.js
import { beforeAll, beforeEach, describe, expect, test } from "vitest";

import { buildings, topups, users } from "@/api/schema/admin";
import { adminEvents as events } from "@/api/schema/events";
import { GET as listBuildings } from "@/app/api/admin/buildings/route";
import { GET as listEvents } from "@/app/api/admin/events/route";
import { GET as listTopups } from "@/app/api/admin/topups/route";
import { GET as listUsers } from "@/app/api/admin/users/route";

import { BUILDING_TYPE, RUN, addBuilding, addEvent, addTopup, createUser } from "../helpers/db.js";
import { call, expectFail, expectOk } from "../helpers/request.js";
import { signIn, signOut } from "../helpers/session.js";

let admin;
let owner;
let other;
let older;
let newer;
let dated;

async function list(handler, schema, query) {
    return expectOk(await call(handler, { query }), schema.data);
}

function ids(page) {
    return page.items.map((item) => item.id);
}

beforeAll(async () => {
    admin = await createUser({ role: "admin", name: "adm" });
    owner = await createUser({ name: "a_b" });
    other = await createUser({ name: "axb" });
    older = await addBuilding(owner, { createdAt: new Date("2001-01-01") });
    newer = await addBuilding(owner, { createdAt: new Date("2002-01-01") });
    dated = [];

    for (const createdAt of [
        "2001-03-09T15:59:59Z",
        "2001-03-09T16:00:00Z",
        "2001-03-10T15:59:59Z",
        "2001-03-10T16:00:00Z",
    ]) {
        const topup = await addTopup(owner, { createdAt, status: "expired" });
        dated.push(topup.id);
    }

    await addTopup(owner, { status: "completed", createdAt: "2002-01-01T00:00:00Z" });
    await addEvent("user_banned", other, { actor: admin });
    await addEvent("topup_completed", owner, { goldDelta: 50, reason: null });
});

beforeEach(() => {
    signIn(admin);
});

describe.each([
    ["users", listUsers],
    ["topups", listTopups],
    ["buildings", listBuildings],
    ["events", listEvents],
])("guard and paging: %s", (label, handler) => {
    test("needs an admin", async () => {
        signOut();
        expectFail(await call(handler), "NO_SESSION");

        signIn(owner);
        expectFail(await call(handler), "NOT_ADMIN");
    });

    test.each([
        ["page", "0"],
        ["page", "1.5"],
        ["limit", "0"],
        ["limit", "101"],
        ["limit", "abc"],
    ])("rejects %s=%s", async (key, value) => {
        expectFail(await call(handler, { query: { [key]: value } }), "INVALID_INPUT", [key]);
    });

    test("rejects unknown query params", async () => {
        expectFail(await call(handler, { query: { nope: "1" } }), "INVALID_INPUT");
    });
});

describe("GET /admin/users", () => {
    test("searches without caring about case", async () => {
        const page = await list(listUsers, users, { search: RUN.toUpperCase() });

        expect(page.total).toBe(3);
        expect(page).toMatchObject({ page: 1, page_size: 20 });
    });

    test("treats _ % and backslash as plain text", async () => {
        const underscore = await list(listUsers, users, { search: `${RUN}a_b` });
        const percent = await list(listUsers, users, { search: `${RUN}%` });
        const backslash = await list(listUsers, users, { search: "\\" });

        expect(ids(underscore)).toEqual([owner.id]);
        expect(percent.total).toBe(0);
        expect(backslash.total).toBe(0);
    });

    test("pages newest first and survives a page past the end", async () => {
        const second = await list(listUsers, users, { search: RUN, limit: "2", page: "2" });
        const past = await list(listUsers, users, { search: RUN, limit: "2", page: "99" });

        expect(ids(second)).toEqual([admin.id]);
        expect(past).toMatchObject({ items: [], total: 3, page: 99 });
    });
});

describe("GET /admin/topups", () => {
    test("filters by username and status", async () => {
        const page = await list(listTopups, topups, {
            username: owner.username,
            status: "completed",
        });

        expect(page.total).toBe(1);
        expect(page.items[0].user).toEqual({ username: owner.username });
    });

    test("uses UTC+8 day limits and can sort oldest first", async () => {
        const page = await list(listTopups, topups, {
            username: owner.username,
            from: "2001-03-10",
            to: "2001-03-10",
            sort: "oldest",
        });

        expect(ids(page)).toEqual([dated[1], dated[2]]);
    });

    test("returns nothing for an unknown user", async () => {
        const page = await list(listTopups, topups, { username: `${RUN}ghost` });

        expect(page.total).toBe(0);
    });

    test.each([
        ["status", "paid"],
        ["from", "03-10-2001"],
        ["to", "2001-02-30"],
        ["sort", "price"],
        ["username", "a"],
    ])("rejects %s=%s", async (key, value) => {
        expectFail(await call(listTopups, { query: { [key]: value } }), "INVALID_INPUT", [key]);
    });
});

describe("GET /admin/buildings", () => {
    test("filters by owner and type, newest first", async () => {
        const page = await list(listBuildings, buildings, {
            owner: owner.username,
            type: BUILDING_TYPE,
        });

        expect(ids(page)).toEqual([newer.id, older.id]);
        expect(page.items[0].owner).toEqual({ username: owner.username });
    });

    test("returns nothing for an owner without buildings", async () => {
        const page = await list(listBuildings, buildings, { owner: other.username });

        expect(page.total).toBe(0);
    });

    test("rejects an unknown type", async () => {
        expectFail(await call(listBuildings, { query: { type: "nope" } }), "INVALID_INPUT", ["type"]);
    });
});

describe("GET /admin/events", () => {
    test("filters by target, actor and type", async () => {
        const page = await list(listEvents, events, {
            target: other.username,
            actor: admin.username,
            type: "user_banned",
        });

        expect(page.total).toBe(1);
        expect(page.items[0].actor).toEqual({ username: admin.username });
        expect(page.items[0].target).toEqual({ username: other.username });
    });

    test("keeps events that have no actor", async () => {
        const page = await list(listEvents, events, { target: owner.username });

        expect(page.total).toBe(1);
        expect(page.items[0].actor).toBeNull();
    });

    test("rejects an unknown type", async () => {
        expectFail(await call(listEvents, { query: { type: "nope" } }), "INVALID_INPUT", ["type"]);
    });
});
