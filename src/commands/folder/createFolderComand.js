import CreateFolderView from "../../ui/views/folder/CreateFolderView.js";
export default async function (args, app) {

    const view =
        new CreateFolderView(
            app,
            null,
            app.repositories.folders
        );

    app.ui.viewManager.push(view);
} 