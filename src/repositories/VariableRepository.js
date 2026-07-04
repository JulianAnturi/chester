export class VariableRepository extends BaseRepository {

    constructor(db) {
        super(db, 'variables',
            [
                'environment_id',
                'key',
                'value',
                'enabled'
            ]
        );
    }
}