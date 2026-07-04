export class CollectionRepository extends BaseRepository {

    constructor (db){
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
}