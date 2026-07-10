import {BaseRepository} from './BaseRepository.js'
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

    findVariables(environmentId) {
        try {
            
        return this.db.prepare(`SELECT * FROM variables WHERE environment_id = ?`).all(environmentId);
        } catch (error) {
        console.log(error)    
        return error;
        }
    }

}