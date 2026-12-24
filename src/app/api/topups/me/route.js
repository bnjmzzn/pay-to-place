// src/app/api/topups/me/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireUser().
// 2. parseQuery(request, myTopups.query).
// 3. Select own topups, filtered by status, from, to.
// 4. Newest first, .range(offset, offset + limit - 1), count: "exact". Return { items, total }.

const data = {
    items: [
        {
            id: "42042042-0420-4420-8420-042042042042",
            php_amount: 69,
            gold_amount: 69,
            status: "pending",
            checkout_url: "https://example.com/checkout",
            expires_at: "2026-06-07T04:20:00Z",
            created_at: "2026-06-07T04:20:00Z",
        },
    ],
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NO_SESSION");
}
