import BaseListView from '../BaseListView.js';

export default class ListRequestView extends BaseListView {

    constructor(app, requests, columns) {
        super(app, 'List Requests', requests, columns);
        this.requests = requests;
        this.columns = columns;
        this.app = app;
    }
    handleKey(ch, key) {
        if (key)
            super.handleKey(ch, key);
    }
}