export class HeaderRepository extends BaseRepository {

    constructor (db){
        super(db, 'headers',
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