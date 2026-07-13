import BaseRepository from "./BaseRepository.js";

export default class CollectionRepository extends BaseRepository {

    constructor(db) {
        super(db, 'collections',
            [
                'name',
                'description',
                'workspace_id',
                'created_at',
                'updated_at'
            ]
        );
    }

    findByWorkspaceId(workspaceId) {
        return this.db
            .prepare('SELECT * FROM collections WHERE workspace_id = ?')
            .all(workspaceId);
    }
}