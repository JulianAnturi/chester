export const name = "012_create_variables";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS variables (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            environment_id varchar ,
            key varchar,
            value TEXT,
            enabled boolean,
            FOREIGN KEY (environment_id) REFERENCES environments(id) ON DELETE CASCADE,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
    `);
}

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS variables;
    `);
}