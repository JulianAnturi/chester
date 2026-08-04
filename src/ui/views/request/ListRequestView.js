import BaseListView from '../BaseListView.js';

export default class ListRequestView extends BaseListView {

    constructor(app, repo) {
        super(
            app,
            'List Requests',
            repo,
            {
                edit: 'request:edit',
                delete: 'request:delete',
                open: 'request:edit',
                create: 'request:create'

            });
        this.repo = repo;
        this.app = app;
    }
    handleKey(ch, key) {
        if (key)
            super.handleKey(ch, key);
    }
}