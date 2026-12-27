// src/api/schema/webhooks.js
import { z } from "zod";

import { empty, id } from "./common.js";

export const paymentResult = z.discriminatedUnion("status", [
    z.object({
        status: z.literal("completed"),
        topup_id: id,
        payment_id: z.string(),
        paid_php: z
            .number()
            .positive(),
    }),
    z.object({
        status: z.literal("expired"),
        topup_id: id,
    }),
]);

export const paymentWebhook = {
    data: empty,
};
