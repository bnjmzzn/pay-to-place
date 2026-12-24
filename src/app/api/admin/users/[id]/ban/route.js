// src/app/api/admin/users/[id]/ban/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireAdmin().
// 2. parseInput(banUser.params, await params).
// 3. parseBody(request, banUser.body).
// 4. rpc("admin_ban_user") with p_admin_id from the session, never from the body.
// 5. Map error.message from the RPC to fail().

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
