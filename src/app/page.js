// src/app/page.js
"use client";

import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useRef, useState } from "react";

import { api } from "@/lib/client/fetcher";

// Temporary test account
const TEST_USERNAME = "person1";
const TEST_PASSWORD = "password123";
// Package id from GOLD_PACKAGES used by the Topup button
const TEST_PACKAGE = "small";
// Body sent by the Place button, change x and y to use another cell
const TEST_BUILDING = {
    building_type: "house",
    name: "test house",
    x: 0,
    y: 0,
};

export default function Home() {
    const captchaRef = useRef(null);
    const [captchaToken, setCaptchaToken] = useState("");
    const [result, setResult] = useState(null);
    const [topup, setTopup] = useState(null);
    const isCaptchaMissing = captchaToken === "";

    async function send(method, url, data) {
        try {
            const response = await api.request({ method, url, data });
            setResult(response.data);

            return response.data.data;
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

    async function createTopup() {
        const created = await send("post", "/topups", {
            package_id: TEST_PACKAGE,
            captcha_token: captchaToken,
        });
        captchaRef.current.resetCaptcha();
        setCaptchaToken("");

        if (!created) {
            return;
        }

        setTopup(created);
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
            <button type="button" disabled={isCaptchaMissing} onClick={createTopup}>
                Topup
            </button>
            <button type="button" disabled={!topup} onClick={() => send("get", `/topups/${topup.id}`)}>
                Topup status
            </button>
            <button type="button" onClick={() => send("post", "/buildings", TEST_BUILDING)}>
                Place
            </button>
            <button type="button" onClick={() => send("get", "/map")}>
                Map
            </button>
            {topup && (
                <a href={topup.checkout_url} target="_blank" rel="noreferrer">
                    Open checkout
                </a>
            )}
            <pre>{JSON.stringify(result, null, 4)}</pre>
        </main>
    );
}
