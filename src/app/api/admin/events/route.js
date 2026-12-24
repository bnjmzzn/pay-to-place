// src/app/api/admin/events/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireAdmin().
// 2. parseQuery(request, adminEvents.query).
// 3. Select events with actor:profiles!actor_id(username) and target:profiles!target_user_id(username).
// 4. Filter type, actor, target.
// 5. Newest first, .range(offset, offset + limit - 1), count: "exact". Return { items, total }.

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
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NOT_ADMIN");
}
