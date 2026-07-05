export const name = "002_create_collections";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS collections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            workspace_id INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE
        );
    `);
}

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS collections;
    `);
}
