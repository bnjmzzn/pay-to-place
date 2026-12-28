// src/lib/server/response.js

import { ERRORS, EXTERNAL_ERRORS } from "@/api/schema/errors";

export function success(data) {
    return Response.json({
        status: "success",
        data,
    });
}

export function fail(code, fields) {
    const { status, message } = ERRORS[code];

    return Response.json(
        {
            status: "fail",
            data: {
                code,
                message,
                fields,
            },
        },
        { status },
    );
}

export function serverError(error, context) {
    console.error(`[${context}]`, error);

    const { status, message } = ERRORS.SERVER_ERROR;

    return Response.json(
        {
            status: "error",
            message,
        },
        { status },
    );
}

function findCode(error) {
    if (error.status === 429) {
        return "RATE_LIMITED";
    }

    if (Object.hasOwn(EXTERNAL_ERRORS, error.code)) {
        return EXTERNAL_ERRORS[error.code];
    }

    if (Object.hasOwn(ERRORS, error.message)) {
        return error.message;
    }

    return null;
}

export function resolveError(error, context) {
    const code = findCode(error);

    if (!code) {
        return serverError(error, context);
    }

    return fail(code);
}
