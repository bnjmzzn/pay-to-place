// src/app/api/auth/login/route.js
import { login } from "@/api/schema/auth";
import { getProfile, toEmail } from "@/lib/server/auth";
import { parseBody } from "@/lib/server/request";
import { fail, serverError, success } from "@/lib/server/response";
import { createClient } from "@/lib/server/supabase";

// 1. parseBody(request, login.body).
// 2. createClient().auth.signInWithPassword with email username@<domain>, password, options: { captchaToken }.
// 3. Do not verify the captcha yourself. Use Supabase auth, and the token works once.
// 4. Read and return the profile. The helper sets the session cookies.

function loginFailure(error) {
    if (error.status === 429) {
        return fail("RATE_LIMITED");
    }

    if (error.code === "captcha_failed") {
        return fail("INVALID_INPUT");
    }

    if (error.code === "invalid_credentials") {
        return fail("BAD_CREDENTIALS");
    }

    return serverError(error);
}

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
        return loginFailure(error);
    }

    const profile = await getProfile(data.user.id);

    if (profile.error) {
        return serverError(profile.error);
    }

    return success(profile.data);
}
