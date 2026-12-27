// src/app/api/map/route.js
import { serverError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

// 1. Public.
// 2. rpc("get_map"), return it as buildings.

export async function GET() {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("get_map");

    if (error) {
        console.error(error);

        return serverError();
    }

    return success({ buildings: data });
}
