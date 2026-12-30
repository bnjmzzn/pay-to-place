// src/api/schema/common.js
import { z } from "zod";

import {
    PAGE_LIMIT_DEFAULT,
    PAGE_LIMIT_MAX,
    USERNAME_MAX,
    USERNAME_MIN,
} from "../../lib/constants.js";

export const id = z.uuid();
export const count = z
    .number()
    .int()
    .min(0);
export const timestamp = z.iso.datetime({ offset: true });
export const username = z
    .string()
    .trim()
    .toLowerCase()
    .min(USERNAME_MIN)
    .max(USERNAME_MAX)
    .regex(/^[a-z0-9_]+$/);
export const role = z.enum(["user", "admin", "banned"]);
export const reason = z
    .string()
    .trim()
    .min(1);
export const captchaToken = z
    .string()
    .min(1);

export const idParams = z.strictObject({ id });
export const empty = z.strictObject({});

export const pageQuery = z.strictObject({
    page: z.coerce
        .number()
        .int()
        .min(1)
        .default(1),
    limit: z.coerce
        .number()
        .int()
        .min(1)
        .max(PAGE_LIMIT_MAX)
        .default(PAGE_LIMIT_DEFAULT),
});

export function paginated(item) {
    return z.object({
        items: z.array(item),
        page: count,
        page_size: count,
        total: count,
    });
}

export function jsend(data) {
    return z.discriminatedUnion("status", [
        z.object({
            status: z.literal("success"),
            data,
        }),
        z.object({
            status: z.literal("fail"),
            data: z.object({
                code: z.string(),
                message: z.string(),
                fields: z
                    .array(z.string())
                    .optional(),
            }),
        }),
        z.object({
            status: z.literal("error"),
            message: z.string(),
        }),
    ]);
}
