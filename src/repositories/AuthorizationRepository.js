import BaseRepository from "./BaseRepository.js";

export default class AuthorizationRepository extends BaseRepository {

    constructor(db) {
        super(db, 'authorizations',
            [
                'owner_type',
                'owner_id',
                'auth_type',
                'config',
                'created_at',
                'updated_at'
            ]
        );
    }
}