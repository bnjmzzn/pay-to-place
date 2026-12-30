// src/app/api/auth/register/route.js
import { register } from "@/api/schema/auth";
import { getProfile, toEmail } from "@/lib/server/auth";
import { verifyCaptcha } from "@/lib/server/captcha";
import { isNameAllowed } from "@/lib/server/filter";
import { parseBody } from "@/lib/server/request";
import { fail, resolveError, serverError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

export async function POST(request) {
    const input = await parseBody(request, register.body);

    if (input.error) {
        return input.error;
    }

    const { username, password, captcha_token: captchaToken } = input.data;
    const isHuman = await verifyCaptcha(captchaToken);

    if (!isHuman) {
        return fail("CAPTCHA_FAILED");
    }

    if (!isNameAllowed(username)) {
        return fail("NAME_NOT_ALLOWED");
    }

    const admin = createAdminClient();
    const existing = await admin
        .from("profiles")
        .select("id")
        .eq("username", username)
        .maybeSingle();

    if (existing.error) {
        return serverError(existing.error, "POST /auth/register");
    }

    if (existing.data) {
        return fail("USERNAME_TAKEN");
    }

    const { data, error } = await admin.auth.admin.createUser({
        email: toEmail(username),
        password,
        email_confirm: true,
        user_metadata: { username },
    });

    if (error) {
        return resolveError(error, "POST /auth/register");
    }

    const profile = await getProfile(data.user.id);

    if (profile.error) {
        return serverError(profile.error, "POST /auth/register");
    }

    return success(profile.data);
}
