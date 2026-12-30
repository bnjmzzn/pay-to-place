// src/app/api/auth/logout/route.js
import { serverError, success } from "@/lib/server/response";
import { createClient } from "@/lib/server/supabase";

export async function POST() {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
        return serverError(error, "POST /auth/logout");
    }

    return success({});
}
