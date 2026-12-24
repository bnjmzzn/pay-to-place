// src/app/api/map/route.js
import { success } from "@/lib/server/response";

// 1. Public.
// 2. rpc("get_map"), return it as buildings.

const data = {
    buildings: [
        {
            id: "69696969-6969-4969-a969-696969696969",
            name: "building1",
            building_type: "house",
            x: 6,
            y: 7,
            gold_spent: 69,
            created_at: "2026-06-07T04:20:00Z",
            user_id: "67676767-6767-4767-8767-676767676767",
            owner: "person1",
        },
    ],
};

export async function GET() {
    return success(data);
}
