// src/api/schema/public.js
import { z } from "zod";

import { building } from "./buildings.js";
import { count, id } from "./common.js";

export const map = {
    data: z.object({
        buildings: z.array(building.extend({
            user_id: id,
            owner: z.string(),
        })),
    }),
};

export const leaderboard = {
    data: z.object({
        leaders: z.array(z.object({
            username: z.string(),
            gold: count,
        })),
    }),
};
