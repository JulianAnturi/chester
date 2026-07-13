import BaseRepository from "./BaseRepository.js";

export default class TagRepository extends BaseRepository {
    constructor(db) {
        super(db, 'tags', ['name', 'color']);
    }

    /**
     * Attach a tag to a request
     * @param {number} tagId - ID of the tag
     * @param {number} requestId - ID of the request
     * @returns {Object} The inserted row info
     */
    attach(tagId, requestId) {
        const sql = `INSERT INTO requests_tags (tag_id, request_id) VALUES (?, ?)`;
        return this.db.prepare(sql).run(tagId, requestId);
    }

    /**
     * Detach a tag from a request
     * @param {number} tagId - ID of the tag
     * @param {number} requestId - ID of the request
     * @returns {Object} The delete result (changes)
     */
    detach(tagId, requestId) {
        const sql = `DELETE FROM requests_tags WHERE tag_id = ? AND request_id = ?`;
        return this.db.prepare(sql).run(tagId, requestId);
    }

    /**
     * Find all tags attached to a request
     * @param {number} requestId - ID of the request
     * @returns {Array} Array of tag objects
     */
    findByRequestId(requestId) {
        return this.db
            .prepare(`
                SELECT t.* 
                FROM tags t 
                INNER JOIN requests_tags rt ON t.id = rt.tag_id
                WHERE rt.request_id = ?
            `)
            .all(requestId);
    }
}