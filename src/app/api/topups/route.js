// src/app/api/topups/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireUser(). BANNED for banned users.
// 2. parseBody(request, createTopup.body).
// 3. verifyCaptcha(captcha_token).
// 4. If an unexpired pending topup exists, return it.
// 5. Insert a topup with amounts from GOLD_PACKAGES[package_id].
// 6. createCheckoutSession(), save payrex_reference_id and checkout_url.

const data = {
    id: "42042042-0420-4420-8420-042042042042",
    checkout_url: "https://example.com/checkout",
};

export async function POST(request) {
    return success(data);
    // return fail("NO_SESSION");
    // return fail("BANNED");
}
