import ListWorkspaceView from "../../ui/views/workspace/ListWorkspaceView.js"
export default (args, app) => {
    const workspaceRepo = app.repositories.workspaces
    const columns = workspaceRepo.columns;
    const workspaces = workspaceRepo.findAll();
    const view = new ListWorkspaceView(app, workspaces, columns);
    app.ui.viewManager.push(view);

}