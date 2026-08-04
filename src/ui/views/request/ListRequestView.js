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
                create: 'request:create',
                duplicate: 'request:duplicate'
            });
        this.repo = repo;
        this.app = app;
    }
    handleKey(ch, key) {

        if (key.name === 'u') {
            this.duplicateRecord(this.records[this.state.focus]);
            return
        }
        if (key)
            super.handleKey(ch, key);
    }

    duplicateRecord(record) {

        this.app.commands.run(
            this.actions.duplicate,
            [record.id]
        );
    }
}