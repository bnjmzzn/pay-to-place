// src/app/api/buildings/me/route.js
import { fail, success } from "@/lib/server/response";

// !TODO own buildings
// 1. Guard: requireUser(), return result.error if set.
// 2. parseQuery(request, myBuildings.query).
// 3. buildings: id, name, building_type, x, y, gold_spent, created_at. Filter user_id = profile.id.
// 4. Run paginate(buildQuery, input.data) from "@/lib/server/list". buildQuery returns a new filtered query using count: "exact".
// 5. On error: return resolveError(error, "GET /buildings/me"). Else success(data), already { items, page, page_size, total }.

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
