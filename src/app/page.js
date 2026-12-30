// src/app/page.js
"use client";

import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useRef, useState } from "react";
import useSWR from "swr";

import { BUILDINGS, TOPUP_PACKAGES } from "@/lib/catalog";
import { api, fetcher } from "@/lib/client/fetcher";

// Temporary test account
const DEFAULT_ACCOUNT = {
    username: "person1",
    password: "password123",
};

const SWR_OPTIONS = { shouldRetryOnError: false };

const SECTION_STYLE = {
    border: "1px solid gray",
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
};

const ROW_STYLE = {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
};

function useCaptcha() {
    const captchaRef = useRef(null);
    const [token, setToken] = useState("");

    function reset() {
        captchaRef.current?.resetCaptcha();
        setToken("");
    }

    const widget = (
        <HCaptcha
            ref={captchaRef}
            sitekey={process.env.NEXT_PUBLIC_HCAPTCHA_SITEKEY}
            onVerify={setToken}
            onExpire={() => setToken("")}
        />
    );

    return { token, widget, reset };
}

export default function Home() {
    const session = useSWR("/auth/me", fetcher, SWR_OPTIONS);
    const map = useSWR("/map", fetcher, SWR_OPTIONS);
    const [log, setLog] = useState(null);
    const user = session.error ? null : session.data;

    async function send(method, url, data, headers) {
        const label = `${method.toUpperCase()} /api${url}`;

        try {
            const response = await api.request({ method, url, data, headers });
            setLog({ label, body: response.data });

            return response.data.data;
        } catch (error) {
            setLog({ label, body: error.response?.data ?? error.message });

            return null;
        }
    }

    function refreshSession() {
        return session.mutate();
    }

    async function logout() {
        await send("post", "/auth/logout");
        await refreshSession();
    }

    return (
        <main style={{ maxWidth: 640, margin: "0 auto", padding: 16 }}>
            <header style={{ ...SECTION_STYLE, ...ROW_STYLE }}>
                {user ? (
                    <>
                        <strong>{user.username}</strong>
                        <span>| {user.role}</span>
                        <span>| {user.gold_balance}g</span>
                        <button type="button" onClick={refreshSession}>
                            Refresh
                        </button>
                        <button type="button" onClick={logout}>
                            Sign out
                        </button>
                    </>
                ) : (
                    <span>{session.isLoading ? "Checking session..." : "Visitor (not signed in)"}</span>
                )}
            </header>

            {user?.role === "banned" && (
                <p style={SECTION_STYLE}>Banned: {user.ban_reason ?? "no reason recorded"}</p>
            )}

            {!user && !session.isLoading && <AuthSection send={send} onSession={refreshSession} />}

            {user && (
                <>
                    <TopupSection send={send} onBalanceChange={refreshSession} />
                    <PlaceSection
                        send={send}
                        balance={user.gold_balance}
                        onPlaced={() => Promise.all([refreshSession(), map.mutate()])}
                    />
                </>
            )}

            <MapSection map={map} />

            <section style={SECTION_STYLE}>
                <h2>Last response</h2>
                <p>{log ? log.label : "No requests yet"}</p>
                {log && <pre style={{ overflowX: "auto" }}>{JSON.stringify(log.body, null, 4)}</pre>}
            </section>
        </main>
    );
}

function AuthSection({ send, onSession }) {
    const captcha = useCaptcha();
    const [account, setAccount] = useState(DEFAULT_ACCOUNT);
    const [notice, setNotice] = useState("");

    function bind(key) {
        return {
            value: account[key],
            onChange: (event) => {
                setAccount({ ...account, [key]: event.target.value });
            },
        };
    }

    async function submit(url) {
        const profile = await send("post", url, {
            ...account,
            captcha_token: captcha.token,
        });
        captcha.reset();

        if (!profile) {
            setNotice("Request failed, see the last response.");
            return;
        }

        if (url === "/auth/register") {
            setNotice("Registered. Solve the captcha again, then log in.");
            return;
        }

        await onSession();
    }

    return (
        <section style={SECTION_STYLE}>
            <h2>Sign in</h2>
            <div style={ROW_STYLE}>
                <input placeholder="username" {...bind("username")} />
                <input placeholder="password" type="password" {...bind("password")} />
            </div>
            {captcha.widget}
            <div style={ROW_STYLE}>
                <button type="button" disabled={captcha.token === ""} onClick={() => submit("/auth/login")}>
                    Log in
                </button>
                <button type="button" disabled={captcha.token === ""} onClick={() => submit("/auth/register")}>
                    Register
                </button>
            </div>
            {notice && <p>{notice}</p>}
        </section>
    );
}

function TopupSection({ send, onBalanceChange }) {
    const captcha = useCaptcha();
    const [packageId, setPackageId] = useState(TOPUP_PACKAGES[0].id);
    const [webhookToken, setWebhookToken] = useState("");
    const [topup, setTopup] = useState(null);

    async function createTopup() {
        const created = await send("post", "/topups", {
            package_id: packageId,
            captcha_token: captcha.token,
        });
        captcha.reset();

        if (!created) {
            return;
        }

        setTopup(created);
    }

    async function checkStatus() {
        const current = await send("get", `/topups/${topup.id}`);

        if (!current) {
            return null;
        }

        setTopup(current);

        if (current.status === "completed") {
            await onBalanceChange();
        }

        return current;
    }

    async function fakePayment() {
        const current = await checkStatus();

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
        const paid = await send("post", "/webhooks/payment", payload, { "x-callback-token": webhookToken });

        if (!paid) {
            return;
        }

        await checkStatus();
    }

    return (
        <section style={SECTION_STYLE}>
            <h2>Top up</h2>
            <div style={ROW_STYLE}>
                <select value={packageId} onChange={(event) => setPackageId(event.target.value)}>
                    {TOPUP_PACKAGES.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name} (PHP {item.php}, {item.gold}g)
                        </option>
                    ))}
                </select>
            </div>
            {captcha.widget}
            <div style={ROW_STYLE}>
                <button type="button" disabled={captcha.token === ""} onClick={createTopup}>
                    Create checkout
                </button>
            </div>

            {topup && (
                <>
                    <div style={ROW_STYLE}>
                        <span>Status: {topup.status ?? "not checked"}</span>
                        <button type="button" onClick={checkStatus}>
                            Check status
                        </button>
                        <a href={topup.checkout_url} target="_blank" rel="noreferrer">
                            Open checkout
                        </a>
                    </div>
                    <details>
                        <summary>Dev only: fake payment</summary>
                        <div style={ROW_STYLE}>
                            <input
                                placeholder="webhook token"
                                type="password"
                                value={webhookToken}
                                onChange={(event) => setWebhookToken(event.target.value)}
                            />
                            <button type="button" disabled={webhookToken === ""} onClick={fakePayment}>
                                Fake payment
                            </button>
                        </div>
                    </details>
                </>
            )}
        </section>
    );
}

function PlaceSection({ send, balance, onPlaced }) {
    const [form, setForm] = useState({
        buildingType: BUILDINGS[0].id,
        name: "test house",
        x: "0",
        y: "0",
    });
    const selected = BUILDINGS.find((item) => item.id === form.buildingType);

    function bind(key) {
        return {
            value: form[key],
            onChange: (event) => {
                setForm({ ...form, [key]: event.target.value });
            },
        };
    }

    async function placeBuilding() {
        const placed = await send("post", "/buildings", {
            building_type: form.buildingType,
            name: form.name,
            x: Number(form.x),
            y: Number(form.y),
        });

        if (!placed) {
            return;
        }

        await onPlaced();
    }

    return (
        <section style={SECTION_STYLE}>
            <h2>Place building</h2>
            <div style={ROW_STYLE}>
                <select {...bind("buildingType")}>
                    {BUILDINGS.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.name}
                        </option>
                    ))}
                </select>
                <input placeholder="name" {...bind("name")} />
            </div>
            <div style={ROW_STYLE}>
                <label>
                    x <input type="number" {...bind("x")} />
                </label>
                <label>
                    y <input type="number" {...bind("y")} />
                </label>
            </div>
            <div style={ROW_STYLE}>
                <span>
                    Cost: {selected.price}g | Balance: {balance}g
                </span>
                <button type="button" onClick={placeBuilding}>
                    Place
                </button>
            </div>
        </section>
    );
}

function MapSection({ map }) {
    const buildings = map.data?.buildings ?? [];

    return (
        <section style={SECTION_STYLE}>
            <h2>Map</h2>
            <div style={ROW_STYLE}>
                <span>{map.isLoading ? "Loading..." : `${buildings.length} buildings`}</span>
                <button type="button" onClick={() => map.mutate()}>
                    Refresh
                </button>
            </div>
            {map.error && <p>Could not load the map.</p>}
            <ul style={{ maxHeight: 200, overflowY: "auto" }}>
                {buildings.map((building) => (
                    <li key={building.id}>
                        ({building.x}, {building.y}) {building.name}, {building.building_type}, by {building.owner}
                    </li>
                ))}
            </ul>
        </section>
    );
}
