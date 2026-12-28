// src/api/schema/errors.js
export const ERRORS = {
    INVALID_INPUT: { status: 400, message: "Invalid input" },
    CAPTCHA_FAILED: { status: 400, message: "Captcha failed, try again" },
    NAME_NOT_ALLOWED: { status: 400, message: "This name is not allowed" },
    INVALID_AMOUNT: { status: 400, message: "Amount must be a positive whole number" },
    REASON_REQUIRED: { status: 400, message: "A reason is required" },
    REFUND_NEEDS_REMOVAL: { status: 400, message: "Refund requires building removal" },
    AMOUNT_MISMATCH: { status: 400, message: "Paid amount does not match" },
    BAD_SIGNATURE: { status: 400, message: "Invalid signature" },
    NO_SESSION: { status: 401, message: "Please sign in" },
    BAD_CREDENTIALS: { status: 401, message: "Wrong username or password" },
    LOW_GOLD: { status: 402, message: "Not enough gold" },
    BANNED: { status: 403, message: "Your account is banned" },
    NOT_ADMIN: { status: 403, message: "Admin access required" },
    NOT_BANNABLE: { status: 403, message: "This user cannot be banned" },
    USER_NOT_FOUND: { status: 404, message: "User not found" },
    TOPUP_NOT_FOUND: { status: 404, message: "Topup not found" },
    CELL_TAKEN: { status: 409, message: "This cell is already taken" },
    USERNAME_TAKEN: { status: 409, message: "Username is taken" },
    NOT_BANNED: { status: 409, message: "This user is not banned" },
    RATE_LIMITED: { status: 429, message: "Too many requests, try again later" },
    SERVER_ERROR: { status: 500, message: "Something went wrong" },
};

export const EXTERNAL_ERRORS = {
    captcha_failed: "CAPTCHA_FAILED",
    email_exists: "USERNAME_TAKEN",
    invalid_credentials: "BAD_CREDENTIALS",
};
