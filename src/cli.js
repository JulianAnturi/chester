import createApp from './app.js';
import showHelp from './commands/help.js'
import { commands } from "./commands/registry.js";

const args = process.argv.slice(2);
const commandName = args[0];


if (
    args.length === 0 ||
    args.includes('--help') ||
    args.includes('-h')
) {
    showHelp();
    process.exit(0);
}

if (!commandName) {
    console.log('No command provided');
    process.exit(1);
}

const commandLoader = commands[commandName];

if (!commandLoader) {
    console.log(`Unknown command: ${commandName}`);
    process.exit(1);
}

const app = createApp();
const commandModule = await commandLoader();

await commandModule.default(args.slice(1), app);