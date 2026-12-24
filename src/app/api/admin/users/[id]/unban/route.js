// src/app/api/admin/users/[id]/unban/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireAdmin().
// 2. parseInput(unbanUser.params, await params).
// 3. parseBody(request, unbanUser.body).
// 4. rpc("admin_unban_user") with p_admin_id from the session.
// 5. Map error.message from the RPC to fail().

const data = {};

export async function POST(request, { params }) {
    return success(data);
    // return fail("NOT_ADMIN");
    // return fail("NOT_BANNED");
}
