import AlertView from "../../ui/views/AlertView.js";
import CreateWorkspaceView from "../../ui/views/workspace/CreateWorkspaceView.js";
export default async function (args, app) {
    const id = Number(args[1]) ? args[1] : Number(args);

    if (id == null) {
        const alert = new AlertView('id is not defined, executed command chester workspace:delete <id>', 'error', app);
        app.ui.viewManager.push(alert);
        return;
    }
    const workspace = app.repositories.workspaces.findById(id);
    if (!workspace) {
        const alert = new AlertView(`Workspace with id ${id} was not deleted because it does not exists`, 'error', app);
        app.ui.viewManager.push(alert);
        return;
    }
    const isDeleted = app.repositories.workspaces.delete(id);
    if (isDeleted.changes >= 1) {
        const alert = new AlertView(`Workspace with id ${id} deleted successufully`, 'success', app);
        app.ui.viewManager.push(alert);
        return;
    }
    const alert = new AlertView(`Ups, something goes wrong. Workspace was not deleted`, 'error', app);
    app.ui.viewManager.push(alert);
    return;
}
