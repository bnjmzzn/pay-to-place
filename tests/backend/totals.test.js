// tests/backend/totals.test.js
import { describe, expect, test } from "vitest";

import { stats } from "@/api/schema/admin";
import { leaderboard } from "@/api/schema/public";
import { GET as getStats } from "@/app/api/admin/stats/route";
import { GET as getLeaderboard } from "@/app/api/leaderboard/route";
import { LEADERBOARD_SIZE } from "@/lib/constants";

import { BUILDING_TYPE, addBuilding, addEvent, addTopup, createUser } from "../helpers/db.js";
import { call, expectFail, expectOk } from "../helpers/request.js";
import { signIn, signOut } from "../helpers/session.js";

const HUGE_GOLD = 2000000000;

describe("GET /leaderboard", () => {
    test("is public, sorted by gold then name, and capped", async () => {
        const users = [];

        for (let index = 0; index <= LEADERBOARD_SIZE; index += 1) {
            const user = await createUser({ name: `top${String(index).padStart(2, "0")}` });
            const gold = index < 2 ? HUGE_GOLD : HUGE_GOLD - index;

            await addBuilding(user, { gold });
            users.push(user);
        }

        signOut();

        const data = expectOk(await call(getLeaderboard), leaderboard.data);
        const names = data.leaders.map((leader) => leader.username);
        const expected = users
            .slice(0, LEADERBOARD_SIZE)
            .map((user) => user.username);

        expect(names).toEqual(expected);
        expect(data.leaders[0].gold).toBe(HUGE_GOLD);
    });
});

describe("GET /admin/stats", () => {
    test("needs an admin", async () => {
        signOut();
        expectFail(await call(getStats), "NO_SESSION");

        signIn(await createUser());
        expectFail(await call(getStats), "NOT_ADMIN");
    });

    test("counts buildings, gold, paid money and bans", async () => {
        signIn(await createUser({ role: "admin" }));

        const before = expectOk(await call(getStats), stats.data);
        const user = await createUser({ role: "banned" });

        await addBuilding(user);
        await addEvent("building_placed", user, { goldDelta: -70 });
        await addTopup(user, { status: "completed", php: 30 });
        await addTopup(user, { status: "pending", php: 999 });

        const after = expectOk(await call(getStats), stats.data);
        const typeBefore = before.buildings_by_type[BUILDING_TYPE] ?? 0;

        expect(after.total_buildings - before.total_buildings).toBe(1);
        expect(after.total_gold_spent - before.total_gold_spent).toBe(70);
        expect(after.total_php_raised - before.total_php_raised).toBe(30);
        expect(after.banned_count - before.banned_count).toBe(1);
        expect(after.buildings_by_type[BUILDING_TYPE] - typeBefore).toBe(1);
    });
});
