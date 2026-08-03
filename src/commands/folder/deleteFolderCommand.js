import deleteRecord from "../../utils/commands/deleteRecord.js";
import AlertView from "../../ui/views/AlertView.js";
import ConfirmationAlert from "../../ui/views/ConfirmationAlert.js";

export default async function (args, app) {
    const repository = app.repositories.folders;
    const entityName = 'Folder';
    await deleteRecord(args, app, repository, entityName);
    return;
}