// src/app/api/auth/me/route.js
import { fail, success } from "@/lib/server/response";

// 1. requireUser().
// 2. Return the profile.

const data = {
    id: "67676767-6767-4767-8767-676767676767",
    username: "person1",
    role: "user",
    gold_balance: 420,
};

export async function GET() {
    return success(data);
    // return fail("NO_SESSION");
}
