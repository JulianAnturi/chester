export const name = "005_create_headers";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS headers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            key TEXT ,
            value TEXT ,
            description TEXT,
            enabled boolean,
            request_id INTEGER,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE
        );
    `);
}

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS headers;
    `);
}
