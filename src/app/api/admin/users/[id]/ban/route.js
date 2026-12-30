// src/app/api/admin/users/[id]/ban/route.js
import { fail, success } from "@/lib/server/response";

// !TODO ban user
// 1. Guard: requireAdmin(), return result.error if set.
// 2. parseInput(banUser.params, await params).
// 3. parseBody(request, banUser.body).
// 4. createAdminClient().rpc("admin_ban_user", { p_admin_id: profile.id, p_user_id, p_reason, p_remove: remove_buildings, p_refund }).
// 5. On error: return resolveError(error, "POST /admin/users/[id]/ban").
// 6. success(data): { removed_count, refunded_gold }.

const data = {
    removed_count: 6,
    refunded_gold: 420,
};

export async function POST(request, { params }) {
    return success(data);
    // return fail("NOT_ADMIN");
    // return fail("NOT_BANNABLE");
    // return fail("USER_NOT_FOUND");
}
