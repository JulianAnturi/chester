import { test, describe } from 'node:test';
import assert from 'node:assert';
import { migrate } from '../../../src/database/sqlite/migrate.js';
import { createTestDatabase } from '../../helpers/createTestDatabase.js';
import { WorkspaceRepository } from '../../../src/repositories/WorkspaceRepository.js';
import { CollectionRepository } from '../../../src/repositories/CollectionRepository.js';
import { FolderRepository } from '../../../src/repositories/FolderRespository.js';
import { RequestRepository } from '../../../src/repositories/RequestRepository.js';
import { TagRepository } from '../../../src/repositories/TagRepository.js';
import { RequestTagRepository } from '../../../src/repositories/RequestTagRepository.js';

describe('Workspace - globalSearch', () => {

    // Helper to create test data
    async function createTestData(db) {
        const workspaceRepo = new WorkspaceRepository(db);
        const collectionRepo = new CollectionRepository(db);
        const folderRepo = new FolderRepository(db);
        const requestRepo = new RequestRepository(db);
        const tagRepo = new TagRepository(db);

        const now = new Date().toISOString();

        const workspace = await workspaceRepo.create({
            name: 'Workspace Test',
            created_at: now,
            updated_at: now
        });

        const collection = await collectionRepo.create({
            name: 'Collection Test',
            workspace_id: workspace.id,
            created_at: now,
            updated_at: now
        });

        const folder1 = await folderRepo.create({
            name: 'Folder Test 1',
            collection_id: collection.id,
            parent_folder_id: null,
            created_at: now,
            updated_at: now
        });

        const folder2 = await folderRepo.create({
            name: 'Folder Test 2',
            collection_id: collection.id,
            parent_folder_id: folder1.id,
            created_at: now,
            updated_at: now
        });

        const request1 = await requestRepo.create({
            name: 'Request Test 1',
            description: 'First test request',
            method: 'GET',
            url: 'https://api.test.com/v1/users',
            folder_id: folder1.id,
            created_at: now,
            updated_at: now
        });

        const request2 = await requestRepo.create({
            name: 'Request Test 2',
            description: 'Second test request',
            method: 'POST',
            url: 'https://api.test.com/v1/users/create',
            folder_id: folder2.id,
            created_at: now,
            updated_at: now
        });

        const tag1 = await tagRepo.create({
            name: 'Tag Test 1',
            color: '#FF0000'
        });

        const tag2 = await tagRepo.create({
            name: 'Tag Test 2',
            color: '#00FF00'
        });

        const sql = `INSERT INTO requests_tags (request_id, tag_id) VALUES (?, ?)`;
        db.prepare(sql).run(request1.id, tag1.id);
        db.prepare(sql).run(request2.id, tag2.id);

        return {
            workspace,
            collection,
            folders: [folder1, folder2],
            requests: [request1, request2],
            tags: [tag1, tag2]
        };
    }

    test('searches by exact term', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Test');

        // verify all types are present
        const types = results.map(r => r.type);
        assert.ok(types.includes('workspace'));
        assert.ok(types.includes('collection'));
        assert.ok(types.includes('folder'));
        assert.ok(types.includes('request'));
        assert.ok(types.includes('tag'));

        // check min quantity of results
        assert.ok(results.length >= 7);
    });

    test('searches only by workspaces', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Workspace');

        const workspaces = results.filter(r => r.type === 'workspace');
        assert.equal(workspaces.length, 1);
        assert.equal(workspaces[0].name, 'Workspace Test');
        assert.equal(workspaces[0].path, 'Workspace Test');
    });

    test('searches only by collections', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Collection');

        const collections = results.filter(r => r.type === 'collection');
        assert.equal(collections.length, 1);
        assert.equal(collections[0].name, 'Collection Test');
        assert.ok(collections[0].path.includes('Workspace Test'));
    });

    test('searches only by folders', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Folder');

        const folders = results.filter(r => r.type === 'folder');
        assert.equal(folders.length, 2);

        const folder1 = folders.find(f => f.name === 'Folder Test 1');
        const folder2 = folders.find(f => f.name === 'Folder Test 2');

        assert.ok(folder1 !== undefined);
        assert.ok(folder2 !== undefined);

        assert.ok(folder1.path.includes('Workspace Test'));
        assert.ok(folder1.path.includes('Collection Test'));
        assert.ok(folder1.path.includes('Folder Test 1'));

        assert.ok(folder2.path.includes('Workspace Test'));
        assert.ok(folder2.path.includes('Collection Test'));
        assert.ok(folder2.path.includes('Folder Test 1'));
        assert.ok(folder2.path.includes('Folder Test 2'));
    });

    test('searches only by requests', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Request');

        const requests = results.filter(r => r.type === 'request');
        assert.equal(requests.length, 2);

        const request1 = requests.find(r => r.name === 'Request Test 1');
        const request2 = requests.find(r => r.name === 'Request Test 2');

        assert.ok(request1 !== undefined);
        assert.ok(request2 !== undefined);

        assert.equal(request1.method, 'GET');
        assert.equal(request1.url, 'https://api.test.com/v1/users');
        assert.equal(request2.method, 'POST');
        assert.equal(request2.url, 'https://api.test.com/v1/users/create');

        // Verificar paths completos - usando includes parcial
        assert.ok(request1.path.includes('Workspace Test'));
        assert.ok(request1.path.includes('Collection Test'));
        assert.ok(request1.path.includes('Folder Test 1'));
        assert.ok(request1.path.includes('Request Test 1'));

        assert.ok(request2.path.includes('Workspace Test'));
        assert.ok(request2.path.includes('Collection Test'));
        assert.ok(request2.path.includes('Folder Test 1'));
        assert.ok(request2.path.includes('Folder Test 2'));
        assert.ok(request2.path.includes('Request Test 2'));
    });

    test('searches only by tags', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Tag');

        const tags = results.filter(r => r.type === 'tag');
        assert.equal(tags.length, 2);

        const tag1 = tags.find(t => t.name === 'Tag Test 1');
        const tag2 = tags.find(t => t.name === 'Tag Test 2');

        assert.ok(tag1 !== undefined);
        assert.ok(tag2 !== undefined);

        assert.equal(tag1.color, '#FF0000');
        assert.equal(tag2.color, '#00FF00');
        assert.equal(tag1.path, 'Tag Test 1');
        assert.equal(tag2.path, 'Tag Test 2');
    });

    test('searches with partial coincidence', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Test 1');

        // finds element that contain "Test 1"
        const names = results.map(r => r.name);

        assert.ok(names.some(name => name === 'Folder Test 1'));
        assert.ok(names.some(name => name === 'Request Test 1'));
        assert.ok(names.some(name => name === 'Tag Test 1'));

    });

    test('searches without results', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('xyz123');

        assert.equal(results.length, 0);
    });

    test('searches in  case insensitive', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const resultsLower = workspaceRepo.globalSearch('test');
        const resultsUpper = workspaceRepo.globalSearch('TEST');
        const resultsCapitalized = workspaceRepo.globalSearch('Test');

        // every record should return the same quantity of result
        assert.equal(resultsLower.length, resultsUpper.length);
        assert.equal(resultsLower.length, resultsCapitalized.length);
        assert.ok(resultsLower.length > 0);
    });

    test('check structure of results', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Test');

        // every result should have waited propierties
        for (const result of results) {
            assert.ok(result.id !== undefined);
            assert.ok(result.name !== undefined);
            assert.ok(result.type !== undefined);
            assert.ok(result.path !== undefined);

            // check valid types
            assert.ok(['workspace', 'collection', 'folder', 'request', 'tag'].includes(result.type));

            // request and tag have additional propierties
            if (result.type === 'request') {
                assert.ok(result.method !== undefined);
                assert.ok(result.url !== undefined);
            }

            if (result.type === 'tag') {
                assert.ok(result.color !== undefined);
            }
        }
    });

    test('checks path includes complete hierarchy', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Folder Test 2');

        const folder = results.find(r => r.type === 'folder' && r.name === 'Folder Test 2');
        assert.ok(folder !== undefined);
        assert.ok(folder.path.includes('Workspace Test'));
        assert.ok(folder.path.includes('Collection Test'));
        assert.ok(folder.path.includes('Folder Test 1'));
        assert.ok(folder.path.includes('Folder Test 2'));
    });

    test('checks path of request includes complete hierarchy', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const results = workspaceRepo.globalSearch('Request Test 2');

        const request = results.find(r => r.type === 'request' && r.name === 'Request Test 2');
        assert.ok(request !== undefined);
        assert.ok(request.path.includes('Workspace Test'));
        assert.ok(request.path.includes('Collection Test'));
        assert.ok(request.path.includes('Folder Test 1'));
        assert.ok(request.path.includes('Folder Test 2'));
        assert.ok(request.path.includes('Request Test 2'));
    });
});