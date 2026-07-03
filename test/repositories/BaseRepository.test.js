import test from 'node:test';
import assert from 'node:assert';
import { migrate } from '../../src/database/sqlite/migrate.js';
import { createTestDatabase } from '../helpers/createTestDatabase.js';
import { BaseRepository } from '../../src/repositories/BaseRepository.js'


test('creates a workspace', async () => {

    const db = createTestDatabase();
    const migration =await migrate(db, {silent: false});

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
        updated_at: now
    });

    assert.equal(workspace.id, 1);
    assert.equal(workspace.name, 'Test Workspace');
    assert.equal(workspace.description, 'This is a test workspace');
    assert.equal(workspace.created_at, now);
    assert.equal(workspace.updated_at, now);
});

test('finds all workspaces', async () => {
    const db = createTestDatabase();
    await migrate(db, { silent: true});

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
    repository.create({
        name: 'Test Workspace 1',
        description: 'This is the first test workspace',
        created_at: now,
        updated_at: now
    });

    repository.create({
        name: 'Test Workspace 2',
        description: 'This is the second test workspace',
        created_at: now,
        updated_at: now
    });

    repository.create({
        name: 'Test Workspace 3',
        description: 'This is the third test workspace',
        created_at: now,
        updated_at: now
    });

    repository.create({
        name: 'Test Workspace 4',
        description: 'This is the fourth test workspace',
        created_at: now,
        updated_at: now
    });

    const workspaces = repository.findAll();
    assert.equal(workspaces.length, 4);
    assert.equal(workspaces[0].name, 'Test Workspace 1');
    assert.equal(workspaces[1].name, 'Test Workspace 2');
    assert.equal(workspaces[2].name, 'Test Workspace 3');
    assert.equal(workspaces[3].name, 'Test Workspace 4');
});

test('delete workspace', async () => {
    const db = createTestDatabase();
    await migrate(db, { silent: true});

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
    repository.create({
        name: 'Test Workspace 1',
        description: 'This is the first test workspace',
        created_at: now,
        updated_at: now
    });

    repository.delete(1);
    const workspaces = repository.findAll();
    assert.equal(workspaces.length, 0);
});

test('update workspace', async () => {
    const db = createTestDatabase();
    await migrate(db, { silent: true});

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
    repository.create({
        name: 'Test Workspace 1',
        description: 'This is the first test workspace',
        created_at: now,
        updated_at: now
    });

    const updatedWorkspace = repository.update(1, {
        name: 'Updated Workspace',
        description: 'This is the updated test workspace',
        updated_at: now
    });
    assert.equal(updatedWorkspace.name, 'Updated Workspace');
    assert.equal(updatedWorkspace.description, 'This is the updated test workspace');
    assert.equal(updatedWorkspace.updated_at, now);
});

test('filters columns when creating a workspace', async () => {
    const db = createTestDatabase();
    await migrate(db, { silent: true});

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
    await migrate(db, { silent: true});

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
