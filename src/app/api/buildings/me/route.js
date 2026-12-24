// src/app/api/buildings/me/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireUser().
// 2. parseQuery(request, myBuildings.query).
// 3. Select own buildings.
// 4. Newest first, .range(offset, offset + limit - 1), count: "exact". Return { items, total }.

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
    total: 67,
};

export async function GET(request) {
    return success(data);
    // return fail("NO_SESSION");
}
