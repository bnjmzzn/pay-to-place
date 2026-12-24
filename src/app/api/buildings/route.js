// src/app/api/buildings/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireUser(). BANNED for banned users.
// 2. parseBody(request, placeBuilding.body).
// 3. Run the name filter.
// 4. rpc("place_building") with p_price from BUILDING_PRICES[building_type].
// 5. Map error.message from the RPC to fail().

const data = {
    building: {
        id: "69696969-6969-4969-a969-696969696969",
        name: "building1",
        building_type: "house",
        x: 6,
        y: 7,
        gold_spent: 69,
        created_at: "2026-06-07T04:20:00Z",
    },
    gold_balance: 420,
};

export async function POST(request) {
    return success(data);
    // return fail("NO_SESSION");
    // return fail("BANNED");
    // return fail("CELL_TAKEN");
    // return fail("LOW_GOLD");
}
