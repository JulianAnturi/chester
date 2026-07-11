import { test, describe } from "node:test";
import assert from "node:assert";
import { migrate } from "../../src/database/sqlite/migrate.js";
import { EnvironmentRepository } from "../../src/repositories/EnvironmentRepository.js";
import { createTestDatabase } from "../helpers/createTestDatabase.js";
import { VariableRepository } from "../../src/repositories/VariableRepository.js";
import { resolveVariables } from "../../src/utils/resolveVariables.js";

describe('EnvironmentRepository', () => {

    async function createTestData(db) {
        const envRepo = new EnvironmentRepository(db);
        const varRepo = new VariableRepository(db);
        const now = new Date().toISOString();

        // Create environment
        const environment = await envRepo.create({
            name: 'production',
            description: 'Test environtment',
            created_at: now,
            updated_at: now
        });

        const envi2 = await envRepo.create({
            name: 'production',
            description: 'Test environtment',
            created_at: now,
            updated_at: now
        });
        // Create variables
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

        return {
            environment,
            envi2,
            variables: [variable1, variable2],

        };

    }

    test('finds variables by environment', async () => {

        const db = createTestDatabase();
        await migrate(db, { silent: true });
        const data = await createTestData(db);
        const envRepo = new EnvironmentRepository(db);
        const env = envRepo.findVariables(data.environment.id);
        const envi = envRepo.findVariables(data.envi2.id);

        assert.equal(env.length, 2)
        assert.equal(envi.length, 0)
        assert.equal(env[0].environment_id, 1)
        assert.equal(env[1].environment_id, 1)
    });

    test('resolves variables', async () => {

        const db = createTestDatabase();
        await migrate(db, { silent: true });
        const data = await createTestData(db);
        const result = resolveVariables('{{URL}}', data.variables);

        assert.equal(result, 'https://www.google.com');
    });

})