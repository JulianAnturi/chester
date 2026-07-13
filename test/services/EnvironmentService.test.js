import { test, describe } from "node:test";
import assert from "node:assert";
import migrate from "../../src/database/sqlite/migrate.js";
import EnvironmentRepository from "../../src/repositories/EnvironmentRepository.js";
import VariableRepository from "../../src/repositories/VariableRepository.js";
import EnvironmentService from "../../src/services/EnvironmentService.js";
import createTestDatabase from "../helpers/createTestDatabase.js";

describe('EnvironmentService', () => {
    async function createTestData(db, { active = 1 } = {}) {
        const envRepo = new EnvironmentRepository(db);
        const varRepo = new VariableRepository(db);
        const now = new Date().toISOString();

        const environment = await envRepo.create({
            name: 'production',
            description: 'Test environtment',
            active,
            created_at: now,
            updated_at: now
        });

        const variable1 = await varRepo.create({
            key: 'URL',
            value: 'https://www.google.com',
            enabled: 1,
            environment_id: environment.id,
            created_at: now,
            updated_at: now
        });
        const variable2 = await varRepo.create({
            key: 'TOKEN',
            value: 'bearer 123',
            enabled: 1,
            environment_id: environment.id,
            created_at: now,
            updated_at: now
        });

        return { environment, variables: [variable1, variable2] };
    }

    test('resolves variables using the active environment', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });
        await createTestData(db, { active: 1 });

        const service = new EnvironmentService();
        const result = service.resolveVariables(db, '{{URL}}?token={{TOKEN}}');

        assert.equal(result, 'https://www.google.com?token=bearer 123');
    });

    test('leaves unknown placeholders untouched', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });
        await createTestData(db, { active: 1 });

        const service = new EnvironmentService();
        const result = service.resolveVariables(db, '{{URL}}/{{NOT_DEFINED}}');

        assert.equal(result, 'https://www.google.com/{{NOT_DEFINED}}');
    });

    test('throws when there is no active environment', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });
        await createTestData(db, { active: 0 });

        const service = new EnvironmentService();

        assert.throws(
            () => service.resolveVariables(db, '{{URL}}'),
            /There is not an active environment/
        );
    });

    test('throws when there are no environments at all', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const service = new EnvironmentService();

        assert.throws(
            () => service.resolveVariables(db, '{{URL}}'),
            /There is not an active environment/
        );
    });

    test('returns text unchanged when it has no placeholders', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });
        await createTestData(db, { active: 1 });

        const service = new EnvironmentService();
        const result = service.resolveVariables(db, 'no placeholders here');

        assert.equal(result, 'no placeholders here');
    });
});