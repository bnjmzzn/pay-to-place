// src/lib/server/list.js

import { UTC_OFFSET } from "@/lib/constants";

const RANGE_ERROR = "PGRST103";

export function filterByDate(query, { from, to }) {
    let filtered = query;

    if (from) {
        filtered = filtered.gte("created_at", `${from}T00:00:00${UTC_OFFSET}`);
    }

    if (to) {
        filtered = filtered.lte("created_at", `${to}T23:59:59.999999${UTC_OFFSET}`);
    }

    return filtered;
}

export async function paginate(buildQuery, { page, limit, sort = "newest" }) {
    const ascending = sort === "oldest";
    const offset = (page - 1) * limit;
    const result = await buildQuery()
        .order("created_at", { ascending })
        .order("id", { ascending })
        .range(offset, offset + limit - 1);

    if (!result.error) {
        return toPage(result.data, result.count, page, limit);
    }

    if (result.error.code !== RANGE_ERROR) {
        return { data: null, error: result.error };
    }

    const first = await buildQuery().range(0, 0);

    if (first.error) {
        return { data: null, error: first.error };
    }

    return toPage([], first.count, page, limit);
}

function toPage(items, total, page, limit) {
    return {
        data: {
            items,
            page,
            page_size: limit,
            total,
        },
        error: null,
    };
}
