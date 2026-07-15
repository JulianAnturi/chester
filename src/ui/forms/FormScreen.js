import blessed from 'blessed';

export default function FormScreen({
    title,
    fields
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
        if (field.type === 'select') {
            state[field.name] = 0;
        } else {
            state[field.name] = '';
            state.cursor[field.name] = 0;
        }
    }

    return {
        screen,
        fields,
        state
    };
}