// src/app/api/admin/topups/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireAdmin().
// 2. parseQuery(request, topups.query).
// 3. Select topups with user:profiles(username).
// 4. Filter status, username, from, to. Order by sort.
// 5. .range(), count: "exact". Return { items, total }.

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
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NOT_ADMIN");
}
