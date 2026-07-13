import { test, describe } from "node:test";
import assert from "node:assert";
import migrate from "../../src/database/sqlite/migrate.js";
import EnvironmentRepository from "../../src/repositories/EnvironmentRepository.js";
import createTestDatabase from "../helpers/createTestDatabase.js";
import VariableRepository from "../../src/repositories/VariableRepository.js";

describe('EnvironmentRepository', () => {
    async function createTestData(db) {
        const envRepo = new EnvironmentRepository(db);
        const varRepo = new VariableRepository(db);
        const now = new Date().toISOString();
        // Create environment
        const environment = await envRepo.create({
            name: 'production',
            description: 'Test environtment',
            active: 1,
            created_at: now,
            updated_at: now
        });
        const envi2 = await envRepo.create({
            name: 'staging',
            description: 'Test environtment',
            active: 0,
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


    test('getActiveEnvironment returns the environment marked as active', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });
        const data = await createTestData(db);
        const envRepo = new EnvironmentRepository(db);

        const active = envRepo.getActiveEnvironment();

        assert.ok(active);
        assert.equal(active.id, data.environment.id);
        assert.equal(active.active, 1);
    });

    test('getActiveEnvironment returns undefined when there is no active environment', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });
        const envRepo = new EnvironmentRepository(db);
        // no se crea ningún environment, o se crean todos con active: 0

        const active = envRepo.getActiveEnvironment();

        assert.equal(active, undefined);
    });

    test('activeEnvironment activates the given environment and deactivates the rest', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });
        const data = await createTestData(db);
        const envRepo = new EnvironmentRepository(db);

        // data.environment (id 1) empieza activo, data.envi2 (id 2) empieza inactivo
        const result = envRepo.activeEnvironment(data.envi2.id);

        assert.deepEqual(result, { success: true });

        const active = envRepo.getActiveEnvironment();
        assert.equal(active.id, data.envi2.id);

        const previous = db.prepare('SELECT * FROM environments WHERE id = ?').get(data.environment.id);
        assert.equal(previous.active, 0);
    });

    test('activeEnvironment ensures only one environment is active at a time', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });
        const data = await createTestData(db);
        const envRepo = new EnvironmentRepository(db);

        envRepo.activeEnvironment(data.environment.id);
        envRepo.activeEnvironment(data.envi2.id);

        const allActive = db.prepare('SELECT * FROM environments WHERE active = 1').all();
        assert.equal(allActive.length, 1);
        assert.equal(allActive[0].id, data.envi2.id);
    });
});