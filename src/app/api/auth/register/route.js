// src/app/api/auth/register/route.js
import { fail, success } from "@/lib/server/response";

// 1. parseBody(request, register.body).
// 2. verifyCaptcha(captcha_token), then run the name filter on username.
// 3. USERNAME_TAKEN if the username is already in profiles.
// 4. createAdminClient().auth.admin.createUser with email username@<domain>, password, email_confirm: true, user_metadata: { username }.
// 5. A database trigger creates the profile. No session; the frontend sends the user to login.

const data = {
    id: "67676767-6767-4767-8767-676767676767",
    username: "person1",
    role: "user",
    gold_balance: 420,
};

export async function POST(request) {
    return success(data);
    // return fail("INVALID_INPUT");
    // return fail("USERNAME_TAKEN");
}
