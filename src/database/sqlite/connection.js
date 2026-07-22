import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs'
import os from 'node:os'

let db = null

export default function getDatabase() {
    if (db) {
        return db
    }

    const dataDir = path.join(
        os.homedir(),
        '.chester'
    );
    fs.mkdirSync(dataDir, {
        recursive: true
    });

    const databasePath = path.join(dataDir, '.chester');

    db = new Database(databasePath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    return db;
}