import deleteRecord from "../../utils/commands/deleteRecord.js";

export default async function (args, app) {
    const repository = app.repositories.requests;
    await deleteRecord(args, app, repository, 'Request');
    return;
}