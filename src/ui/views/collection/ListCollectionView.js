import BaseListView from '../BaseListView.js';

export default class ListCollectionView extends BaseListView {

    constructor(app, repo) {
        super(app,
            'List Collections',
            repo,
            {
                edit: 'collection:edit',
                delete: 'collection:delete',
                open: 'collection:edit',
                create: 'collection:create'
            }
        );
        this.repo = repo;
        this.app = app;
    }
    handleKey(ch, key) {
        if (key)
            super.handleKey(ch, key);
    }
}