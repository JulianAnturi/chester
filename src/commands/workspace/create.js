import runForm from '../../ui/forms/runForm.js';
export default async function (args, app) {
    const values = await runForm({
        title: 'Create Workspace',
        fields: [
            {
                name: 'name',
                label: 'Name'
            },
            {
                name: 'description',
                label: 'Description'
            }
        ]
    });

    const workspace = app.repositories.workspaces.create({
        ...values,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    });
    console.log(`Workspace created: ${workspace.name}`);
} 