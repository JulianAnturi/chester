import BaseListView from '../BaseListView.js';
import { AUTH_OWNER } from "../../../constants/authOwner.js"

export default class ListFolderView extends BaseListView {
    
    constructor(app, repo) {
        super(app,
            'List Folders',
            repo,
            {
                edit: 'folder:edit',
                delete: 'folder:delete',
                open: 'folder:edit',
                create: 'folder:create',
                auth: AUTH_OWNER.FOLDER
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