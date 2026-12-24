// src/app/api/events/me/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireUser().
// 2. parseQuery(request, myEvents.query).
// 3. Select events where target_user_id is the user.
// 4. view=gold: topup_completed, building_placed, gold_credited. view=moderation: building_removed, user_banned, user_unbanned.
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
        },
    ],
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NO_SESSION");
}
