import { test, describe } from 'node:test';
import assert from 'node:assert';
import { migrate } from '../../src/database/sqlite/migrate.js';
import { createTestDatabase } from '../helpers/createTestDatabase.js';
import { TagRepository } from '../../src/repositories/TagRepository.js';
import { RequestTagRepository } from '../../src/repositories/RequestTagRepository.js';
import { RequestRepository } from '../../src/repositories/RequestRepository.js';

describe('TagRepository', () => {

    // Helper to create test data: a request and some tags
    async function createTestData(db) {
        const requestRepo = new RequestRepository(db);
        const tagRepo = new TagRepository(db);
        const requestTagRepo = new RequestTagRepository(db);

        const now = new Date().toISOString();

        // Create a request
        const request = await requestRepo.create({
            name: 'Test Request for Tags',
            description: 'Request used in tag tests',
            method: 'GET',
            url: 'https://example.com',
            folder_id: null, // or a valid folder id if needed
            created_at: now,
            updated_at: now
        });

        // Create tags
        const tag1 = await tagRepo.create({ name: 'bug', color: '#FF0000' });
        const tag2 = await tagRepo.create({ name: 'feature', color: '#00FF00' });
        const tag3 = await tagRepo.create({ name: 'urgent', color: '#0000FF' });

        return { request, tags: [tag1, tag2, tag3], requestTagRepo };
    }

    test('TagRepository - attach and detach tags', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const { request, tags, requestTagRepo } = await createTestData(db);
        const tagRepo = new TagRepository(db);

        // Initially, request should have no tags
        const initialTags = tagRepo.findByRequestId(request.id);
        assert.equal(initialTags.length, 0);

        // Attach tag1 and tag2
        tagRepo.attach(tags[0].id, request.id);
        tagRepo.attach(tags[1].id, request.id);

        // Verify they are attached
        const attached = tagRepo.findByRequestId(request.id);
        assert.equal(attached.length, 2);
        const tagNames = attached.map(t => t.name);
        assert.ok(tagNames.includes('bug'));
        assert.ok(tagNames.includes('feature'));

        // Detach tag1
        const result = tagRepo.detach(tags[0].id, request.id);
        assert.ok(result.changes > 0); // should delete one row

        // Verify only tag2 remains
        const remaining = tagRepo.findByRequestId(request.id);
        assert.equal(remaining.length, 1);
        assert.equal(remaining[0].name, 'feature');

        // Detach tag2
        tagRepo.detach(tags[1].id, request.id);
        const finalTags = tagRepo.findByRequestId(request.id);
        assert.equal(finalTags.length, 0);
    });

    test('TagRepository - findByRequestId returns empty array for non-existent request', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });
        const tagRepo = new TagRepository(db);

        const tags = tagRepo.findByRequestId(999);
        assert.ok(Array.isArray(tags));
        assert.equal(tags.length, 0);
    });

    test('RequestTagRepository - create and findByRequestAndTag', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const { request, tags, requestTagRepo } = await createTestData(db);

        // Create association using RequestTagRepository
        const created = requestTagRepo.create({
            request_id: request.id,
            tag_id: tags[0].id
        });

        assert.equal(created.request_id, request.id);
        assert.equal(created.tag_id, tags[0].id);

        // Find by request and tag
        const found = requestTagRepo.findByRequestAndTag(request.id, tags[0].id);
        assert.ok(found !== undefined);
        assert.equal(found.request_id, request.id);
        assert.equal(found.tag_id, tags[0].id);

        // Try to find non-existent association
        const notFound = requestTagRepo.findByRequestAndTag(999, 999);
        assert.equal(notFound, undefined);
    });

    test('TagRepository - attach should not allow duplicate associations (UNIQUE constraint)', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const { request, tags } = await createTestData(db);
        const tagRepo = new TagRepository(db);

        // First attach works
        tagRepo.attach(tags[0].id, request.id);

        // Second attach of same pair should throw a constraint error
        assert.throws(() => {
            tagRepo.attach(tags[0].id, request.id);
        }, (err) => {
            // Validate by error code or message
            return err.code === 'SQLITE_CONSTRAINT_PRIMARYKEY' ||
                err.message.includes('UNIQUE constraint failed');
        });
    });

    test('RequestTagRepository - create returns correct structure', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const { request, tags, requestTagRepo } = await createTestData(db);

        const result = requestTagRepo.create({
            request_id: request.id,
            tag_id: tags[0].id
        });

        // The overridden create returns { request_id, tag_id }
        assert.deepEqual(result, { request_id: request.id, tag_id: tags[0].id });
    });

    test('TagRepository - detach returns changes count', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const { request, tags, requestTagRepo } = await createTestData(db);
        const tagRepo = new TagRepository(db);

        tagRepo.attach(tags[0].id, request.id);

        // Detach should return an object with 'changes' property
        const result = tagRepo.detach(tags[0].id, request.id);
        assert.ok(result.changes === 1); 

        // Detach again should return changes = 0
        const resultAgain = tagRepo.detach(tags[0].id, request.id);
        assert.ok(resultAgain.changes === 0);
    });
});