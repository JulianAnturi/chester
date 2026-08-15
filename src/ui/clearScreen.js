export default function clearScreen(container) {
    if (!container)
        throw new Error('clearScreen: container is undefined');

    while (container.children.length) {
        container.children[0].destroy();
    }
}