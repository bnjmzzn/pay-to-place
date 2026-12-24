// src/api/schema/webhooks.js
import { z } from "zod";

import { empty, id } from "./common.js";

export const paymentResult = z.object({
    topup_id: id,
    payment_id: z.string(),
    paid_php: z
        .number()
        .positive(),
});

export const paymentWebhook = {
    data: empty,
};
