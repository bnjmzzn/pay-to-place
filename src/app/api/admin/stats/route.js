// src/app/api/admin/stats/route.js
import { fail, success } from "@/lib/server/response";

// !TODO admin stats
// 1. Guard: requireAdmin(), return result.error if set.
// 2. createAdminClient().rpc("get_admin_stats").
// 3. On error: return resolveError(error, "GET /admin/stats"). Else success(data).

const data = {
    total_buildings: 67,
    total_gold_spent: 1337,
    total_php_raised: 420,
    buildings_by_type: {
        house: 67,
    },
    banned_count: 6,
};

export async function GET() {
    return success(data);
    // return fail("NOT_ADMIN");
}
