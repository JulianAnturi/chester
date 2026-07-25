import CreateWorkspaceView from "../../ui/views/workspace/CreateWorkspaceView.js";
export default async function(args, app) {
    const view =
        new CreateWorkspaceView(app);

    app.ui.viewManager.push(view);
} 