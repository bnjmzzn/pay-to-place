// src/app/api/auth/me/route.js
import { requireUser } from "@/lib/server/auth";
import { success } from "@/lib/server/response";

export async function GET() {
    const result = await requireUser();

    if (result.error) {
        return result.error;
    }

    return success(result.profile);
}
