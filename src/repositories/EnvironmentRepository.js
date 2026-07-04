export class EnvironmentRepository extends BaseRepository {

    constructor(db) {
        super(db, 'environments',
            [
                'name',
                'description',
                'created_at',
                'updated_at'
            ]
        );
    }
}