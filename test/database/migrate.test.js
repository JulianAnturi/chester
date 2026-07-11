import { test, describe } from 'node:test';
import assert from 'node:assert';
import { createTestDatabase } from '../helpers/createTestDatabase.js'
import { migrate } from '../../src/database/sqlite/migrate.js';

describe('migrate - migrations', () => {

    test('runs all migrations sucessfully', async () => {
        const db = createTestDatabase();
        await migrate(db, { silent: true });

        const tables = db.prepare(`
        SELECT name 
        FROM sqlite_master
        WHERE type='table'
    `).all();

        const tableNames = tables.map(table => table.name);

        assert.ok(tableNames.includes('workspaces'));
        assert.ok(tableNames.includes('migrations'));
    })
});