import blessed from 'blessed';
import clearScreen from '../clearScreen.js';

export default function renderList(
    screen,
    records,
    state,
    title,
    columns
) {
    // throw new Error(JSON.stringify(
    //     // { 'records': records, 'repo': repo }
    //     {
    //         'repo': repo
    //     }
    // ));
    const rows = [
        columns,
        ...records.map(record =>
            columns.map(column =>
                String(record[column] ?? '')
            )
        )
    ];

    clearScreen(screen);
    const box = blessed.box({
        parent: screen,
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
        vi: true,
        interactive: true,
        // top: 1,
        // left: 1,
        // width: '100%-3',
        height: '100%-3',
        rows: rows,
        border: { type: 'line' },
        style: {
            header: { fg: 'blue', bold: true },
            cell: { fg: 'white', selected: { bg: 'blue' } }
        },
        interactive: true,
        keys: true,
        vi: true,
        // selected: state.focus !== undefined ? state.focus + 1 : 1,
        scrollable: true,
    });
    table.focus();
    table.select(state.focus + 1);
    table.scrollTo(state.focus + 1);

    table.on('select', (el, selectedIndex) => {
        const recordIndex = selectedIndex - 1;
        if (recordIndex >= 0 && recordIndex < records.length) {
            state.focus = recordIndex;
            screen.render();
        }
    });
    screen.render();
    screen.program.write('\x1B[?25l');
}