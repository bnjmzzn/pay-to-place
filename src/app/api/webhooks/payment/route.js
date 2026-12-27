// src/app/api/webhooks/payment/route.js
import { paymentResult } from "@/api/schema/webhooks";
import { parseWebhook } from "@/lib/server/payments";
import { parseInput } from "@/lib/server/request";
import { fail, serverError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

const RPC_ERRORS = ["TOPUP_NOT_FOUND", "AMOUNT_MISMATCH"];

// 1. parseWebhook(request). BAD_SIGNATURE if verification fails.
// 2. Return success for null (other events).
// 3. parseInput(paymentResult, result).
// 4. rpc("complete_topup") with topup_id, payment_id, paid_php.
// 5. Return success, including for duplicates.

export async function POST(request) {
    let result;

    try {
        result = await parseWebhook(request);
    } catch (error) {
        if (error.message === "BAD_SIGNATURE") {
            return fail("BAD_SIGNATURE");
        }

        return fail("INVALID_INPUT");
    }

    if (!result) {
        return success({});
    }

    const input = parseInput(paymentResult, result);

    if (input.error) {
        return input.error;
    }

    const admin = createAdminClient();

    if (input.data.status === "expired") {
        const expired = await admin
            .from("topups")
            .update({
                status: "expired",
                updated_at: new Date().toISOString(),
            })
            .eq("id", input.data.topup_id)
            .eq("status", "pending");

        if (expired.error) {
            return serverError(expired.error);
        }

        return success({});
    }

    const { error } = await admin.rpc("complete_topup", {
        p_topup_id: input.data.topup_id,
        p_payment_id: input.data.payment_id,
        p_paid_php: input.data.paid_php,
    });

    if (!error) {
        return success({});
    }

    if (RPC_ERRORS.includes(error.message)) {
        return fail(error.message);
    }

    return serverError(error);
}
