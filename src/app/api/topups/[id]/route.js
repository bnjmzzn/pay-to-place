// src/app/api/topups/[id]/route.js
import { getTopup } from "@/api/schema/topups";
import { requireUser } from "@/lib/server/auth";
import { parseInput } from "@/lib/server/request";
import { fail, serverError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

// 1. requireUser().
// 2. parseInput(getTopup.params, await params).
// 3. Select by id AND user_id, so users cannot read each other's.
// 4. TOPUP_NOT_FOUND if there is no row.

export async function GET(request, { params }) {
    const user = await requireUser();

    if (user.error) {
        return user.error;
    }

    const input = parseInput(getTopup.params, await params);

    if (input.error) {
        return input.error;
    }

    const admin = createAdminClient();
    const { data, error } = await admin
        .from("topups")
        .select("id, php_amount, gold_amount, status, checkout_url, expires_at, created_at")
        .eq("id", input.data.id)
        .eq("user_id", user.profile.id)
        .maybeSingle();

    if (error) {
        return serverError(error);
    }

    if (!data) {
        return fail("TOPUP_NOT_FOUND");
    }

    return success(data);
}
