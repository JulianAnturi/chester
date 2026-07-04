export class paramRepository extends BaseRepository {

    constructor (db){
        super(db, 'params',
            [
                'key',
                'value',
                'description',
                'enabled',
                'request_id',
                'created_at',
                'updated_at'
            ]
        );
    }
}
