import blessed from 'blessed';

export default function renderList(
    parent,
    records,
    state,
    title,
    columns
) {
    if (!parent) {
        throw new Error('renderList: parent is undefined');
    }
    const rows = [
        columns,
        ...records.map(record =>
            columns.map(column =>
                String(record[column] ?? '')
            )
        )
    ];


    const box = blessed.box({
        parent,
        top: 0,
        left: 0,

        width: '100%',
        height: '100%',
        border: 'line',
        scrollable: true,
        label: `${title} ${records.length}`
    });
    const table = blessed.listtable({
        parent: box,
        keys: true,
        vi: false,
        interactive: true,
        height: '100%-3',
        rows,
        border: { type: 'line' },
        style: {
            header: { fg: 'blue', bold: true },
            cell: { fg: 'white', selected: { bg: 'blue' } }
        },
        scrollable: true,
    });

    table.focus();
    table.select(state.focus + 1);
    table.scrollTo(state.focus + 1);

    table.on('select', (el, selectedIndex) => {
        const recordIndex = selectedIndex - 1;
        if (recordIndex >= 0 && recordIndex < records.length) {
            state.focus = recordIndex;
        }
    });
    return table;
}