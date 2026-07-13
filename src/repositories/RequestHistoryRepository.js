import BaseRepository from "./BaseRepository.js";

export default class RequestHistoryRepository extends BaseRepository {

    constructor(db) {
        super(db, 'requests_history',
            [
                'method',
                'endpoint',
                'status_code',
                'exec_time',
                'timestamp'
            ]
        );
    }
}