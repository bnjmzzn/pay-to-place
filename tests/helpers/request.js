// tests/helpers/request.js
import { NextRequest } from "next/server";
import { expect } from "vitest";

import { ERRORS } from "@/api/schema/errors";

export async function call(handler, options = {}) {
    const { method = "GET", query = {}, body, headers = {}, params = {} } = options;
    const url = new URL("http://localhost/api");

    for (const [key, value] of Object.entries(query)) {
        url.searchParams.set(key, value);
    }

    const init = { method, headers };

    if (body !== undefined) {
        init.body = typeof body === "string" ? body : JSON.stringify(body);
    }

    const response = await handler(new NextRequest(url, init), {
        params: Promise.resolve(params),
    });

    return {
        status: response.status,
        body: await response.json(),
    };
}

export function expectFail(response, code, fields) {
    const got = `got ${response.status} ${JSON.stringify(response.body)}`;

    expect(response.body.data?.code, `expected ${code}, ${got}`).toBe(code);
    expect(response.status, `wrong HTTP status, ${got}`).toBe(ERRORS[code].status);

    if (fields) {
        expect(response.body.data.fields, `wrong "fields", ${got}`).toEqual(fields);
    }
}

export function expectOk(response, schema) {
    const got = `got ${response.status} ${JSON.stringify(response.body)}`;

    expect(response.status, `expected success, ${got}`).toBe(200);
    expect(response.body.status, `expected success, ${got}`).toBe("success");

    if (schema) {
        const parsed = schema.safeParse(response.body.data);

        expect(parsed.error?.issues, `response does not match the schema, ${got}`).toBeUndefined();
    }

    return response.body.data;
}
