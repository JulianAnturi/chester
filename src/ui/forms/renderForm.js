import blessed from 'blessed';
export default function renderForm(
    screen,
    fields,
    state,
    title
) {


    blessed.box({
        parent: screen,
        top: 0,
        left: 0,

        width: '100%',
        height: '100%',
        border: 'line',
        label: `${title}`
    });

    fields.forEach((field, index) => {
        const focused = state.focus === index;
        let value = state[field.name];
        if (field.type === 'select') {
            value = field.options[value]?.label ?? '';
        }
        if (focused && field.type !== 'select') {
            let cur = state.cursor[field.name] ?? value.length;

            value =
                value.slice(0, cur) +
                '|' +
                value.slice(cur);
        }

        blessed.box({
            parent: screen,

            top: 2 + index * 2,
            left: 2,
            content: `${focused ? '>' : ' '} ${field.label}: ${value}`
        });
    });
    screen.render();
    screen.program.write('\x1B[?25l');
}