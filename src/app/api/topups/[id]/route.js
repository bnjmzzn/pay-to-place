// src/app/api/topups/[id]/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireUser().
// 2. parseInput(getTopup.params, await params).
// 3. Select by id AND user_id, so users cannot read each other's.
// 4. TOPUP_NOT_FOUND if there is no row.

const data = {
    id: "42042042-0420-4420-8420-042042042042",
    php_amount: 69,
    gold_amount: 69,
    status: "pending",
    checkout_url: "https://example.com/checkout",
    expires_at: "2026-06-07T04:20:00Z",
    created_at: "2026-06-07T04:20:00Z",
};

export async function GET(request, { params }) {
    return success(data);
    // return fail("NO_SESSION");
    // return fail("TOPUP_NOT_FOUND");
}
