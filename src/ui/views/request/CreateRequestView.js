import BaseFormView from '../BaseFormView.js';
import { HTTP_METHODS } from "../../../constants/methods.js";
import KeyValueEditorView from '../KeyValueEditorView.js';

export default class CreateRequestView extends BaseFormView {

    constructor(app) {

        const folders = [
            {
                value: null,
                label: 'Select a folder'
            },
            app.repositories.folders.findAll()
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
                value: []
            },
            {
                name: 'params',
                label: 'Params',
                type: 'modal',
                value: []
            },
            {
                name: 'body',
                label: 'Body',
                type: 'modal',
                value: []
            }
        ];

        super(app, 'Create Request', fields);
        this.app = app;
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

        if (key.ctrl && key.name === 's') {
            this._saveRequest();
        }
        if (key)
            super.handleKey(ch, key);
    }

    _saveRequest() {
        try {
            const methodField = this.fields.find(f => f.name == 'method');
            const methodValue = methodField.options[this.state.method]?.value;
            const folderField = this.fields.find(f => f.name == 'folder_id');
            const folderOptions = folderField.options;
            let folderValue = '';
            if (folderOptions.length === 0 || String(this.state.folder_id === 0)) {
                folderValue = null
            }
            else { folderValue = folderOptions[this.state.folder_id]?.value };
            const stateToSave = {
                ...this.state,
                method: methodValue,
                folder_id: folderValue
            };
            const requestService = this.app.services.request;
            const result = requestService.createRequest(this.app.db, stateToSave);
            if (result.success) {
                this.showAlert(result.message, 'success');
            } else {
                this.showAlert(`\n ERROR creating request: ${result.message}\n`, 'error');
            }

            return;
        } catch (error) {
            this.showAlert(error.message, 'error');
            return;
        }
    }
}