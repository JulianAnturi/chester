import deleteRecord from "../../utils/commands/deleteRecord.js";

export default async function (args, app) {
    const repository = app.repositories.folders;
    await deleteRecord(args, app, repository, 'Folder');
    return;
}