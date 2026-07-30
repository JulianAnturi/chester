import BaseListView from '../BaseListView.js';

export default class ListWorkspaceView extends BaseListView {

    constructor(app, repo, columns) {
        super(app,
            'List Workspaces',
            repo,
            {
                edit: 'workspace:edit',
                delete: 'workspace:delete',
                open: 'workspace:edit',
                create: 'workspace:create'
            }
        );
        this.repo = repo;
        this.columns = columns;
        this.app = app;
    }
    handleKey(ch, key) {
        if (key)
            super.handleKey(ch, key);
    }
}