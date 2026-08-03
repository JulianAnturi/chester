import AlertView from "../../ui/views/AlertView.js";
import ConfirmationAlert from "../../ui/views/ConfirmationAlert.js";
/**
 * 
 * @param {*} args 
 * @param {*} app 
 * @param {*} repository example: app.repositories.workspace 
 * @param {*} entityName example: Workspace
 * @returns 
 */
export default async function deleteRecord(args, app, repository, entityName) {
    const id = Number(args[1]) ? args[1] : Number(args);

    if (id == null) {
        const alert = new AlertView(`id is not defined, executed command chester ${entityName.toLowerCase()}:delete <id>`, 'error', app);
        app.ui.viewManager.push(alert);
        return;
    }

    const workspace = repository.findById(id);
    if (typeof workspace !== 'object') {
        const alert = new AlertView(`${entityName} with id ${id} was not deleted because it does not exists`, 'error', app);
        app.ui.viewManager.push(alert);
        return;
    }
    const confirmed = await new ConfirmationAlert(
        `are you sure to delete ${entityName}?`,
        'warning',
        app,
    ).show();
    if (confirmed) {

        const isDeleted = repository.delete(id);
        if (isDeleted.changes >= 1) {
            const alert = new AlertView(`${entityName} with id ${id} deleted successufully`, 'success', app);
            app.ui.viewManager.push(alert);
            return;
        }
        const alert = new AlertView(`Ups, something goes wrong. ${entityName} was not deleted`, 'error', app);
        app.ui.viewManager.push(alert);
    }
    return;
}