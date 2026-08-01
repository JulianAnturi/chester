import AlertView from "../../ui/views/AlertView.js";
import ConfirmationAlert from "../../ui/views/ConfirmationAlert.js";
import deleteRecord from "../../utils/commands/deleteRecord.js";

export default async function (args, app) {
    deleteRecord(args, app, app.repositories.collections, 'Collection');
    return;
}