import deleteRecord from "../../utils/commands/deleteRecord.js";

export default async function (args, app) {
    await deleteRecord(args, app, app.repositories.collections, 'Collection');
    return;
}