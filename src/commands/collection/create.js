import runForm from '../../ui/forms/runForm.js';
export default async function createCollection(args, app) {
    const workspaces = app.repositories.workspaces.findAll()
        .map(w => ({
            value: w.id,
            label: w.name
        }));

    const values = await runForm({

        title: 'Create collection',
        fields: [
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
        ]
    });

    const collection = app.repositories.collections.create({
        ...values,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    });
    console.log(`collection created: ${collection.name}`);
} 