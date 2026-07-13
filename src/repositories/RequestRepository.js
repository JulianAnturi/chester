import BaseRepository from "./BaseRepository.js";

export default class RequestRepository extends BaseRepository {

    constructor(db) {
        super(db, 'requests',
            [
                'name',
                'description',
                'method',
                'url',
                'folder_id',
                'created_at',
                'updated_at'
            ]
        );
    }
    /**
     * it show all request inside the searched folder
     * @param {int} folderId 
     * 
     */
    findByFolderId(folderId) {
        return this.db
            .prepare('SELECT * FROM requests where folder_id = ?')
            .all(folderId)
    }

    /**
     * all requests have a specific tag 
     * @param {int } tagId  
     * 
     */
    findByTagId(tagId) {
        try {
            const requestTag = this.db
                .prepare(`SELECT r.*
            FROM requests r
            INNER JOIN requests_tags rt ON r.id = rt.request_id
            WHERE rt.tag_id = ?
            `).all(tagId);
            return requestTag;
        } catch (err) {
            return err;
        }
    }

}