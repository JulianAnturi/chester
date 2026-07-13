export const name = "013_create_requests_history";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS requests_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            method VARCHAR ,
            endpoint VARCHAR,
            status_code INTEGER,
            exec_time VARCHAR,
            timestamp TEXT NOT NULL
        );
    `);
}

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS variables;
    `);
}