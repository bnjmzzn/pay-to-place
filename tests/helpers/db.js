// tests/helpers/db.js
import { randomBytes, randomUUID } from "node:crypto";

import pg from "pg";

import { toEmail } from "@/lib/server/auth";
import { BUILDINGS } from "@/lib/catalog";
import { MAP_MAX, MAP_MIN } from "@/lib/constants";
import { createAdminClient } from "@/lib/server/supabase";

export const RUN = `t_${randomBytes(3).toString("hex")}`;
export const BUILDING_TYPE = BUILDINGS[0].id;
export const PRICE = BUILDINGS[0].price;

const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 2,
});

let userNumber = 0;

export async function query(text, values) {
    const result = await pool.query(text, values);

    return result.rows;
}

export async function createUser({ role = "user", gold = 0, name } = {}) {
    userNumber += 1;

    const username = `${RUN}${name ?? `u${userNumber}`}`;
    const { data, error } = await createAdminClient().auth.admin.createUser({
        email: toEmail(username),
        password: randomUUID(),
        email_confirm: true,
        user_metadata: { username },
    });

    if (error) {
        throw error;
    }

    await query(
        "update public.profiles set role = $2, gold_balance = $3 where id = $1",
        [data.user.id, role, gold],
    );

    return { id: data.user.id, username };
}

export async function freeCell() {
    const rows = await query("select x, y from public.buildings");
    const taken = new Set(rows.map((row) => `${row.x},${row.y}`));

    for (let x = MAP_MAX; x >= MAP_MIN; x -= 1) {
        for (let y = MAP_MAX; y >= MAP_MIN; y -= 1) {
            if (!taken.has(`${x},${y}`)) {
                return { x, y };
            }
        }
    }

    throw new Error("The map is full");
}

export async function addBuilding(user, { gold = PRICE, createdAt = new Date() } = {}) {
    const { x, y } = await freeCell();
    const [row] = await query(
        `insert into public.buildings (user_id, name, building_type, x, y, gold_spent, created_at)
        values ($1, 'Test House', $2, $3, $4, $5, $6)
        returning *`,
        [user.id, BUILDING_TYPE, x, y, gold, createdAt],
    );

    return row;
}

export async function addTopup(user, options = {}) {
    const {
        status = "pending",
        php = 50,
        gold = 50,
        createdAt = new Date(),
        expiresAt = new Date(Date.now() + 30 * 60 * 1000),
    } = options;
    const [row] = await query(
        `insert into public.topups (user_id, php_amount, gold_amount, status, created_at, expires_at)
        values ($1, $2, $3, $4, $5, $6)
        returning *`,
        [user.id, php, gold, status, createdAt, expiresAt],
    );

    return row;
}

export async function addEvent(type, target, options = {}) {
    const {
        actor = null,
        goldDelta = 0,
        reason = "test reason",
        data = null,
        createdAt = new Date(),
    } = options;
    const [row] = await query(
        `insert into public.events (type, actor_id, target_user_id, gold_delta, reason, data, created_at)
        values ($1, $2, $3, $4, $5, $6, $7)
        returning *`,
        [type, actor?.id ?? null, target.id, goldDelta, reason, data, createdAt],
    );

    return row;
}

export async function readProfile(user) {
    const [row] = await query("select * from public.profiles where id = $1", [user.id]);

    return row;
}

export async function readEvents(user, type) {
    return query(
        "select * from public.events where target_user_id = $1 and type = $2 order by created_at",
        [user.id, type],
    );
}

export async function readBuildings(user) {
    return query("select * from public.buildings where user_id = $1", [user.id]);
}

export async function readTopup(id) {
    const [row] = await query("select * from public.topups where id = $1", [id]);

    return row;
}

export async function cleanup() {
    const rows = await query("select id from public.profiles where starts_with(username, $1)", [RUN]);
    const ids = rows.map((row) => row.id);

    await query(
        "delete from public.events where actor_id = any($1::uuid[]) or target_user_id = any($1::uuid[])",
        [ids],
    );
    await query("delete from public.buildings where user_id = any($1::uuid[])", [ids]);
    await query("delete from public.topups where user_id = any($1::uuid[])", [ids]);
    await query("delete from public.profiles where id = any($1::uuid[])", [ids]);
    await query("delete from auth.users where starts_with(email, $1)", [RUN]);
    await pool.end();
}
