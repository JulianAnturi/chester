import { defaultKeypress } from "./keymaps/shortcuts/defaultKeypress.js"

export function registerKeypresHandler(screen, elements, state) {
    screen.on('keypress', async (ch, key) => {
        defaultKeypress(ch, key, state, screen, elements);
    })
}