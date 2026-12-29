// src/app/api/admin/buildings/remove/route.js
import { fail, success } from "@/lib/server/response";

// !TODO remove buildings
// 1. Guard: requireAdmin(), return result.error if set.
// 2. parseBody(request, removeBuildings.body).
// 3. createAdminClient().rpc("admin_remove_buildings", { p_admin_id: profile.id, p_building_ids, p_reason, p_refund }).
// 4. On error: return resolveError(error, "POST /admin/buildings/remove").
// 5. success(data): { removed_count, refunded_gold }.

const data = {
    removed_count: 6,
    refunded_gold: 420,
};

export async function POST(request) {
    return success(data);
    // return fail("NOT_ADMIN");
}
