import { test, describe } from 'node:test';
import assert from 'node:assert';
import { migrate } from '../../src/database/sqlite/migrate.js';
import { createTestDatabase } from '../helpers/createTestDatabase.js';
import { BaseRepository } from '../../src/repositories/BaseRepository.js'

describe('BaseRepository', () => {


    const createRepository = async (intWorkSpace = 1) => {

        const db = createTestDatabase();
        const migration = await migrate(db, { silent: true });

        const repository = new BaseRepository(
            db,
            'workspaces',
            [
                'name',
                'description',
                'created_at',
                'updated_at'
            ]
        );
        if (typeof intWorkSpace !== 'number' || intWorkSpace <= 0)
            throw new Error('intworkspaces must be a number greater than 0');

        const now = new Date().toISOString();
        const workspaces = [];
        for (let i = 0; i < intWorkSpace; i++) {

            const now = new Date().toISOString();
            const workspace = await repository.create({
                name: 'Test Workspace ' + (i + 1),
                description: 'This is the ' + (i + 1) + ' test workspace',
                created_at: now,
                updated_at: now
            });
            workspaces.push(workspace);

        }

        return { db, repository, workspaces, now };
    }

    test('creates a workspace', async () => {

        const { db, repository, workspaces, now } = await createRepository(1);

        assert.equal(workspaces[0].id, 1);
        assert.equal(workspaces[0].name, 'Test Workspace 1');
        assert.equal(workspaces[0].description, 'This is the 1 test workspace');
        assert.equal(workspaces[0].created_at, now);
        assert.equal(workspaces[0].updated_at, now);
    });

    test('finds all workspaces', async () => {
        const { db, repository, workspaces } = await createRepository(4);


        const arrayWorkspaces = repository.findAll();
        assert.equal(arrayWorkspaces.length, 4);
        assert.equal(arrayWorkspaces[0].name, 'Test Workspace 1');
        assert.equal(arrayWorkspaces[1].name, 'Test Workspace 2');
        assert.equal(arrayWorkspaces[2].name, 'Test Workspace 3');
        assert.equal(arrayWorkspaces[3].name, 'Test Workspace 4');
    });

    test('deletes workspace', async () => {
        const { db, repository, workspaces } = await createRepository();

        const { changes } = repository.delete(1);
        const arrayWorkspaces = repository.findAll();
        assert.equal(arrayWorkspaces.length, 0);
        assert.notEqual(changes, 0);
    });


    test('updates workspace', async () => {
        const { db, repository, workspace } = await createRepository();

        const updatedWorkspace = repository.update(1, {
            name: 'Updated Workspace',
            description: 'This is the updated test workspace',
            updated_at: new Date().toISOString()
        });
        assert.equal(updatedWorkspace.name, 'Updated Workspace');
        assert.equal(updatedWorkspace.description, 'This is the updated test workspace');
        assert.equal(updatedWorkspace.updated_at, new Date().toISOString());
    });

    test('filters columns when creating a workspace', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const repository = new BaseRepository(
            db,
            'workspaces',
            [
                'name',
                'description',
                'created_at',
                'updated_at'
            ]
        );

        const now = new Date().toISOString();
        const workspace = repository.create({
            name: 'Test Workspace',
            description: 'This is a test workspace',
            created_at: now,
            updated_at: now,
            invalid_column: 'This column should be filtered out'
        });
        assert.equal(workspace.name, 'Test Workspace');
        assert.equal(workspace.description, 'This is a test workspace');
        assert.equal(workspace.created_at, now);
        assert.equal(workspace.updated_at, now);
        assert.equal(workspace.invalid_column, undefined);
    });

    test('throws an error when creating a workspace with no valid columns', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const repository = new BaseRepository(
            db,
            'workspaces',
            [
                'name',
                'description',
                'created_at',
                'updated_at'
            ]
        );

        assert.throws(() => {
            repository.create({
                invalid_column: 'This column should be filtered out'
            });
        }, Error, 'Expected error when creating workspace with no valid columns');
    });
})