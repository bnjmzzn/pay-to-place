// src/app/api/webhooks/payment/route.js
import { fail, success } from "@/lib/server/response";

// 1. parseWebhook(request). BAD_SIGNATURE if verification fails.
// 2. Return success for null (other events).
// 3. parseInput(paymentResult, result).
// 4. rpc("complete_topup") with topup_id, payment_id, paid_php.
// 5. Return success, including for duplicates.

const data = {};

export async function POST(request) {
    return success(data);
    // return fail("BAD_SIGNATURE");
}
