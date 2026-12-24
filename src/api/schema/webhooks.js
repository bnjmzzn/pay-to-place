// src/api/schema/webhooks.js
import { z } from "zod";

import { empty, id } from "./common.js";

export const payrexEvent = z.looseObject({
    id: z.string(),
    type: z.string(),
    data: z.looseObject({
        resource: z.looseObject({ id: z.string() }),
    }),
});

export const paidResource = z.looseObject({
    id: z.string(),
    amount_received: z
        .number()
        .int()
        .positive(),
    metadata: z.looseObject({ topup_id: id }),
});

export const payrexWebhook = {
    body: payrexEvent,
    data: empty,
};
