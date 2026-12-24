// src/lib/server/response.js

import { ERROR_STATUS } from "@/api/schema/errors";

export function success(data) {
    return Response.json({
        status: "success",
        data,
    });
}

export function fail(code, message = code) {
    return Response.json(
        {
            status: "fail",
            data: {
                code,
                message,
            },
        },
        { status: ERROR_STATUS[code] ?? 400 },
    );
}
