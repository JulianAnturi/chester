import createApp from './app.js';
import showHelp from './commands/help.js'
import { commands } from "./commands/registry.js";
import runCommand from './commands/commandRunner.js';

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

const app = createApp();
await runCommand(commandName, args, app);