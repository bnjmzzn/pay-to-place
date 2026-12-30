// src/app/api/buildings/route.js
import { placeBuilding } from "@/api/schema/buildings";
import { BUILDINGS } from "@/lib/catalog";
import { requireUser } from "@/lib/server/auth";
import { isNameAllowed } from "@/lib/server/filter";
import { parseBody } from "@/lib/server/request";
import { fail, resolveError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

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
        return fail("NAME_NOT_ALLOWED");
    }

    const { price } = BUILDINGS.find((item) => item.id === buildingType);
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("place_building", {
        p_user_id: user.profile.id,
        p_type: buildingType,
        p_name: name,
        p_x: x,
        p_y: y,
        p_price: price,
    });

    if (error) {
        return resolveError(error, "POST /buildings");
    }

    return success(data);
}
