export const name = "008_create_authorizations";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS authorizations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            owner_type varchar ,
            owner_id integer, 
            type varchar,
            config json,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS idx_authorizations_owner
        ON authorizations(owner_type, owner_id);

        CREATE INDEX IF NOT EXISTS idx_authorizations_type
        ON authorizations(type);
    `);
}

export function down({ db }) {
    db.exec(`     
        DROP INDEX IF EXISTS idx_authorizations_owner;
        DROP INDEX IF EXISTS idx_authorizations_type;
        DROP TABLE IF EXISTS authorizations;
    `);
}
