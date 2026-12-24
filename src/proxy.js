// src/proxy.js

import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

import { cookieOptions } from "@/lib/server/supabase";

// Refresh the Supabase session cookie and redirect logged out visitors away from protected pages.
// Routes must still check the session themselves.
export async function proxy(request) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_PUBLISHABLE_KEY,
        {
            cookieOptions,
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet, headers) {
                    for (const { name, value } of cookiesToSet) {
                        request.cookies.set(name, value);
                    }

                    response = NextResponse.next({ request });

                    for (const { name, value, options } of cookiesToSet) {
                        response.cookies.set(name, value, options);
                    }

                    for (const [name, value] of Object.entries(headers ?? {})) {
                        response.headers.set(name, value);
                    }
                },
            },
        },
    );

    await supabase.auth.getClaims();

    return response;
}

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
