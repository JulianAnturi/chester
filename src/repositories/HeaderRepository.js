import BaseRepository from "./BaseRepository.js";

export default class HeaderRepository extends BaseRepository {

    constructor(db) {
        super(db, 'headers',
            [
                'key',
                'value',
                'description',
                'enabled',
                'request_id',
                'created_at',
                'updated_at'
            ]
        );
    }

    findByRequest(requestId) {
        return this.db
            .prepare('SELECT * FROM headers where request_id = ?')
            .all(requestId)
    }

}