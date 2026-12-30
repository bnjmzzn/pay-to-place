// src/app/api/leaderboard/route.js
import { success } from "@/lib/server/response";

// !TODO leaderboard
// 1. Public.
// 2. createAdminClient().rpc("get_leaderboard", { p_limit: LEADERBOARD_SIZE }).
// 3. On error: return resolveError(error, "GET /leaderboard"). Else success({ leaders: data }).

const data = {
    leaders: [
        {
            username: "person1",
            gold: 1337,
        },
    ],
};

export async function GET() {
    return success(data);
}
