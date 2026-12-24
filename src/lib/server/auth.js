// src/lib/server/auth.js

import { fail } from "@/lib/server/response";
import { createAdminClient, createClient } from "@/lib/server/supabase";

export async function requireUser() {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
        return { error: fail("NO_SESSION") };
    }

    const admin = createAdminClient();
    const { data: profile, error } = await admin
        .from("profiles")
        .select("id, username, role, gold_balance")
        .eq("id", data.user.id)
        .single();

    if (error) {
        return { error: fail("NO_SESSION") };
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
