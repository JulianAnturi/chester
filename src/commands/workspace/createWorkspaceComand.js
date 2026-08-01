import CreateWorkspaceView from "../../ui/views/workspace/CreateWorkspaceView.js";
export default async function (args, app) {
    const view =
        new CreateWorkspaceView(
            app,
            null,
            app.repositories.workspaces
        );

    app.ui.viewManager.push(view);
} 