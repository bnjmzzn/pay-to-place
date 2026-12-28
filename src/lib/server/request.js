// src/lib/server/request.js

import { fail } from "@/lib/server/response";

export function parseInput(schema, input) {
    const result = schema.safeParse(input);

    if (!result.success) {
        const fields = result.error.issues
            .map((issue) => issue.path.join("."))
            .filter(Boolean);

        return { error: fail("INVALID_INPUT", [...new Set(fields)]) };
    }

    return { data: result.data };
}

export async function parseBody(request, schema) {
    let body;

    try {
        body = await request.json();
    } catch {
        return { error: fail("INVALID_INPUT") };
    }

    return parseInput(schema, body);
}

export function parseQuery(request, schema) {
    return parseInput(schema, Object.fromEntries(request.nextUrl.searchParams));
}
