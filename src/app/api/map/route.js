// src/app/api/map/route.js
import { serverError, success } from "@/lib/server/response";
import { createAdminClient } from "@/lib/server/supabase";

export async function GET() {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("get_map");

    if (error) {
        return serverError(error, "GET /map");
    }

    return success({ buildings: data });
}
