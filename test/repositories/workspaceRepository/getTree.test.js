import { test, describe } from 'node:test';
import assert from 'node:assert';
import { migrate } from '../../../src/database/sqlite/migrate.js';
import { createTestDatabase } from '../../helpers/createTestDatabase.js';
import { WorkspaceRepository } from '../../../src/repositories/WorkspaceRepository.js';
import { CollectionRepository } from '../../../src/repositories/CollectionRepository.js';
import { FolderRepository } from '../../../src/repositories/FolderRespository.js';
import { RequestRepository } from '../../../src/repositories/RequestRepository.js';
import { TagRepository } from '../../../src/repositories/TagRepository.js';

describe('Workspace - getTree', () => {

    async function createTestData(db) {
        const workspaceRepo = new WorkspaceRepository(db);
        const collectionRepo = new CollectionRepository(db);
        const folderRepo = new FolderRepository(db);
        const requestRepo = new RequestRepository(db);
        const tagRepo = new TagRepository(db);

        const now = new Date().toISOString();

        // Create Workspace
        const workspace = await workspaceRepo.create({
            name: 'Workspace Test',
            description: 'Test workspace for tree structure',
            created_at: now,
            updated_at: now
        });

        // Create Collections
        const collection1 = await collectionRepo.create({
            name: 'Collection 1',
            description: 'First test collection',
            workspace_id: workspace.id,
            created_at: now,
            updated_at: now
        });

        const collection2 = await collectionRepo.create({
            name: 'Collection 2',
            description: 'Second test collection',
            workspace_id: workspace.id,
            created_at: now,
            updated_at: now
        });

        // Create Folders for Collection 1
        const folder1 = await folderRepo.create({
            name: 'Folder 1',
            description: 'Root folder 1',
            collection_id: collection1.id,
            parent_folder_id: null,
            created_at: now,
            updated_at: now
        });

        const folder2 = await folderRepo.create({
            name: 'Folder 2',
            description: 'Root folder 2',
            collection_id: collection1.id,
            parent_folder_id: null,
            created_at: now,
            updated_at: now
        });

        const folder1_1 = await folderRepo.create({
            name: 'Folder 1.1',
            description: 'Child folder of Folder 1',
            collection_id: collection1.id,
            parent_folder_id: folder1.id,
            created_at: now,
            updated_at: now
        });

        // Create Requests
        await requestRepo.create({
            name: 'Request 1',
            description: 'First request',
            method: 'GET',
            url: 'https://api.test.com/v1/users',
            folder_id: folder1.id,
            created_at: now,
            updated_at: now
        });

        await requestRepo.create({
            name: 'Request 2',
            description: 'Second request',
            method: 'POST',
            url: 'https://api.test.com/v1/users/create',
            folder_id: folder1_1.id,
            created_at: now,
            updated_at: now
        });

        await requestRepo.create({
            name: 'Request 3',
            description: 'Third request',
            method: 'PUT',
            url: 'https://api.test.com/v1/users/update',
            folder_id: folder2.id,
            created_at: now,
            updated_at: now
        });

        // Create Tags
        const tag1 = await tagRepo.create({
            name: 'Tag 1',
            color: '#FF0000'
        });

        const tag2 = await tagRepo.create({
            name: 'Tag 2',
            color: '#00FF00'
        });

        // Associate Tags with Requests
        const sql = `INSERT INTO requests_tags (request_id, tag_id) VALUES (?, ?)`;
        db.prepare(sql).run(1, tag1.id);
        db.prepare(sql).run(2, tag2.id);

        return {
            workspace,
            collections: [collection1, collection2],
            folders: [folder1, folder2, folder1_1],
            tags: [tag1, tag2]
        };
    }

    test('getTree - should return complete tree structure', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const tree = workspaceRepo.getTree();

        // Assertions
        assert.ok(Array.isArray(tree));
        assert.ok(tree.length >= 1);

        const workspace = tree[0];
        assert.ok(workspace.id !== undefined);
        assert.ok(workspace.name === 'Workspace Test');
        assert.ok(workspace.description === 'Test workspace for tree structure');
        assert.ok(Array.isArray(workspace.collections));
        assert.ok(workspace.collections.length >= 2);

        // Check collections
        const collection1 = workspace.collections.find(c => c.name === 'Collection 1');
        assert.ok(collection1 !== undefined);
        assert.ok(Array.isArray(collection1.folders));
        assert.ok(collection1.folders.length >= 2);

        // Check folder structure
        const rootFolder = collection1.folders.find(f => f.name === 'Folder 1' && f.parent_folder_id === null);
        assert.ok(rootFolder !== undefined);
        assert.ok(rootFolder.level === 0);
        assert.ok(Array.isArray(rootFolder.children));
        assert.ok(rootFolder.children.length >= 1);
        assert.ok(Array.isArray(rootFolder.requests));
        assert.ok(rootFolder.requests.length >= 1);

        // Check nested folder
        const childFolder = rootFolder.children.find(f => f.name === 'Folder 1.1');
        assert.ok(childFolder !== undefined);
        assert.ok(childFolder.level === 1);
        assert.ok(Array.isArray(childFolder.requests));
        assert.ok(childFolder.requests.length >= 1);
    });

    test('getWorkspaceTree - should return tree for specific workspace', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const testData = await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const workspaceTree = workspaceRepo.getWorkspaceTree(testData.workspace.id);

        assert.ok(workspaceTree !== null);
        assert.ok(workspaceTree.id === testData.workspace.id);
        assert.ok(workspaceTree.name === 'Workspace Test');
        assert.ok(Array.isArray(workspaceTree.collections));
        assert.ok(workspaceTree.collections.length >= 2);
    });

    test('getWorkspaceTree - should return null for non-existent workspace', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const workspaceRepo = new WorkspaceRepository(db);
        const workspaceTree = workspaceRepo.getWorkspaceTree(999);

        assert.strictEqual(workspaceTree, null);
    });

    test('getFolderPaths - should return flattened folder paths', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const testData = await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const paths = workspaceRepo.getFolderPaths(testData.collections[0].id);

        assert.ok(Array.isArray(paths));
        assert.ok(paths.length >= 3);

        // Check paths
        const folder1Path = paths.find(p => p.name === 'Folder 1');
        assert.ok(folder1Path !== undefined);
        assert.ok(folder1Path.path === 'Folder 1');
        assert.ok(folder1Path.level === 0);

        const folder1_1Path = paths.find(p => p.name === 'Folder 1.1');
        assert.ok(folder1_1Path !== undefined);
        assert.ok(folder1_1Path.path === 'Folder 1 / Folder 1.1');
        assert.ok(folder1_1Path.level === 1);
    });

    test('getWorkspaceStats - should return correct statistics', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const testData = await createTestData(db);
        const workspaceRepo = new WorkspaceRepository(db);

        const stats = workspaceRepo.getWorkspaceStats(testData.workspace.id);

        assert.ok(stats !== undefined);
        assert.ok(stats.total_collections >= 2);
        assert.ok(stats.total_folders >= 3);
        assert.ok(stats.total_requests >= 3);
        assert.ok(stats.total_tags_used >= 2);
    });
});