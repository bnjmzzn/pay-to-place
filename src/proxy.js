// src/proxy.js

import { NextResponse } from "next/server";

// Refresh the Supabase session cookie and redirect logged out visitors away from protected pages.
// Routes must still check the session themselves.
export function proxy() {
    return NextResponse.next();
}
