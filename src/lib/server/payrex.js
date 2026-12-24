// src/lib/server/payrex.js

// TODO: create a PayRex checkout session with metadata { topup_id }, amount in centavos,
// expiring with the topup. Return { reference_id, checkout_url }.
export async function createCheckoutSession(topup) {
    throw new Error("createCheckoutSession is not implemented");
}

// TODO: check the signature header against the raw body using the webhook secret.
export function verifySignature(rawBody, signatureHeader) {
    throw new Error("verifySignature is not implemented");
}
