// src/app/api/admin/topups/route.js
import { fail, success } from "@/lib/server/response";

// !TODO topup list
// 1. Guard: requireAdmin(), return result.error if set.
// 2. parseQuery(request, topups.query).
// 3. topups: id, php_amount, gold_amount, status, checkout_url, expires_at, created_at, user:profiles(username).
// 4. status: eq. username: use profiles!inner and eq("user.username"). from, to: filterByDate(). sort: handled by paginate().
// 5. Run paginate(buildQuery, input.data) from "@/lib/server/list". buildQuery returns a new filtered query using count: "exact".
// 6. On error: return resolveError(error, "GET /admin/topups"). Else success(data), already { items, page, page_size, total }.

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
            user: {
                username: "person1",
            },
        },
    ],
    page: 1,
    page_size: 20,
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NOT_ADMIN");
}
