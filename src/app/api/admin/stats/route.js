// src/app/api/admin/stats/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireAdmin().
// 2. rpc("get_admin_stats").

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
