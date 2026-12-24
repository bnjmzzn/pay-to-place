// src/lib/server/captcha.js

export async function verifyCaptcha(token) {
    const response = await fetch("https://api.hcaptcha.com/siteverify", {
        method: "POST",
        body: new URLSearchParams({
            secret: process.env.HCAPTCHA_SECRET,
            response: token,
        }),
    });

    if (!response.ok) {
        return false;
    }

    const result = await response.json();

    return result.success === true;
}
