// src/app/api/admin/buildings/route.js
import { fail, success } from "@/lib/server/response";

// !TODO building list
// 1. Guard: requireAdmin(), return result.error if set.
// 2. parseQuery(request, buildings.query).
// 3. buildings: id, name, building_type, x, y, gold_spent, created_at, owner:profiles(username).
// 4. type: eq building_type. owner: use profiles!inner and eq("owner.username").
// 5. Run paginate(buildQuery, input.data) from "@/lib/server/list". buildQuery returns a new filtered query using count: "exact".
// 6. On error: return resolveError(error, "GET /admin/buildings"). Else success(data), already { items, page, page_size, total }.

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
    page: 1,
    page_size: 20,
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NOT_ADMIN");
}
