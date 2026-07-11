import { test, describe } from 'node:test';
import assert from 'node:assert';
import { migrate } from '../../src/database/sqlite/migrate.js';
import { TagRepository } from '../../src/repositories/TagRepository.js';
import { createTestDatabase } from '../helpers/createTestDatabase.js';
import { RequestRepository } from '../../src/repositories/RequestRepository.js';
import { FolderRepository } from '../../src/repositories/FolderRespository.js';
import { RequestTagRepository } from '../../src/repositories/RequestTagRepository.js';

describe('RequestRepository', () => {

    const createRequests = async (intRequest = 1) => {

        const db = await createFolder();
        const repository = new RequestRepository(db);

        if (typeof intRequest !== 'number' || intRequest <= 0)
            throw new Error('intRequests must be a number greater than 0');

        const now = new Date().toISOString();
        const requests = [];
        for (let i = 0; i < intRequest; i++) {

            const now = new Date().toISOString();
            const Request = await repository.create({
                name: 'Test Request ' + (i + 1),
                description: 'This is the ' + (i + 1) + ' test Request',
                method: "POST",
                url: "https://www.google.com",
                folder_id: 1,
                created_at: now,
                updated_at: now
            });
            requests.push(Request);

        }

        createTag(db);

        return { db, repository, requests, now };
    }

    const createFolder = async (intRequest = 1) => {

        const db = createTestDatabase();
        const migration = await migrate(db, { silent: true });

        const folder = new FolderRepository(db);

        const now = new Date().toISOString();
        await folder.create({
            name: 'Test Folder ' + 1,
            description: 'This is the ' + 1 + ' test Folder',
            method: "POST",
            url: "https://www.google.com",
            folder_id: 1,
            created_at: now,
            updated_at: now
        });


        return db;
    }

    const createTag = async (db) => {

        const tag = new TagRepository(db);
        const now = new Date().toISOString();
        const tagCreated = await tag.create({
            name: 'Error',
            color: 'red',
        });

        const requestRepo = new RequestRepository(db);
        const request = requestRepo.findById(1);
        if (!request) {
            return;
        }
        const reqtag = new RequestTagRepository(db)
        const requestTagCreated = await reqtag.create({
            request_id: 1,
            tag_id: 1
        })


    }
    test('creates a request', async () => {

        const { db, repository, requests, now } = await createRequests(1);

        assert.equal(requests[0].id, 1);
        assert.equal(requests[0].name, 'Test Request 1');
        assert.equal(requests[0].description, 'This is the 1 test Request');
        assert.equal(requests[0].created_at, now);
        assert.equal(requests[0].updated_at, now);
    });

    test('finds all requests', async () => {
        const { db, repository, requests } = await createRequests(4);


        const arrayRequests = repository.findAll();
        assert.equal(arrayRequests.length, 4);
        assert.equal(arrayRequests[0].name, 'Test Request 1');
        assert.equal(arrayRequests[1].name, 'Test Request 2');
        assert.equal(arrayRequests[2].name, 'Test Request 3');
        assert.equal(arrayRequests[3].name, 'Test Request 4');
    });

    test('deletes Request', async () => {
        const { db, repository, requests } = await createRequests();

        const { changes } = repository.delete(1);
        const arrayRequests = repository.findAll();
        assert.equal(arrayRequests.length, 0);
        assert.notEqual(changes, 0);
    });


    test('updates Request', async () => {
        const { db, repository, Request } = await createRequests();

        const updatedRequest = repository.update(1, {
            name: 'Updated Request',
            description: 'This is the updated test Request',
            updated_at: new Date().toISOString()
        });
        assert.equal(updatedRequest.name, 'Updated Request');
        assert.equal(updatedRequest.description, 'This is the updated test Request');
        assert.equal(updatedRequest.updated_at, new Date().toISOString());
    });

    test('finds by folder', async () => {

        const { db, repository, requests, now } = await createRequests(10);
        const requestsByFolder = repository.findByFolderId(1);
        const requestes = repository.findAll();
        assert.equal(requests[0].folder_id, 1);
        assert.equal(requestsByFolder.length, 10);
    });

    test('finds by tags', async () => {

        const { db, repository, requests, now } = await createRequests(10);
        const requestByTag = repository.findByTagId(1);
        assert.equal(requestByTag[0].name, 'Test Request 1');
        assert.equal(requestByTag[0].id, 1);
    });
});