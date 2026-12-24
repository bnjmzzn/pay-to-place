// src/app/api/leaderboard/route.js
import { success } from "@/lib/server/response";

// 1. Public.
// 2. rpc("get_leaderboard", { p_limit: LEADERBOARD_SIZE }), return it as leaders.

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
