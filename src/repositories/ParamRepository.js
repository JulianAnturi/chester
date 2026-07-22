import BaseRepository from "./BaseRepository.js";

export default class ParamRepository extends BaseRepository {

    constructor (db){
        super(db, 'params',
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
            .prepare('SELECT * FROM params where request_id = ?')
            .all(requestId)
    }
}
