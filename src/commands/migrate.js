import { migrate } from '../database/sqlite/migrate.js'

await migrate();

console.log("Migrations completed");