// src/lib/client/fetcher.js

import axios from "axios";

export const api = axios.create({ baseURL: "/api" });

export async function fetcher(url) {
    const response = await api.get(url);

    return response.data.data;
}
