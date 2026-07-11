import { BaseRepository } from "./BaseRepository.js";

export class BodyRepository extends BaseRepository {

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
}