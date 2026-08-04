import ListRequestView from '../../ui/views/request/ListRequestView.js';
export default async function (args, app) {

    const requestRepo = app.repositories.requests;
    const view = new ListRequestView(app,requestRepo );

    app.ui.viewManager.push(view);
} 