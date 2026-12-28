// src/lib/server/payments/pay-xendit.js

import { timingSafeEqual } from "node:crypto";

const XENDIT_SESSIONS_URL = "https://api.xendit.co/sessions";
const XENDIT_PAYMENT_CHANNELS = ["GCASH", "PAYMAYA", "QRPH"];

function isValidToken(token) {
    const expected = Buffer.from(process.env.XENDIT_WEBHOOK_TOKEN ?? "");
    const received = Buffer.from(token ?? "");

    if (expected.length === 0) {
        return false;
    }

    if (expected.length !== received.length) {
        return false;
    }

    return timingSafeEqual(expected, received);
}

export async function createCheckout(topup) {
    const credentials = Buffer
        .from(`${process.env.XENDIT_SECRET_KEY}:`)
        .toString("base64");

    const response = await fetch(XENDIT_SESSIONS_URL, {
        method: "POST",
        headers: {
            "Authorization": `Basic ${credentials}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            reference_id: topup.id,
            session_type: "PAY",
            mode: "PAYMENT_LINK",
            amount: topup.php_amount,
            currency: "PHP",
            country: "PH",
            allowed_payment_channels: XENDIT_PAYMENT_CHANNELS,
            expires_at: new Date(topup.expires_at).toISOString(),
        }),
    });

    if (!response.ok) {
        throw new Error(`Xendit session failed: ${response.status} ${await response.text()}`);
    }

    const session = await response.json();

    return {
        reference_id: session.payment_session_id,
        checkout_url: session.payment_link_url,
    };
}

export async function parseWebhook(request) {
    if (!isValidToken(request.headers.get("x-callback-token"))) {
        throw new Error("BAD_SIGNATURE");
    }

    const { event, data } = await request.json();

    if (event === "payment_session.expired") {
        return {
            status: "expired",
            topup_id: data?.reference_id,
        };
    }

    if (event !== "payment_session.completed") {
        return null;
    }

    if (data?.status !== "COMPLETED" || data.currency !== "PHP") {
        return null;
    }

    return {
        status: "completed",
        topup_id: data.reference_id,
        payment_id: data.payment_id,
        paid_php: data.amount,
    };
}
