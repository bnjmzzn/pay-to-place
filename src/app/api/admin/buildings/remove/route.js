// src/app/api/admin/buildings/remove/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireAdmin().
// 2. parseBody(request, removeBuildings.body).
// 3. rpc("admin_remove_buildings") with p_admin_id from the session.
// 4. Map error.message from the RPC to fail().

const data = {
    removed_count: 6,
    refunded_gold: 420,
};

export async function POST(request) {
    return success(data);
    // return fail("NOT_ADMIN");
}
