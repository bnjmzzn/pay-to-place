// src/app/api/auth/login/route.js
import { login } from "@/api/schema/auth";
import { getProfile, toEmail } from "@/lib/server/auth";
import { parseBody } from "@/lib/server/request";
import { resolveError, serverError, success } from "@/lib/server/response";
import { createClient } from "@/lib/server/supabase";

export async function POST(request) {
    const input = await parseBody(request, login.body);

    if (input.error) {
        return input.error;
    }

    const { username, password, captcha_token: captchaToken } = input.data;
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
        email: toEmail(username),
        password,
        options: { captchaToken },
    });

    if (error) {
        return resolveError(error, "POST /auth/login");
    }

    const profile = await getProfile(data.user.id);

    if (profile.error) {
        return serverError(profile.error, "POST /auth/login");
    }

    return success(profile.data);
}
