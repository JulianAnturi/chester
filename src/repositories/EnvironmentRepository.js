import BaseRepository from "./BaseRepository.js";

export default class EnvironmentRepository extends BaseRepository {

    constructor(db) {
        super(db, 'environments',
            [
                'name',
                'description',
                'active',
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

    activeEnvironment(environmentId) {
        try {
            const stmt = this.db.prepare(`
                UPDATE ${this.table}
                SET active = CASE WHEN id = ? THEN 1 ELSE 0 END
                `);
            stmt.run(environmentId);
            return { success: true };

        } catch (error) {
            console.log(error);
            return error;
        }
    }

    getActiveEnvironment() {
        try {
            return this.db.prepare(`SELECT * FROM ${this.table} WHERE active = ? `).get(1);

        } catch (error) {
            console.log(error)
            return error;
        }
    }

}