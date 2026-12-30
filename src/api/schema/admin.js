// src/api/schema/admin.js
import { z } from "zod";

import { building, buildingType } from "./buildings.js";
import {
    count,
    empty,
    id,
    idParams,
    pageQuery,
    paginated,
    reason,
    role,
    timestamp,
    username,
} from "./common.js";
import { filters, topup } from "./topups.js";

const profileName = z.object({ username: z.string() });

const removal = z.object({
    removed_count: count,
    refunded_gold: count,
});

export const users = {
    query: pageQuery.extend({
        search: z
            .string()
            .trim()
            .toLowerCase()
            .optional(),
    }),
    data: paginated(z.object({
        id,
        username: z.string(),
        role,
        gold_balance: count,
        created_at: timestamp,
    })),
};

export const topups = {
    query: pageQuery.extend({
        ...filters,
        username: username.optional(),
        sort: z
            .enum(["newest", "oldest"])
            .default("newest"),
    }),
    data: paginated(topup.extend({ user: profileName })),
};

export const buildings = {
    query: pageQuery.extend({
        owner: username.optional(),
        type: buildingType.optional(),
    }),
    data: paginated(building.extend({ owner: profileName })),
};

export const stats = {
    data: z.object({
        total_buildings: count,
        total_gold_spent: count,
        total_php_raised: count,
        buildings_by_type: z.record(z.string(), count),
        banned_count: count,
    }),
};

export const banUser = {
    params: idParams,
    body: z
        .strictObject({
            reason,
            remove_buildings: z
                .boolean()
                .default(false),
            refund: z
                .boolean()
                .default(false),
        })
        .refine(
            (body) => {
                return body.remove_buildings || !body.refund;
            },
            { path: ["refund"] },
        ),
    data: removal,
};

export const unbanUser = {
    params: idParams,
    body: z.strictObject({ reason: reason.optional() }),
    data: empty,
};

export const creditGold = {
    params: idParams,
    body: z.strictObject({
        amount: z
            .number()
            .int()
            .positive()
            .max(2147483647),
        reason,
    }),
    data: z.object({ gold_balance: count }),
};

export const removeBuildings = {
    body: z.strictObject({
        building_ids: z
            .array(id)
            .min(1),
        reason,
        refund: z
            .boolean()
            .default(false),
    }),
    data: removal,
};
