// src/app/api/auth/me/route.js
import { requireUser } from "@/lib/server/auth";
import { success } from "@/lib/server/response";

// 1. requireUser().
// 2. Return the profile.

export async function GET() {
    const result = await requireUser();

    if (result.error) {
        return result.error;
    }

    return success(result.profile);
}
