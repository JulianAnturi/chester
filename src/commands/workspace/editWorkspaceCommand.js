import CreateWorkspaceView from "../../ui/views/workspace/CreateWorkspaceView.js";
import editRecord from "../../utils/commands/editRecord.js";
export default async function (args, app) {
    const workspace = await editRecord(args, app, app.repositories.workspaces, 'Workspace');
    if (!workspace) {
        return;
    }

    const view = new CreateWorkspaceView(app, workspace, app.repositories.workspaces);
    app.ui.viewManager.push(view);
}

const error = (message) => {
    if (this.message instanceof Object) {
        this.message = JSON.stringify(this.message);
    }
    throw new Error(message);
}