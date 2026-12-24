// src/app/api/admin/buildings/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireAdmin().
// 2. parseQuery(request, buildings.query).
// 3. Select buildings with owner:profiles(username).
// 4. Filter owner and type.
// 5. Newest first, .range(offset, offset + limit - 1), count: "exact". Return { items, total }.

const data = {
    items: [
        {
            id: "69696969-6969-4969-a969-696969696969",
            name: "building1",
            building_type: "house",
            x: 6,
            y: 7,
            gold_spent: 69,
            created_at: "2026-06-07T04:20:00Z",
            owner: {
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
