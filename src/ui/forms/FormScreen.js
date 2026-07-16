import blessed from 'blessed';

export default function FormScreen({
    title,
    fields,
    initialValues = {}
}) {

    const screen = blessed.screen({
        smartCSR: true,
        title
    });

    const state = {
        focus: 0,
        cursor: {}
    };

    for (const field of fields) {
        const value = initialValues?.[field.name] ?? '';

        if (field.type === 'select') {
            const selectedIndex = field.options.findIndex(option => option.value === value);
            state[field.name] = selectedIndex >= 0 ? selectedIndex : 0;
        } else {
            state[field.name] = String(value);
            state.cursor[field.name] = String(value).length;
        }
    }

    return {
        screen,
        fields,
        state,
    };
}