export const name = "010_create_requests_tags";

export function up({ db }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS requests_tags (
            request_id INTEGER,
            tag_id INTEGER,
            PRIMARY KEY (request_id, tag_id),
            FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE,
            FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
        );
    `);
}

export function down({ db }) {
    db.exec(`
        DROP TABLE IF EXISTS requests_tags;
    `);
}
