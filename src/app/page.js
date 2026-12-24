// src/app/page.js
"use client";

import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useRef, useState } from "react";

import { api } from "@/lib/client/fetcher";

// Temporary test account
const TEST_USERNAME = "person1";
const TEST_PASSWORD = "password123";

export default function Home() {
    const captchaRef = useRef(null);
    const [captchaToken, setCaptchaToken] = useState("");
    const [result, setResult] = useState(null);
    const isCaptchaMissing = captchaToken === "";

    async function send(method, url, data) {
        try {
            const response = await api.request({ method, url, data });
            setResult(response.data);
        } catch (error) {
            setResult(error.response?.data ?? error.message);
        }
    }

    async function sendCredentials(url) {
        await send("post", url, {
            username: TEST_USERNAME,
            password: TEST_PASSWORD,
            captcha_token: captchaToken,
        });
        captchaRef.current.resetCaptcha();
        setCaptchaToken("");
    }

    return (
        <main>
            <HCaptcha
                ref={captchaRef}
                sitekey={process.env.NEXT_PUBLIC_HCAPTCHA_SITEKEY}
                onVerify={setCaptchaToken}
                onExpire={() => setCaptchaToken("")}
            />
            <button type="button" disabled={isCaptchaMissing} onClick={() => sendCredentials("/auth/register")}>
                Register
            </button>
            <button type="button" disabled={isCaptchaMissing} onClick={() => sendCredentials("/auth/login")}>
                Login
            </button>
            <button type="button" onClick={() => send("get", "/auth/me")}>
                Me
            </button>
            <button type="button" onClick={() => send("post", "/auth/logout")}>
                Logout
            </button>
            <pre>{JSON.stringify(result, null, 4)}</pre>
        </main>
    );
}
