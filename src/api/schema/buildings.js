// src/api/schema/buildings.js
import { z } from "zod";

import {
    BUILDING_NAME_MAX,
    BUILDING_NAME_MIN,
    MAP_MAX,
    MAP_MIN,
} from "../../lib/constants.js";
import { BUILDINGS } from "../../lib/catalog.js";
import { count, id, pageQuery, paginated, timestamp } from "./common.js";

export const buildingType = z.enum(BUILDINGS.map((item) => item.id));

const coordinate = z
    .number()
    .int()
    .min(MAP_MIN)
    .max(MAP_MAX);

export const building = z.object({
    id,
    name: z.string(),
    building_type: z.string(),
    x: z
        .number()
        .int(),
    y: z
        .number()
        .int(),
    gold_spent: count,
    created_at: timestamp,
});

export const placeBuilding = {
    body: z.strictObject({
        building_type: buildingType,
        name: z
            .string()
            .trim()
            .min(BUILDING_NAME_MIN)
            .max(BUILDING_NAME_MAX),
        x: coordinate,
        y: coordinate,
    }),
    data: z.object({
        building,
        gold_balance: count,
    }),
};

export const myBuildings = {
    query: pageQuery,
    data: paginated(building),
};
