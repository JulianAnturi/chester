import { BaseRepository } from "./BaseRepository.js";
export class TagRepository extends BaseRepository {

    constructor(db) {
        super(db, 'tags',
            [
                'name',
                'color',
            ]
        );
    }

    attach(tagId, requestId) {
        db.prepare(`INSERT INTO requests_tags (tag_id, request_id) Values (${tagId, requestId})`);
    }

    detach(tagId, requestId) {
        db.prepare(`DELETE FROM requests_tags WHERE tag_id = ${tagId} AND request_id = ${requestId}`);
    }

    findByRequestId(requestId) {
        try {
            return this.db
                .prepare(`
                    SELECT t.* FROM tags t 
                    INNER JOIN requests_tags rt on t.id = rt.tag_id
                    WHERE rt.request_id = ?
            `).all(requestId);
        } catch (err) {

        }
    }
}