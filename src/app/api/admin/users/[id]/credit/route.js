// src/app/api/admin/users/[id]/credit/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireAdmin().
// 2. parseInput(creditGold.params, await params).
// 3. parseBody(request, creditGold.body).
// 4. rpc("admin_credit_gold") with p_admin_id from the session.
// 5. Map error.message from the RPC to fail().

const data = {
    gold_balance: 1337,
};

export async function POST(request, { params }) {
    return success(data);
    // return fail("NOT_ADMIN");
    // return fail("USER_NOT_FOUND");
}
