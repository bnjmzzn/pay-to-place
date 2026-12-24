// src/app/api/admin/users/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireAdmin().
// 2. parseQuery(request, users.query).
// 3. Select profiles, filter username by search.
// 4. Newest first, .range(offset, offset + limit - 1), count: "exact". Return { items, total }.

const data = {
    items: [
        {
            id: "67676767-6767-4767-8767-676767676767",
            username: "person1",
            role: "user",
            gold_balance: 420,
            created_at: "2026-06-07T04:20:00Z",
        },
    ],
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NOT_ADMIN");
}
