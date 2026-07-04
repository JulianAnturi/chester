export const name = "006_create_params";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS params (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            key TEXT ,
            value TEXT ,
            description TEXT,
            enabled boolean,
            request_id INTEGER,
            FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
    `);
}

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS params;
    `);
}
