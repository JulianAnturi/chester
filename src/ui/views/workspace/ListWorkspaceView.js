import BaseListView from '../BaseListView.js';

export default class ListWorkspaceView extends BaseListView {

    constructor(app, workspaces, columns) {
        super(app, 'List Workspaces', workspaces, columns);
        this.workspaces = workspaces;
        this.columns = columns;
        this.app = app;
    }
    handleKey(ch, key) {
        if (key)
            super.handleKey(ch, key);
    }
}