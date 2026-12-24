// src/app/api/auth/logout/route.js
import { success } from "@/lib/server/response";

// 1. createClient().auth.signOut({ scope: "local" }).
// 2. The helper clears the session cookies.

const data = {};

export async function POST() {
    return success(data);
}
