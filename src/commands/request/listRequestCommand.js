import ListRequestView from '../../ui/views/request/ListRequestView.js';
export default async function (args, app) {

    const requestRepo = app.repositories.requests;
    const columns = app.repositories.requests.columns;
    const requests = requestRepo.findAll();
    const view = new ListRequestView(app, requests, columns);

    app.ui.viewManager.push(view);
} 