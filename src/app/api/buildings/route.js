// src/app/api/buildings/route.js
import { placeBuilding } from "@/api/schema/buildings";
import { BUILDING_PRICES } from "@/lib/constants";
import { requireUser } from "@/lib/server/auth";
import { isNameAllowed } from "@/lib/server/filter";
import { parseBody } from "@/lib/server/request";
import { fail, serverError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

const RPC_ERRORS = ["USER_NOT_FOUND", "BANNED", "CELL_TAKEN", "LOW_GOLD"];

// 1. requireUser(). BANNED for banned users.
// 2. parseBody(request, placeBuilding.body).
// 3. Run the name filter.
// 4. rpc("place_building") with p_price from BUILDING_PRICES[building_type].
// 5. Map error.message from the RPC to fail().

export async function POST(request) {
    const user = await requireUser();

    if (user.error) {
        return user.error;
    }

    if (user.profile.role === "banned") {
        return fail("BANNED");
    }

    const input = await parseBody(request, placeBuilding.body);

    if (input.error) {
        return input.error;
    }

    const { building_type: buildingType, name, x, y } = input.data;

    if (!isNameAllowed(name)) {
        return fail("INVALID_INPUT");
    }

    const admin = createAdminClient();
    const { data, error } = await admin.rpc("place_building", {
        p_user_id: user.profile.id,
        p_type: buildingType,
        p_name: name,
        p_x: x,
        p_y: y,
        p_price: BUILDING_PRICES[buildingType],
    });

    if (!error) {
        return success(data);
    }

    if (RPC_ERRORS.includes(error.message)) {
        return fail(error.message);
    }

    console.error(error);

    return serverError();
}
