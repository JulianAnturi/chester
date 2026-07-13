import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import getDatabase from './connection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIGRATIONS_PATH = path.join(__dirname, 'migrations');

export default async function migrate(
    db = getDatabase(),
    { silent = false } = {}
) {

    db.exec(`
        CREATE TABLE IF NOT EXISTS migrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            executed_at TEXT NOT NULL
        );
    `);

    const executed = db
        .prepare('SELECT name FROM migrations')
        .all()
        .map(row => row.name);

    const files = fs
        .readdirSync(MIGRATIONS_PATH)
        .filter(file => file.endsWith('.js'))
        .sort();

    for (const file of files) {

        const migration = await import(
            pathToFileURL(
                path.join(MIGRATIONS_PATH, file)
            )
        );

        const migrationName = path.basename(file, '.js');

        if (executed.includes(migrationName)) {
            continue;
        }
        try {

            const executeMigration = db.transaction(() => {

                migration.up({ db });

                db.prepare(`
                INSERT INTO migrations(name, executed_at)
                VALUES (?, ?)
            `).run(
                    migrationName,
                    new Date().toISOString()
                );

            });

            executeMigration();

            if (!silent) {
                console.log(`✓ ${migrationName}`);
            }
        } catch (err) {
            console.error(`Error executing migration ${migrationName}:`, err);
            throw err;
        }
    }
}