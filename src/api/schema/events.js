// src/api/schema/events.js
import { z } from "zod";

import { id, pageQuery, paginated, timestamp, username } from "./common.js";

const type = z.enum([
    "topup_completed",
    "building_placed",
    "building_removed",
    "gold_credited",
    "user_banned",
    "user_unbanned",
]);

const event = z.object({
    id,
    type,
    gold_delta: z
        .number()
        .int(),
    reason: z
        .string()
        .nullable(),
    data: z
        .record(z.string(), z.unknown())
        .nullable(),
    created_at: timestamp,
});

const profileName = z.object({ username: z.string() });

export const myEvents = {
    query: pageQuery.extend({
        view: z
            .enum(["gold", "moderation"])
            .default("gold"),
    }),
    data: paginated(event),
};

export const adminEvents = {
    query: pageQuery.extend({
        type: type.optional(),
        actor: username.optional(),
        target: username.optional(),
    }),
    data: paginated(event.extend({
        actor: profileName.nullable(),
        target: profileName,
    })),
};
