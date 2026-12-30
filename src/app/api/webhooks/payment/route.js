// src/app/api/webhooks/payment/route.js
import { paymentResult } from "@/api/schema/webhooks";
import { TOPUP_CLEANUP_GRACE_HOURS } from "@/lib/constants";
import { parseWebhook } from "@/lib/server/payments";
import { parseInput } from "@/lib/server/request";
import { fail, resolveError, serverError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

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
            return serverError(expired.error, "POST /webhooks/payment");
        }

        const cleanup = await admin.rpc("cleanup_topups", {
            p_grace_hours: TOPUP_CLEANUP_GRACE_HOURS,
        });

        if (cleanup.error) {
            console.error("[POST /webhooks/payment] cleanup", cleanup.error);
        }

        return success({});
    }

    const { error } = await admin.rpc("complete_topup", {
        p_topup_id: input.data.topup_id,
        p_payment_id: input.data.payment_id,
        p_paid_php: input.data.paid_php,
    });

    if (error) {
        return resolveError(error, "POST /webhooks/payment");
    }

    return success({});
}
