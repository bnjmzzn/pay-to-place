// src/app/api/auth/logout/route.js
import { serverError, success } from "@/lib/server/response";
import { createClient } from "@/lib/server/supabase";

// 1. createClient().auth.signOut({ scope: "local" }).
// 2. The helper clears the session cookies.

export async function POST() {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
        return serverError(error);
    }

    return success({});
}
