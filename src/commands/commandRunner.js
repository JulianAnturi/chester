import { commands } from "./registry.js";

export default async function runCommand(commandName, args, app) {
    const commandLoader = commands[commandName];

    if (!commandLoader) {
        throw new Error(`Unknown command: ${commandName}`);
    }
    const commandModule = await commandLoader();

    return commandModule.default(args, app);
}

