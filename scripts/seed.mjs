// scripts/seed.mjs
import { createClient } from "@supabase/supabase-js";

import { BUILDING_PRICES, EMAIL_DOMAIN, GOLD_PACKAGES, MAP_MAX, MAP_MIN } from "../src/lib/constants.js";

const SEED_COUNT = 10;
const SEED_PASSWORD = "password123";

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: {
        persistSession: false,
        autoRefreshToken: false,
    },
});

function* generateSeeds(total) {
    const types = Object.entries(BUILDING_PRICES);
    const packages = Object.values(GOLD_PACKAGES);
    const width = MAP_MAX - MAP_MIN + 1;

    for (let index = 0; index < total; index++) {
        const [type, price] = types[index % types.length];

        yield {
            username: `seed_${index + 1}`,
            goldPackage: packages.find((item) => item.gold >= price),
            building: {
                p_type: type,
                p_price: price,
                p_name: `seed ${type} ${index + 1}`,
                p_x: MAP_MIN + (index % width),
                p_y: MAP_MIN + Math.floor(index / width),
            },
        };
    }
}

function unwrap({ data, error }) {
    if (error) {
        throw error;
    }

    return data;
}

async function seed({ username, goldPackage, building }) {
    const created = await supabase.auth.admin.createUser({
        email: `${username}@${EMAIL_DOMAIN}`,
        password: SEED_PASSWORD,
        email_confirm: true,
        user_metadata: { username },
    });

    if (created.error?.code === "email_exists") {
        console.log(`skipped ${username}`);

        return;
    }

    const { user } = unwrap(created);
    const topup = unwrap(
        await supabase
            .from("topups")
            .insert({
                user_id: user.id,
                php_amount: goldPackage.php,
                gold_amount: goldPackage.gold,
            })
            .select("id")
            .single(),
    );

    unwrap(
        await supabase.rpc("complete_topup", {
            p_topup_id: topup.id,
            p_payment_id: `seed-${topup.id}`,
            p_paid_php: goldPackage.php,
        }),
    );
    unwrap(await supabase.rpc("place_building", { p_user_id: user.id, ...building }));
    console.log(`seeded ${username}`);
}

for (const item of generateSeeds(SEED_COUNT)) {
    await seed(item);
}
