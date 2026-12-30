// scripts/setup-db.mjs
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import pg from "pg";

const DB_DIR = path.join(import.meta.dirname, "..", "src", "db");
const FOLDERS = ["tables", "functions"];

async function readSqlFiles(folder) {
    const directory = path.join(DB_DIR, folder);
    const names = await readdir(directory);
    const files = [];

    for (const name of names.sort()) {
        if (!name.endsWith(".sql")) {
            continue;
        }

        const sql = await readFile(path.join(directory, name), "utf8");
        files.push({ name: `${folder}/${name}`, sql });
    }

    return files;
}

async function main() {
    if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not set");
    }

    const client = new pg.Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });

    await client.connect();

    try {
        await client.query("begin");

        for (const folder of FOLDERS) {
            for (const file of await readSqlFiles(folder)) {
                console.log(`Running ${file.name}`);
                await client.query(file.sql);
            }
        }

        await client.query("commit");
        console.log("Setup complete");
    } catch (error) {
        await client.query("rollback");

        throw error;
    } finally {
        await client.end();
    }
}

await main();
