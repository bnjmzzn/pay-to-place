// src/lib/server/payment.js

// TODO: create a provider checkout session tied to topup.id, for topup.php_amount,
// expiring with the topup. Return { reference_id, checkout_url }.
export async function createCheckout(topup) {
    throw new Error("createCheckout is not implemented");
}

// TODO: verify the request came from the provider, then map a successful payment to
// { topup_id, payment_id, paid_php }. Return null for other events.
export async function parseWebhook(request) {
    throw new Error("parseWebhook is not implemented");
}
