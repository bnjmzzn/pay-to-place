// tests/core/buildings.test.js
import { beforeEach, describe, expect, test } from "vitest";

import { placeBuilding } from "@/api/schema/buildings";
import { POST } from "@/app/api/buildings/route";
import { BUILDING_NAME_MAX, BUILDING_NAME_MIN, MAP_MAX, MAP_MIN } from "@/lib/constants";

import {
    BUILDING_TYPE,
    PRICE,
    createUser,
    freeCell,
    readBuildings,
    readEvents,
    readProfile,
} from "../helpers/db.js";
import { call, expectFail, expectOk } from "../helpers/request.js";
import { signIn, signOut } from "../helpers/session.js";

async function send(overrides) {
    const body = {
        building_type: BUILDING_TYPE,
        name: "Test House",
        ...await freeCell(),
        ...overrides,
    };

    return call(POST, { method: "POST", body });
}

async function signInNew(options) {
    const user = await createUser(options);
    signIn(user);

    return user;
}

describe("POST /buildings", () => {
    beforeEach(signOut);

    test("needs a session", async () => {
        expectFail(await send(), "NO_SESSION");
    });

    test("blocks banned users", async () => {
        await signInNew({ role: "banned", gold: PRICE });

        expectFail(await send(), "BANNED");
    });

    test("places a building, takes gold and logs it", async () => {
        const user = await signInNew({ gold: PRICE });
        const data = expectOk(await send(), placeBuilding.data);
        const events = await readEvents(user, "building_placed");

        expect(data.gold_balance).toBe(0);
        expect(events).toHaveLength(1);
        expect(events[0].gold_delta).toBe(-PRICE);
    });

    test("rejects low gold and places nothing", async () => {
        const user = await signInNew({ gold: PRICE - 1 });

        expectFail(await send(), "LOW_GOLD");
        expect(await readBuildings(user)).toHaveLength(0);
    });

    test("rejects a taken cell and keeps the gold", async () => {
        const user = await signInNew({ gold: PRICE * 2 });
        const cell = await freeCell();

        expectOk(await send(cell));
        expectFail(await send(cell), "CELL_TAKEN");

        const profile = await readProfile(user);

        expect(profile.gold_balance).toBe(PRICE);
    });

    test.each([
        ["x below the map", { x: MAP_MIN - 1 }, "x"],
        ["x above the map", { x: MAP_MAX + 1 }, "x"],
        ["y above the map", { y: MAP_MAX + 1 }, "y"],
        ["decimal x", { x: 1.5 }, "x"],
        ["text y", { y: "1" }, "y"],
        ["unknown type", { building_type: "nope" }, "building_type"],
        ["short name", { name: "a".repeat(BUILDING_NAME_MIN - 1) }, "name"],
        ["long name", { name: "a".repeat(BUILDING_NAME_MAX + 1) }, "name"],
        ["blank name", { name: "      " }, "name"],
    ])("rejects %s", async (label, overrides, field) => {
        await signInNew({ gold: PRICE });

        expectFail(await send(overrides), "INVALID_INPUT", [field]);
    });

    test("rejects a client supplied price", async () => {
        await signInNew({ gold: PRICE });

        expectFail(await send({ price: 1 }), "INVALID_INPUT");
    });
});
