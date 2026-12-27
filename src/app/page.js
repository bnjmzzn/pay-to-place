// src/app/page.js
"use client";

import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useRef, useState } from "react";

import { api } from "@/lib/client/fetcher";
import { BUILDING_PRICES, GOLD_PACKAGES } from "@/lib/constants";

// Temporary test account
const DEFAULT_FORM = {
    username: "person1",
    password: "password123",
    packageId: "small",
    webhookToken: "",
    buildingType: "house",
    buildingName: "test house",
    x: "0",
    y: "0",
};

export default function Home() {
    const captchaRef = useRef(null);
    const [captchaToken, setCaptchaToken] = useState("");
    const [form, setForm] = useState(DEFAULT_FORM);
    const [topup, setTopup] = useState(null);
    const [result, setResult] = useState(null);
    const isCaptchaMissing = captchaToken === "";

    function bind(key) {
        return {
            value: form[key],
            onChange: (event) => {
                setForm({ ...form, [key]: event.target.value });
            },
        };
    }

    async function send(method, url, data, headers) {
        try {
            const response = await api.request({ method, url, data, headers });
            setResult(response.data);

            return response.data.data;
        } catch (error) {
            setResult(error.response?.data ?? error.message);
        }
    }

    async function sendWithCaptcha(url, data) {
        const response = await send("post", url, {
            ...data,
            captcha_token: captchaToken,
        });
        captchaRef.current.resetCaptcha();
        setCaptchaToken("");

        return response;
    }

    function sendCredentials(url) {
        return sendWithCaptcha(url, {
            username: form.username,
            password: form.password,
        });
    }

    async function createTopup() {
        const created = await sendWithCaptcha("/topups", { package_id: form.packageId });

        if (!created) {
            return;
        }

        setTopup(created);
    }

    async function fakePayment() {
        const current = await send("get", `/topups/${topup.id}`);

        if (!current) {
            return;
        }

        const payload = {
            event: "payment_session.completed",
            data: {
                status: "COMPLETED",
                currency: "PHP",
                reference_id: current.id,
                payment_id: `py-test-${current.id}`,
                amount: current.php_amount,
            },
        };

        await send("post", "/webhooks/payment", payload, { "x-callback-token": form.webhookToken });
    }

    function placeBuilding() {
        return send("post", "/buildings", {
            building_type: form.buildingType,
            name: form.buildingName,
            x: Number(form.x),
            y: Number(form.y),
        });
    }

    return (
        <main>
            <HCaptcha
                ref={captchaRef}
                sitekey={process.env.NEXT_PUBLIC_HCAPTCHA_SITEKEY}
                onVerify={setCaptchaToken}
                onExpire={() => setCaptchaToken("")}
            />

            <h2>Auth</h2>
            <input placeholder="username" {...bind("username")} />
            <input placeholder="password" type="password" {...bind("password")} />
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

            <h2>Topup</h2>
            <select {...bind("packageId")}>
                {Object.entries(GOLD_PACKAGES).map(([packageId, goldPackage]) => (
                    <option key={packageId} value={packageId}>
                        {packageId} (PHP {goldPackage.php})
                    </option>
                ))}
            </select>
            <button type="button" disabled={isCaptchaMissing} onClick={createTopup}>
                Create
            </button>
            <button type="button" disabled={!topup} onClick={() => send("get", `/topups/${topup.id}`)}>
                Status
            </button>
            {topup && (
                <a href={topup.checkout_url} target="_blank" rel="noreferrer">
                    Open checkout
                </a>
            )}
            <br />
            <input placeholder="webhook token" type="password" {...bind("webhookToken")} />
            <button type="button" disabled={!topup || form.webhookToken === ""} onClick={fakePayment}>
                Fake payment
            </button>

            <h2>Buildings</h2>
            <select {...bind("buildingType")}>
                {Object.entries(BUILDING_PRICES).map(([buildingType, price]) => (
                    <option key={buildingType} value={buildingType}>
                        {buildingType} ({price}g)
                    </option>
                ))}
            </select>
            <input placeholder="name" {...bind("buildingName")} />
            <input placeholder="x" type="number" {...bind("x")} />
            <input placeholder="y" type="number" {...bind("y")} />
            <button type="button" onClick={placeBuilding}>
                Place
            </button>
            <button type="button" onClick={() => send("get", "/map")}>
                Map
            </button>

            <h2>Result</h2>
            <pre>{JSON.stringify(result, null, 4)}</pre>
        </main>
    );
}