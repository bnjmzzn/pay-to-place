// src/app/api/auth/login/route.js
import { fail, success } from "@/lib/server/response";

// 1. parseBody(request, login.body).
// 2. createClient().auth.signInWithPassword with email username@<domain>, password, options: { captchaToken }.
// 3. Do not verify the captcha yourself. Use Supabase auth, and the token works once.
// 4. Read and return the profile. The helper sets the session cookies.

const data = {
    id: "67676767-6767-4767-8767-676767676767",
    username: "person1",
    role: "user",
    gold_balance: 420,
};

export async function POST(request) {
    return success(data);
    // return fail("BAD_CREDENTIALS");
    // return fail("RATE_LIMITED");
}
