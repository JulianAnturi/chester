import CreateRequestView from "../../ui/views/request/CreateRequestView.js";

export default async function(args, app) {

    const view =
        new CreateRequestView(app);

    app.ui.viewManager.push(view);
} 