import CreateRequestView from "../../ui/views/request/CreateRequestView.js";
import editRecord from "../../utils/commands/editRecord.js";

export default async function (args, app) {

    const validation = await editRecord(args, app, app.repositories.requests, 'Request');
    if (!validation) {
        return;
    }

    const headers = app.repositories.headers.findByRequest(validation.id).map(header => ({
        key: header.key,
        value: header.value
    }));

    const params = app.repositories.params.findByRequest(validation.id).map(param => ({
        key: param.key,
        value: param.value
    }));

    const body = app.repositories.bodies.findByRequest(validation.id).map(body => ({
        key: body.key,
        value: body.value
    }));

    const initialValues = {
        ...validation, // this is the request object
        headers,
        params,
        body

    }

    const view = new CreateRequestView(app, initialValues, app.repositories.requests);
    app.ui.viewManager.push(view);
    return;
} 