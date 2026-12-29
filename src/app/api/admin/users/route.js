// src/app/api/admin/users/route.js
import { fail, success } from "@/lib/server/response";

// !TODO user list
// 1. Guard: requireAdmin(), return result.error if set.
// 2. parseQuery(request, users.query).
// 3. profiles: id, username, role, gold_balance, created_at.
// 4. search: ilike on username, escape "\", "%" and "_" first.
// 5. Run paginate(buildQuery, input.data) from "@/lib/server/list". buildQuery returns a new filtered query using count: "exact".
// 6. On error: return resolveError(error, "GET /admin/users"). Else success(data), already { items, page, page_size, total }.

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
    page: 1,
    page_size: 20,
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NOT_ADMIN");
}
