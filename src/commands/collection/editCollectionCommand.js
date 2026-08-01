import AlertView from "../../ui/views/AlertView.js";
import CreateCollectionView from "../../ui/views/collection/CreateCollectionView.js";
export default async function (args, app) {
    const id = Number(args[1]) ? args[1] : Number( args );
    if (id == null) {
        const alert = new AlertView('id is not defined, executed command chester collection:edit <id>', 'error', app);
        app.ui.viewManager.push(alert);
        return;
    }
    const collections = app.repositories.collections.findById(id);
    if (collections === undefined) {
        const alert = new AlertView(`Collection with id ${id} does not exists`, 'error', app);
        app.ui.viewManager.push(alert);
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