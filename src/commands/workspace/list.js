export default function (args, app) {
    const workspaces = app.repositories.workspaces.findAll();
    console.table(workspaces);

}