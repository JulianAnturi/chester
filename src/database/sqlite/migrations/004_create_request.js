export const name = "004_create_requests";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            method TEXT ,
            url TEXT ,
            folder_id INTEGER,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE CASCADE
        );
    `);
}

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS requests;
    `);
}
