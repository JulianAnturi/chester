export const name = "008_create_authorizations";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS authorizations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            owner_type varchar ,
            owner_id integer, 
            auth_type varchar,
            config json,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
    `);
}

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS authorizations;
    `);
}
