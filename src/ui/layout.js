import blessed from 'blessed'

export function createLayout(screen) {
    const layout = blessed.box(
        {
            parent: screen,
            width: '100%',
            height: '100%',
            border: { type: 'line' },
            label: '{bold}CHESTER CLI V1.0.5{/bold}',
            tags: true
        })
    const urlBox = blessed.box({
        parent: layout,
        top: 1,
        left: 2,
        width: '96%',
        height: 3,
        label: ' URL ',
        border: { type: 'line' },
        tags: true,

    })

    const methodBox = blessed.box({
        parent: layout,
        top: 4,
        left: 2,
        width: '96%',
        height: 3,
        label: ' Method ',
        border: { type: 'line' },
        tags: true,

    })

    const headerBox = blessed.box({
        parent: layout,
        top: 7,
        left: 2,
        width: '96%',
        height: 3,
        label: ' Headers (JSON) ',
        border: { type: 'line' },
        tags: true,

    })

    const bodyBox = blessed.box({
        parent: layout,
        top: 10,
        left: 2,
        width: '96%',
        height: 3,
        label: ' Body (JSON) ',
        border: { type: 'line' },
        tags: true,

    })

    const output = blessed.box({
        parent: layout,
        top: 18,
        left: 2,
        width: '96%',
        botom: 1,
        label: ' Response ',
        border: { type: 'line' },
        scrollable: true,
        alwaysScroll: true,
        mouse: true,
        keys: true,
        scrollbar: {
            ch: ' ',
            track: { bg: 'gray' },
            style: { inverse: true }
        },
        tags: true,
        content: 'Press {bold} ENTER {/bold} to Send |   {bold}TAB {/bold} to Switch Focus'
    });
    return {
        layout,
        urlBox,
        methodBox,
        headerBox,
        bodyBox,
        output, 
    }
}