export class BaseRepository {
    constructor(db, table, columns) {
        this.db = db;
        this.table = table;
        this.columns = columns;
    }

    findAll() {
        return this.db.prepare(`SELECT * FROM ${this.table}`).all();
    }
    //HINT: TESTED
    findById(id) {
        return this.db.prepare(`SELECT * FROM ${this.table} WHERE id = ?`).get(id);
    }

    //HINT: TESTED
    create(data) {
        data = this.#filterColumns(data);
        this.#validateData(data);
        const columns = Object.keys(data);
        const values = Object.values(data);

        const placeholders = columns
            .map(() => '?').join(', ');

        const sql = `INSERT INTO ${this.table} 
        (${columns.join(', ')})
        VALUES (${placeholders})`;

        const {lastInsertRowid} = this.db.prepare(sql).run(...values);
        return this.findById(lastInsertRowid);
    }

    update(id, data) {
        data = this.#filterColumns(data);
        this.#validateData(data);
        const columns = Object.keys(data);
        const values = Object.values(data);

        const setClause = columns.map(column => `${column}=?`).join(', ');

        const sql = `UPDATE ${this.table} SET ${setClause} WHERE id = ?`;
        this.db.prepare(sql).run(...values, id);
        return this.findById(id);
    }

    delete(id) {
        return this.db.prepare(`DELETE FROM ${this.table} WHERE id = ?`).run(id);
    }

    #filterColumns(data) {
        return Object.fromEntries(
            Object.entries(data).filter(([key]) => this.columns.includes(key))
        );
    }
    #validateData(data) {
        return Object.keys(data);
        if (Object.keys(data).length === 0) {
            throw new Error(
                `No valid columns provided for table "${this.table}".`
            );
        }
    }
}