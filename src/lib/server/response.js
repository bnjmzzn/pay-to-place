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

export function serverError(error) {
    console.error(error);

    return Response.json(
        {
            status: "error",
            message: "Something went wrong",
        },
        { status: 500 },
    );
}
