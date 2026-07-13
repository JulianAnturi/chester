import BaseRepository from "./BaseRepository.js";

export default class FolderRepository extends BaseRepository {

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

    findByCollection(collectionId){
        return this.db
        .prepare('SELECT * FROM folders WHERE collection_id = ?')
        .all(collectionId)
    }
}