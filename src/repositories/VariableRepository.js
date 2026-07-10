import { BaseRepository } from "./BaseRepository.js";

export class VariableRepository extends BaseRepository {

    constructor(db) {
        super(db, 'variables',
            [
                'environment_id',
                'key',
                'value',
                'enabled',
                'created_at',
                'updated_at'
            ]
        );
    }
}