import RequestService from '../../services/requestService/RequestService.js';
import AlertView from '../../ui/views/AlertView.js';
import ConfirmationAlert from '../../ui/views/ConfirmationAlert.js';
export default async function (args, app) {

    const id = Number(args[1]) ? args[1] : Number(args);
    const entityName = 'Request';
    const repository = app.repositories.requests;

    if (id == null) {
        const alert = new AlertView(`id is not defined, executed command chester ${entityName.toLowerCase()}:duplicate <id>`, 'error', app);
        app.ui.viewManager.push(alert);
        return;
    }

    const workspace = repository.findById(id);
    if (typeof workspace !== 'object') {
        const alert = new AlertView(`${entityName} with id ${id} was not found`, 'error', app);
        app.ui.viewManager.push(alert);
        return;
    }
    const confirmed = await new ConfirmationAlert(
        `are you sure to duplicate ${entityName}?`,
        'warning',
        app,
    ).show();
    if (confirmed) {

        const requestService = new RequestService();
        const isDuplicated = requestService.duplicateRequest(app.db, id);
        if (typeof isDuplicated != 'undefined') {
            const alert = new AlertView(`${entityName} with id ${id} duplicated successufully`, 'success', app);
            app.ui.viewManager.push(alert);
            return;
        }
    }
    return;
}