import blessed from 'blessed';
export default function renderForm(
    screen,
    fields,
    state,
    title
) {

    screen.children.forEach(child => child.destroy());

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

        blessed.box({
            parent: screen,

            top: 2 + index * 2,
            left: 2,
            content: `${focused ? '>' : ' '} ${field.label}: ${value}`
        });
    });
    screen.render();
}