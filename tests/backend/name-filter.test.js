// tests/backend/name-filter.test.js
import { describe, expect, test } from "vitest";

import { POST as register } from "@/app/api/auth/register/route";
import { POST as place } from "@/app/api/buildings/route";
import { isNameAllowed } from "@/lib/server/filter";

import { BUILDING_TYPE, PRICE, RUN, createUser, freeCell } from "../helpers/db.js";
import { call, expectFail } from "../helpers/request.js";
import { signIn } from "../helpers/session.js";

describe("name filter", () => {
    test.each([
        "fuck",
        "FuCk you",
        "sh1t house",
        "zzblock",
        "My ZZBLOCK Tower",
        "qqban_77",
    ])("blocks %s", (name) => {
        expect(isNameAllowed(name)).toBe(false);
    });

    test.each([
        "Test House",
        "classic_home",
        "assassin",
        "Scunthorpe",
        "a b c",
    ])("allows %s", (name) => {
        expect(isNameAllowed(name)).toBe(true);
    });

    test("is applied to register", async () => {
        const body = {
            username: `${RUN}zzblock`,
            password: "password123",
            captcha_token: "ok",
        };

        expectFail(await call(register, { method: "POST", body }), "NAME_NOT_ALLOWED");
    });

    test("is applied to building names", async () => {
        signIn(await createUser({ gold: PRICE }));

        const body = {
            building_type: BUILDING_TYPE,
            name: "zzblock hut",
            ...await freeCell(),
        };

        expectFail(await call(place, { method: "POST", body }), "NAME_NOT_ALLOWED");
    });
});
