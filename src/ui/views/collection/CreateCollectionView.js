import BaseFormView from '../BaseFormView.js';
import KeyValueEditorView from '../KeyValueEditorView.js';

export default class CreateCollectionView extends BaseFormView {

    constructor(app, initialValues = null, repository) {

        const isEditing = initialValues !== null && initialValues !== undefined;
        const name = 'Collection';
        const title = isEditing ? `Edit ${name}` : `Create ${name}`;

        const workspaces = [
            {
                value: null,
                label: 'select a workspace'
            },
            ...app.repositories.workspaces.findAll()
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
                name: 'workspace_id',
                label: 'Workspace',
                type: 'select',
                options: workspaces,
            },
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
            const workspaceField = this.fields.find(f => f.name == 'workspace_id');
            const workspaceOptions = workspaceField.options;

            let workspaceValue = '';
            this.state.updated_at = now;
            const validation = this._validateData();
            if (!validation.success) {
                this.showAlert(validation.message, 'warning');
                return;
            }

            let valuesToSave = {
                name: this.state.name,
                description: this.state.description,
                workspace_id: this.state.workspace_id,
                created_at: this.state?.created_at != undefined ? this.state.created_at : now,
                updated_at: now
            }
            // throw new Error(JSON.stringify(valuesToSave));
            if (this.isEditing) {
                this.state.id = this.currentRecordId;

                this.repository.update(this.currentRecordId, this.state);
                this.showAlert(`${this.name} updated successfully`, 'success');
            } else {
                this.state.created_at = now;
                this.repository.create(valuesToSave);
                this.showAlert(`${this.name} created successfully`, 'success');
            }
        } catch (error) {
            throw new Error(error);
            this.showAlert(error.message, 'error');
            return;
        }
    }
    _validateData() {
        if (this.state.workspace_id === null || this.state.workspace_id === 0) {
            return { success: false, 'message': 'Workspace is required' }
        }
        return { success: true }
    }
}