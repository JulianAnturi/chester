import CreateCollectionView from "../../ui/views/collection/CreateCollectionView.js";
import editRecord from "../../utils/commands/editRecord.js";
export default async function (args, app) {
    const collections = await editRecord(args, app, app.repositories.collections, 'Collection');
    if (!collections) {
        return;
    }
    const view = new CreateCollectionView(app, collections, app.repositories.collections);
    app.ui.viewManager.push(view);
}

const error = (message) => {
    if (this.message instanceof Object) {
        this.message = JSON.stringify(this.message);
    }
    throw new Error(message);
}