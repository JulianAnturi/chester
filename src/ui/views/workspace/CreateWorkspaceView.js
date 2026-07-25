import BaseFormView from '../BaseFormView.js';
import KeyValueEditorView from '../KeyValueEditorView.js';

export default class CreateWorkspaceView extends BaseFormView {

    constructor(app, initialValues = null) {

        const isEditing = initialValues !== null && initialValues !== undefined;
        const title = isEditing ? 'Edit Workspace' : 'Create Workspace';
        const folders = app.repositories.folders.findAll()
            .map(f => ({
                value: f.id,
                label: f.name
            }));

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
        this.workspaceId = isEditing ? initialValues.id : null;
    }
    handleKey(ch, key) {

        const currentField = this.fields[this.state.focus];


        if (key.ctrl && key.name === 's') {
            this._saveWorkspace();
            return;
        }
        if (key)
            super.handleKey(ch, key);
    }

    _saveWorkspace() {
        try {
            const workspaceRepository = this.app.repositories.workspaces;
            const now = new Date().toISOString();

            const dataToSave = {
                'name': this.state.name,
                'description': this.state.description,
                'created_at': now,
                'updated_at': now
            };
            let result;

            if (this.isEditing) {
                dataToSave.id = this.workspaceId;
                if (this.state.created_at)
                    dataToSave.created_at = this.state.created_at;

                result = workspaceRepository.update(this.workspaceId, dataToSave);
                this.showAlert('Workspace updated successfully', 'success');
            } else {
                result = workspaceRepository.create(dataToSave);
                this.showAlert('Workspace created successfully', 'success');
            }
        } catch (error) {
            this.showAlert(error.message, 'error');
            return;
        }
    }
}