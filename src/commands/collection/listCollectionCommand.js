import ListCollectionView from '../../ui/views/collection/ListCollectionView.js';
export default (args, app) => {
    const view = new ListCollectionView(app, app.repositories.collections);
    app.ui.viewManager.push(view);
}