// src/app/api/topups/route.js
import { createTopup } from "@/api/schema/topups";
import { GOLD_PACKAGES } from "@/lib/constants";
import { requireUser } from "@/lib/server/auth";
import { verifyCaptcha } from "@/lib/server/captcha";
import { createCheckout } from "@/lib/server/payments";
import { parseBody } from "@/lib/server/request";
import { fail, serverError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

// 1. requireUser(). BANNED for banned users.
// 2. parseBody(request, createTopup.body).
// 3. verifyCaptcha(captcha_token).
// 4. If an unexpired pending topup exists, return it.
// 5. Insert a topup with amounts from GOLD_PACKAGES[package_id].
// 6. createCheckout(), save provider_reference_id and checkout_url.

export async function POST(request) {
    const user = await requireUser();

    if (user.error) {
        return user.error;
    }

    if (user.profile.role === "banned") {
        return fail("BANNED");
    }

    const input = await parseBody(request, createTopup.body);

    if (input.error) {
        return input.error;
    }

    const { package_id: packageId, captcha_token: captchaToken } = input.data;
    const isHuman = await verifyCaptcha(captchaToken);

    if (!isHuman) {
        return fail("INVALID_INPUT");
    }

    const { php, gold } = GOLD_PACKAGES[packageId];
    const admin = createAdminClient();
    const pending = await admin
        .from("topups")
        .select("id, checkout_url")
        .eq("user_id", user.profile.id)
        .eq("status", "pending")
        .eq("php_amount", php)
        .gt("expires_at", new Date().toISOString())
        .not("checkout_url", "is", null)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (pending.error) {
        return serverError(pending.error);
    }

    if (pending.data) {
        return success(pending.data);
    }

    const created = await admin
        .from("topups")
        .insert({
            user_id: user.profile.id,
            php_amount: php,
            gold_amount: gold,
        })
        .select("id, php_amount, expires_at")
        .single();

    if (created.error) {
        return serverError(created.error);
    }

    const topupId = created.data.id;

    try {
        const checkout = await createCheckout(created.data);
        const saved = await admin
            .from("topups")
            .update({
                provider_reference_id: checkout.reference_id,
                checkout_url: checkout.checkout_url,
                updated_at: new Date().toISOString(),
            })
            .eq("id", topupId);

        if (saved.error) {
            throw saved.error;
        }

        return success({
            id: topupId,
            checkout_url: checkout.checkout_url,
        });
    } catch (error) {
        await admin.rpc("fail_topup", { p_topup_id: topupId });

        return serverError(error);
    }
}
