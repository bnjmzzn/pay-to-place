// src/app/api/events/me/route.js
import { fail, success } from "@/lib/server/response";

// !TODO own history
// 1. Guard: requireUser(), return result.error if set.
// 2. parseQuery(request, myEvents.query).
// 3. events: id, type, gold_delta, reason, data, created_at. Never select actor_id. Filter target_user_id = profile.id.
// 4. view=gold: gold_delta is not 0.
// 5. view=moderation: user_banned, user_unbanned, building_removed, gold_credited.
// 6. Run paginate(buildQuery, input.data) from "@/lib/server/list". buildQuery returns a new filtered query using count: "exact".
// 7. On error: return resolveError(error, "GET /events/me"). Else success(data), already { items, page, page_size, total }.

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
