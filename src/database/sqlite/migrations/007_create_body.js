export const name = "007_create_body";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS body (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT ,
            body_type varchar, 
            request_id INTEGER,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE
        );
    `);
}

// BODY_TYPE // none, raw, form-data, x-www-form-urlencoded

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS body;
    `);
}
