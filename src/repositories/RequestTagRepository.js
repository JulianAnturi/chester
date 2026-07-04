export class TagRepository extends BaseRepository {

    constructor(db) {
        super(db, 'requests_tags',
            [
                'request_id',
                'tag_id',
            ]
        );
    }
}