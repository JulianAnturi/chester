export class WorkspaceRepository extends BaseRepository {

    constructor (db){
        super(db, 'workspaces',
            [
                'name',
                'description',
                'created_at', 
                'updated_at'
            ]
        );
    }
}