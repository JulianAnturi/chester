import CreateRequestView from "../../ui/views/request/CreateRequestView.js";
import editRecord from "../../utils/commands/editRecord.js";

export default async function (args, app) {

    const validation = await editRecord(args, app, app.repositories.requests, 'Request');
    if (!validation) {
        return;
    }

    const headers = app.repositories.headers.findByRequest(validation.id)
        .map(header => ({
            id: header.id,
            enabled: header.enabled,
            key: header.key,
            value: header.value
        }));

    const params = app.repositories.params.findByRequest(validation.id)
        .map(param => ({
            id: param.id,
            enabled: param.enabled,
            key: param.key,
            value: param.value
        }));
    //HACK: the body should have a different type of form different to key-value editor 
    const body = app.repositories.bodies.findByRequest(validation.id)
    // .map(body => ({
    //     id: body.id,
    //     enabled: body.enabled,
    //     key: body.key,
    //     value: body.value
    // }));

    const initialValues = {
        ...validation,
        headers,
        params,
        body
    }

    const view = new CreateRequestView(app, initialValues, app.repositories.requests);
    app.ui.viewManager.push(view);
    return;
} 