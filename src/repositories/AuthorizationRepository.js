import BaseRepository from "./BaseRepository.js";

export default class AuthorizationRepository extends BaseRepository {

    constructor(db) {
        super(db, 'authorizations',
            [
                'owner_type',
                'owner_id',
                'type',
                'config',
                'updated_at',
                'created_at'
            ]
        );
    }

    findByOwner(ownerType, ownerId) {
        const query = `SELECT * FROM ${this.table} WHERE owner_type = ? AND owner_id = ?`;
        const row = this.db.prepare(query).get(ownerType, ownerId);
        return row || null;
    }
}