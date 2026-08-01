import BaseFormView from '../BaseFormView.js';
import KeyValueEditorView from '../KeyValueEditorView.js';

export default class CreateWorkspaceView extends BaseFormView {

    constructor(app, initialValues = null, repository) {

        const isEditing = initialValues !== null && initialValues !== undefined;
        const name = 'Workspace';
        const title = isEditing ? `Edit ${name}` : `Create ${name}`;
        const fields = [
            {
                name: 'name',
                label: 'Name'
            },
            {
                name: 'description',
                label: 'Description'
            }
        ];

        super(app, title, fields, initialValues || {});
        this.isEditing = isEditing;
        this.app = app;
        this.name = name;
        this.currentRecordId = isEditing ? initialValues.id : null;
        this.repository = repository;
    }
    handleKey(ch, key) {

        const currentField = this.fields[this.state.focus];


        if (key.ctrl && key.name === 's') {
            this._saveRecord();
            return;
        }
        if (key)
            super.handleKey(ch, key);
    }

    _saveRecord() {
        try {
            const now = new Date().toISOString();

            const dataToSave = {
                'name': this.state.name,
                'description': this.state.description,
                'created_at': now,
                'updated_at': now
            };

            if (this.isEditing) {
                dataToSave.id = this.currentRecordId;
                if (this.state.created_at)
                    dataToSave.created_at = this.state.created_at;

                this.repository.update(this.currentRecordId, dataToSave);
                this.showAlert(`${this.name} updated successfully`, 'success');
            } else {
                this.repository.create(dataToSave);
                this.showAlert(`${this.name} created successfully`, 'success');
            }
        } catch (error) {
            this.showAlert(error.message, 'error');
            return;
        }
    }
}