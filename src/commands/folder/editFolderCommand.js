import CreateFolderView from "../../ui/views/folder/CreateFolderView.js";
import editRecord from "../../utils/commands/editRecord.js";

export default async function (args, app) {
    const validation = await editRecord(args, app, app.repositories.folders, 'Folder');
    if (!validation) {
        return;
    }

    const view = new CreateFolderView(app, validation, app.repositories.folders);
    app.ui.viewManager.push(view);
    return;
}