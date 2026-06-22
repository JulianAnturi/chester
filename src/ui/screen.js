import blessed from 'blessed';

export function createScreen() {
    return blessed.screen({
        smartCSR: true,
        title: 'ChesterPost CLI',
        fullUnicode: true
    });
}