export class TagRepository extends BaseRepository {

    constructor(db) {
        super(db, 'tags',
            [
                'name',
                'color',
            ]
        );
    }
}