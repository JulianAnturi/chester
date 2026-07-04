export class RequestRepository extends BaseRepository {

    constructor (db){
        super(db, 'requests',
            [
                'name',
                'description',
                'method',
                'url',
                'headers',
                'folder_id',
                'created_at',
                'updated_at'
            ]
        );
    }
}