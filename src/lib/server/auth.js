// src/lib/server/auth.js

import { EMAIL_DOMAIN } from "@/lib/constants";
import { fail, serverError } from "@/lib/server/response";
import { createAdminClient, createClient } from "@/lib/server/supabase";

export function toEmail(username) {
    return `${username}@${EMAIL_DOMAIN}`;
}

export async function getProfile(userId) {
    const admin = createAdminClient();

    return admin
        .from("profiles")
        .select("id, username, role, gold_balance")
        .eq("id", userId)
        .single();
}

export async function requireUser() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
        return { error: fail("NO_SESSION") };
    }

    const { data: profile, error } = await getProfile(data.user.id);

    if (error) {
        return { error: serverError(error, "requireUser") };
    }

    return { profile };
}

export async function requireAdmin() {
    const result = await requireUser();

    if (result.error) {
        return result;
    }

    if (result.profile.role !== "admin") {
        return { error: fail("NOT_ADMIN") };
    }

    return result;
}
