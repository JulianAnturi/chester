import BaseListView from '../BaseListView.js';

export default class ListFolderView extends BaseListView {
    
    constructor(app, repo) {
        super(app,
            'List Folders',
            repo,
            {
                edit: 'folder:edit',
                delete: 'folder:delete',
                open: 'folder:edit',
                create: 'folder:create'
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