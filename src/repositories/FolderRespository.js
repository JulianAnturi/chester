export class FolderRepository extends BaseRepository {

    constructor (db){
        super(db, 'folders',
            [
                'name',
                'description',
                'collection_id',
                'parent_folder_id',
                'created_at', 
                'updated_at'
            ]
        );
    }
}