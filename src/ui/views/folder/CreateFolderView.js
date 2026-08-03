import BaseFormView from '../BaseFormView.js';

export default class CreateFolderView extends BaseFormView {

    constructor(app, initialValues = null, repository) {

        const isEditing = initialValues !== null && initialValues !== undefined;
        const name = 'Folder';
        const title = isEditing ? `Edit ${name}` : `Create ${name}`;

        const collections = [
            {
                value: null,
                label: 'select a collection'
            },
            ...app.repositories.collections.findAll()
                .map(f => ({
                    value: f.id,
                    label: f.name
                }))
        ]
        const parentFolders = [
            {
                value: null,
                label: 'select a parent folder'
            },
            ...app.repositories.folders.findAll()
                .map(f => ({
                    value: f.id,
                    label: f.name
                }))
        ];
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
                name: 'collection_id',
                label: 'Collection',
                type: 'select',
                options: collections,
            },
            {
                name: 'parent_folder_id',
                label: 'Parent Folder',
                type: 'select',
                options: parentFolders,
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
            const collectionField = this.fields.find(f => f.name == 'collection_id');
            const collectionOptions = collectionField.options;

            let collectionValue = '';
            this.state.updated_at = now;
            const validation = this._validateData();
            if (!validation.success) {
                this.showAlert(validation.message, 'warning');
                return;
            }

            let valuesToSave = {
                name: this.state.name,
                description: this.state.description,
                collection_id: this.state.collection_id,
                parent_folder_id: this.state.parent_folder_id === 0 ? null : this.state.parent_folder_id,
                created_at: this.state?.created_at != undefined ? this.state.created_at : now,
                updated_at: now
            }
            // throw new Error(JSON.stringify(valuesToSave));
            if (this.isEditing) {
                this.state.id = this.currentRecordId;
                this.repository.update(this.currentRecordId, valuesToSave);
                this.showAlert(`${this.name} updated successfully`, 'success');
            } else {
                this.state.created_at = now;
                this.repository.create(valuesToSave);
                this.showAlert(`${this.name} created successfully`, 'success');
            }
        } catch (error) {
            throw new Error(error);
        }
    }
    _validateData() {
        if (this.state.collection_id === null || this.state.collection_id === 0) {
            return { success: false, 'message': 'Collection is required' }
        }
        return { success: true }
    }
}