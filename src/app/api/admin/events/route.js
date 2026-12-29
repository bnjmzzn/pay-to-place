// src/app/api/admin/events/route.js
import { fail, success } from "@/lib/server/response";

// !TODO event log
// 1. Guard: requireAdmin(), return result.error if set.
// 2. parseQuery(request, adminEvents.query).
// 3. events: id, type, gold_delta, reason, data, created_at, actor:profiles!actor_id(username), target:profiles!target_user_id(username).
// 4. type: eq. actor, target: add !inner to that relation only when filtering by it.
// 5. Run paginate(buildQuery, input.data) from "@/lib/server/list". buildQuery returns a new filtered query using count: "exact".
// 6. On error: return resolveError(error, "GET /admin/events"). Else success(data), already { items, page, page_size, total }.

const data = {
    items: [
        {
            id: "13371337-1337-4337-9337-133713371337",
            type: "building_placed",
            gold_delta: -69,
            reason: null,
            data: {
                name: "building1",
                x: 6,
                y: 7,
            },
            created_at: "2026-06-07T04:20:00Z",
            actor: {
                username: "person1",
            },
            target: {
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
