// src/app/api/topups/me/route.js
import { fail, success } from "@/lib/server/response";

// !TODO own topups
// 1. Guard: requireUser(), return result.error if set.
// 2. parseQuery(request, myTopups.query).
// 3. topups: id, php_amount, gold_amount, status, checkout_url, expires_at, created_at. Filter user_id = profile.id.
// 4. status: eq. from, to: filterByDate().
// 5. Run paginate(buildQuery, input.data) from "@/lib/server/list". buildQuery returns a new filtered query using count: "exact".
// 6. On error: return resolveError(error, "GET /topups/me"). Else success(data), already { items, page, page_size, total }.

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
    page: 1,
    page_size: 20,
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NO_SESSION");
}
