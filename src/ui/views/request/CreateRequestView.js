import BaseFormView from '../BaseFormView.js';
import blessed from 'blessed';
import { HTTP_METHODS } from "../../../constants/methods.js";
import KeyValueEditorView from '../KeyValueEditorView.js';
import renderForm from '../../forms/renderForm.js';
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
                label: 'Name',

                layout: {
                    row: 0,
                    col: 0,
                    colSpan: 3
                }
            },
            {
                name: 'description',
                label: 'Description',

                layout: {
                    row: 0,
                    col: 3,
                    colSpan: 8
                }
            },

            {
                name: 'method',
                label: 'Method',
                type: 'select',
                options: HTTP_METHODS,
                layout: {
                    row: 1,
                    col: 0,
                    colSpan: 2
                }
            },
            {
                name: 'url',
                label: 'Url',
                layout: {
                    row: 1,
                    col: 2,
                    colSpan: 10
                }
            },
            {
                name: 'folder_id',
                label: 'Folder',
                type: 'select',
                options: folders,

                layout: {
                    row: 2,
                    col: 0,
                    colSpan: 3
                }
            },
            {
                name: 'headers',
                label: 'Headers',
                type: 'modal',
                value: headers,

                layout: {
                    row: 2,
                    col: 3,
                    colSpan: 3
                }
            },
            {
                name: 'params',
                label: 'Params',
                type: 'modal',
                value: params,

                layout: {
                    row: 2,
                    col: 6,
                    colSpan: 3
                }
            },
            {
                name: 'body',
                label: 'Body',
                type: 'modal',
                value: body,

                layout: {
                    row: 2,
                    col: 9,
                    colSpan: 3
                }
            }
        ];
        super(app, title, fields, initialValues || {});
        this.isEditing = isEditing;
        this.app = app;
        this.initialValues = initialValues;
        this.repository = repository;
        this.response = null;
        this.responseBox = null;

        this.app.logger(import.meta.filename, initialValues);
    }
    handleKey(ch, key) {
        if (!key) return;
        const currentField = this.fields[this.state.focus];

        if (key.ctrl && key.name === 'r') {
            this._executeRequest();
            return;
        }
        if (key.name === 'enter' && currentField?.type === 'modal') {
            this.openKeyValueEditor(currentField);
            return;
        }

        if (key.ctrl && key.name === 's') {
            this._saveRequest();
            return;
        }

        if (key)
            super.handleKey(ch, key);
    }

    _saveRequest() {
        try {
            let stateToSave = {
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

            let result;
            if (!this.isEditing) {
                result = this.app.services.request.createRequest(stateToSave);
            } else {
                const requestId = this.initialValues?.id;
                stateToSave = { id: requestId, ...stateToSave };
                result = this.app.services.request.editRequest(stateToSave);
            }

            if (!result.success) {
                this.showAlert(result, 'error');
                return;
            }
            this.showAlert(result.message, 'success');
            return;
        } catch (error) {
            this.showAlert(error.message, 'error');
            return;
        }
    }
    //HACK: check if field == body, then open a different type of form different to key-value editor
    openKeyValueEditor(field) {

        this.app.ui.viewManager.push(
            new KeyValueEditorView(
                this.app,
                field.label,
                this.state,
                field.name
            )
        );
    }

    getLayout() {
        return {
            columns: 12,
            rows: 2,

            areas: {
                form: {
                    row: 0,
                    col: 0,
                    colSpan: 12
                },

                response: {
                    row: 1,
                    col: 0,
                    colSpan: 12
                }
            }
        };
    }

    render(parent) {

        const grid = this.renderGrid(parent);

        renderForm(
            grid.form,
            this.fields,
            this.state,
            this.title
        );

        this.renderResponse(
            grid.response,
            this.response
        );

        this.screen.render();
    }

    async _executeRequest() {


        const request = {
            method: this.state.method || 'GET',
            url: this.state.url || '',
            headers: this.state.headers || [],
            params: this.state.params || [],
            body: this.state.body || []
        };
        try {

            const httpClient = this.app.services.httpClient;

            const response = await httpClient.makeRequest(request);
            this.app.logger(import.meta.filename,
                response
            )
        } catch (error) {
            this.app.logger(import.meta.filename, error.message);
            this.showAlert(error.message, 'error');

        }


    }
    renderResponse(parent, response) {

        this.responseBox = blessed.box({
            parent,

            top: 0,
            left: 0,

            width: '100%',
            height: '100%',

            border: {
                type: 'line'
            },

            label: ' Response ',

            scrollable: true,
            alwaysScroll: true,

            keys: true,
            mouse: true,

            content: response
                ? JSON.stringify(response, null, 2)
                : ''
        });
    }
}