import { BaseRepository } from "./BaseRepository";
export class AuthorizationRepository extends BaseRepository {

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