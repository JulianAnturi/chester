export const name = "009_create_tags";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS tags (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name varchar ,
            color varchar ,
        );
    `);
}

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS tags;
    `);
}
