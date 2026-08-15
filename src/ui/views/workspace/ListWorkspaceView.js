import BaseListView from '../BaseListView.js';
import { AUTH_OWNER } from "../../../constants/authOwner.js"

export default class ListWorkspaceView extends BaseListView {

    constructor(app, repo, columns) {
        super(app,
            'List Workspaces',
            repo,
            {
                edit: 'workspace:edit',
                delete: 'workspace:delete',
                open: 'workspace:edit',
                create: 'workspace:create',
                auth: AUTH_OWNER.WORKSPACE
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