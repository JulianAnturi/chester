// import ListCollectionView from '../../ui/views/collection/ListCollectionView.js';
import ListFolderView from '../../ui/views/folder/ListFolderView.js';
export default (args, app) => {
    const view = new ListFolderView(app, app.repositories.folders);
    app.ui.viewManager.push(view);
}