// src/app/api/webhooks/payrex/route.js
import { fail, success } from "@/lib/server/response";

// 1. Read the raw body with request.text(), then verifySignature(). BAD_SIGNATURE if invalid.
// 2. parseInput(payrexEvent, JSON.parse(rawBody)).
// 3. Only act on payment_intent.succeeded; return success for other types.
// 4. Parse data.resource with paidResource.
// 5. rpc("complete_topup") with metadata.topup_id, resource.id, amount_received / 100.
// 6. Return success, including for duplicates.

const data = {};

export async function POST(request) {
    return success(data);
    // return fail("BAD_SIGNATURE");
}
