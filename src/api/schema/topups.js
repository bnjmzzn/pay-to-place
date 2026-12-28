// src/api/schema/topups.js
import { z } from "zod";

import { TOPUP_PACKAGES } from "../../lib/catalog.js";
import { captchaToken, count, id, idParams, pageQuery, paginated, timestamp } from "./common.js";

export const status = z.enum(["pending", "completed", "failed", "expired"]);

export const topup = z.object({
    id,
    php_amount: count,
    gold_amount: count,
    status,
    checkout_url: z
        .url()
        .nullable(),
    expires_at: timestamp,
    created_at: timestamp,
});

export const filters = {
    status: status.optional(),
    from: z.iso
        .date()
        .optional(),
    to: z.iso
        .date()
        .optional(),
};

export const createTopup = {
    body: z.strictObject({
        package_id: z.enum(TOPUP_PACKAGES.map((item) => item.id)),
        captcha_token: captchaToken,
    }),
    data: z.object({
        id,
        checkout_url: z.url(),
    }),
};

export const myTopups = {
    query: pageQuery.extend(filters),
    data: paginated(topup),
};

export const getTopup = {
    params: idParams,
    data: topup,
};
