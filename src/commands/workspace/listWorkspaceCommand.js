import ListWorkspaceView from "../../ui/views/workspace/ListWorkspaceView.js"
export default (args, app) => {
    const view = new ListWorkspaceView(app, app.repositories.workspaces);
    app.ui.viewManager.push(view);
}