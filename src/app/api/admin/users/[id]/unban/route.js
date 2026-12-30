// src/app/api/admin/users/[id]/unban/route.js
import { fail, success } from "@/lib/server/response";

// !TODO unban user
// 1. Guard: requireAdmin(), return result.error if set.
// 2. parseInput(unbanUser.params, await params).
// 3. parseBody(request, unbanUser.body).
// 4. createAdminClient().rpc("admin_unban_user", { p_admin_id: profile.id, p_user_id, p_reason }).
// 5. On error: return resolveError(error, "POST /admin/users/[id]/unban").
// 6. The function returns nothing: success({}).

const data = {};

export async function POST(request, { params }) {
    return success(data);
    // return fail("NOT_ADMIN");
    // return fail("NOT_BANNED");
}
