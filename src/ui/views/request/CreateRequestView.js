import BaseFormView from '../BaseFormView.js';
import { HTTP_METHODS } from "../../../constants/methods.js";
import KeyValueEditorView from '../KeyValueEditorView.js';
import RequestService from '../../../services/requestService/RequestService.js';

export default class CreateRequestView extends BaseFormView {

    constructor(app, initialValues = null, repository) {

        const isEditing = initialValues !== null && initialValues !== undefined;
        let headers = [];
        let params = [];
        let body = [];

        if (isEditing) {
            headers = initialValues.headers;
            params = initialValues.params;
            body = initialValues.body;
        }
        const name = 'Request';
        const title = isEditing ? `Edit ${name}` : `Create ${name}`;

        const folders = [
            {
                value: null,
                label: 'Select a folder'
            },
            ...app.repositories.folders.findAll()
                .map(f => ({
                    value: f.id,
                    label: f.name
                }))
        ]
        const fields = [
            {
                name: 'name',
                label: 'Name'
            },
            {
                name: 'description',
                label: 'Description'
            },
            {
                name: 'url',
                label: 'Url'
            },
            {
                name: 'method',
                label: 'Method',
                type: 'select',
                options: HTTP_METHODS
            },
            {
                name: 'folder_id',
                label: 'Folder',
                type: 'select',
                options: folders,
            },
            {
                name: 'headers',
                label: 'Headers',
                type: 'modal',
                value: headers
            },
            {
                name: 'params',
                label: 'Params',
                type: 'modal',
                value: params
            },
            {
                name: 'body',
                label: 'Body',
                type: 'modal',
                value: body
            }
        ];
        super(app, title, fields, initialValues || {});
        this.app = app;
        this.repository = repository;
    }
    handleKey(ch, key) {

        const currentField = this.fields[this.state.focus];

        if (key.name === 'enter' && currentField.type === 'modal') {

            this.app.ui.viewManager.push(
                new KeyValueEditorView(
                    this.app,
                    currentField.label,
                    this.state,
                    currentField.name
                )
            );
            this.app.ui.viewManager.render();

            return;
        }

        if (key.ctrl && key.name === 's' || key.name === 'enter') {
            this._saveRequest();
        }
        if (key)
            super.handleKey(ch, key);
    }

    _saveRequest() {
        try {
            const stateToSave = {
                ...this.state,
                folder_id:
                    this.state.folder_id === 0 ? null : this.state.folder_id
            };
            delete stateToSave.focus;
            delete stateToSave.cursor;

            Object
                .keys(stateToSave)
                .filter(key => key.endsWith('_index'))
                .forEach(key => delete stateToSave[key]);

            const requestService = new RequestService();
            const result = requestService.createRequest(this.app.db, stateToSave);

            if (!result.success) {
                this.showAlert(result.message, 'error');
                return;
            }
            this.showAlert(result.message, 'success');
            return;
        } catch (error) {
            this.showAlert(error.message, 'error');
            return;
        }
    }
}