// src/api/schema/auth.js
import { z } from "zod";

import { PASSWORD_MAX, PASSWORD_MIN } from "../../lib/constants.js";
import { captchaToken, count, id, role, username } from "./common.js";

const credentials = z.strictObject({
    username,
    password: z
        .string()
        .min(PASSWORD_MIN)
        .max(PASSWORD_MAX),
    captcha_token: captchaToken,
});

const user = z.object({
    id,
    username: z.string(),
    role,
    gold_balance: count,
    ban_reason: z
        .string()
        .nullable(),
});

export const register = {
    body: credentials,
    data: user,
};

export const login = {
    body: credentials,
    data: user,
};

export const me = {
    data: user,
};
