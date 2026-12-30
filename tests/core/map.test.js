// tests/core/map.test.js
import { expect, test } from "vitest";

import { map } from "@/api/schema/public";
import { GET } from "@/app/api/map/route";

import { addBuilding, createUser } from "../helpers/db.js";
import { call, expectOk } from "../helpers/request.js";

test("GET /map is public and shows each building with its owner", async () => {
    const user = await createUser();
    const building = await addBuilding(user);
    const data = expectOk(await call(GET), map.data);
    const found = data.buildings.find((item) => item.id === building.id);

    expect(found).toMatchObject({
        owner: user.username,
        x: building.x,
        y: building.y,
    });
});
