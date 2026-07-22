import BaseRepository from "./BaseRepository.js";

export default class BodyRepository extends BaseRepository {

    constructor(db) {
        super(db, 'body',
            [
                'content',
                'body_type',
                'request_id',
                'created_at',
                'updated_at'
            ]
        );
    }

    findByRequest(requestId){

        return this.db
            .prepare('SELECT * FROM body where request_id = ?')
            .all(requestId)
    }

}