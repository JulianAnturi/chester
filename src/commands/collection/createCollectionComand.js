import CreateCollectionView from "../../ui/views/collection/CreateCollectionView.js";
export default async function (args, app) {

    const view =
        new CreateCollectionView(
            app,
            null,
            app.repositories.collections
        );

    app.ui.viewManager.push(view);
} 