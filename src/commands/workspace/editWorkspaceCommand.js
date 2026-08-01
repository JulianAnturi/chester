import AlertView from "../../ui/views/AlertView.js";
import CreateWorkspaceView from "../../ui/views/workspace/CreateWorkspaceView.js";
export default async function (args, app) {
    const id = Number(args[1]) ? args[1] : Number( args );
    if (id == null) {
        const alert = new AlertView('id is not defined, executed command chester workspace:edit <id>', 'error', app);
        app.ui.viewManager.push(alert);
        return;
    }
    const workspaces = app.repositories.workspaces.findById(id);
    if (workspaces === undefined) {
        const alert = new AlertView(`Workspace with id ${id} does not exists`, 'error', app);
        app.ui.viewManager.push(alert);
        return;
    }

    const view = new CreateWorkspaceView(app, workspaces, app.repositories.workspaces);
    app.ui.viewManager.push(view);
}

const error = (message) => {
    if (this.message instanceof Object) {
        this.message = JSON.stringify(this.message);
    }
    throw new Error(message);
}