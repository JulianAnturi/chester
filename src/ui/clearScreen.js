export default function clearScreen(screen) {
    while (screen.children.length) {
        screen.children[0].destroy();
    }
}