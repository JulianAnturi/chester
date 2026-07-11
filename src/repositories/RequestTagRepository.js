import { BaseRepository } from "./BaseRepository.js";
export class RequestTagRepository extends BaseRepository {

    constructor(db) {
        super(db, 'requests_tags',
            [
                'request_id',
                'tag_id',
            ]
        );
    }
    create(data) {
        data = this.filterColumns(data);
        this.validateData(data);
        const columns = Object.keys(data);
        const values = Object.values(data);

        const placeholders = columns
            .map(() => '?').join(', ');

        const sql = `INSERT INTO ${this.table} 
        (${columns.join(', ')})
        VALUES (${placeholders})`;

        this.db.prepare(sql).run(...values);

        return {
            request_id: values[0],
            tag_id: values[1]
        };
    }
    //TODO: reparar este test con el metodo all instead get
    findByRequestAndTag(requestId, tagId) {
        return this.db
            .prepare(`SELECT * FROM ${this.table} WHERE request_id = ? AND tag_id = ?`)
            .get(requestId, tagId);
    }

    findByRequest(requestId) {
        return this.db
            .prepare(`SELECT * FROM ${this.table} WHERE requests_id = ?  `).all(requestId);
    }


}