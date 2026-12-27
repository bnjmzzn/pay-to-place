// src/app/api/auth/register/route.js
import { register } from "@/api/schema/auth";
import { getProfile, toEmail } from "@/lib/server/auth";
import { verifyCaptcha } from "@/lib/server/captcha";
import { isNameAllowed } from "@/lib/server/filter";
import { parseBody } from "@/lib/server/request";
import { fail, serverError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

export async function POST(request) {
    const input = await parseBody(request, register.body);

    if (input.error) {
        return input.error;
    }

    const { username, password, captcha_token: captchaToken } = input.data;
    const isHuman = await verifyCaptcha(captchaToken);

    if (!isHuman) {
        return fail("INVALID_INPUT");
    }

    if (!isNameAllowed(username)) {
        return fail("INVALID_INPUT");
    }

    const admin = createAdminClient();
    const existing = await admin
        .from("profiles")
        .select("id")
        .eq("username", username)
        .maybeSingle();

    if (existing.error) {
        return serverError(existing.error);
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

    if (error?.code === "email_exists") {
        return fail("USERNAME_TAKEN");
    }

    if (error) {
        return serverError(error);
    }

    const profile = await getProfile(data.user.id);

    if (profile.error) {
        return serverError(profile.error);
    }

    return success(profile.data);
}
