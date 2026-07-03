import  Database  from 'better-sqlite3';

export function createTestDatabase() {
    const db = new Database(':memory:');

    db.pragma('foreign_keys = ON');
    db.pragma('journal_mode = WAL');

    return db;
}
