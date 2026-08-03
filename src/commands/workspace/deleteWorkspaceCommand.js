import deleteRecord from "../../utils/commands/deleteRecord.js";

export default async function (args, app) {
    deleteRecord(args, app, app.repositories.workspaces, 'Workspace');
    return;
}