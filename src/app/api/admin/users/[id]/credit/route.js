// src/app/api/admin/users/[id]/credit/route.js
import { fail, success } from "@/lib/server/response";

// !TODO credit gold
// 1. Guard: requireAdmin(), return result.error if set.
// 2. parseInput(creditGold.params, await params).
// 3. parseBody(request, creditGold.body).
// 4. createAdminClient().rpc("admin_credit_gold", { p_admin_id: profile.id, p_user_id, p_amount, p_reason }).
// 5. On error: return resolveError(error, "POST /admin/users/[id]/credit").
// 6. success(data): { gold_balance }.

const data = {
    gold_balance: 1337,
};

export async function POST(request, { params }) {
    return success(data);
    // return fail("NOT_ADMIN");
    // return fail("USER_NOT_FOUND");
}
