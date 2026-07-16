import FormScreen from './FormScreen.js';
import renderForm from './renderForm.js';
import editField from '../../handlers/editField.js';

export default function runForm(config) {
    return new Promise((resolve, reject) => {
        const form = FormScreen(config);

        renderForm(
            form.screen,
            form.fields,
            form.state,
            config.title
        );

        form.screen.key(
            ['escape'],
            () => {
                form.screen.destroy();
                reject(new Error('Form cancelled'));
            }
        );

        form.screen.on('keypress', (ch, key) => {
            if (key.shift && key.name === 'tab') {
                form.state.focus = [(form.state.focus) - 1 % form.fields.length];
                state.focus = order[(order.indexOf(state.focus) - 1) % order.length]
            } else if (key.name === 'tab') {
                form.state.focus = (form.state.focus + 1) % form.fields.length;
            } else {
                const currentField = form.fields[form.state.focus];
                editField(form.state, currentField, ch, key);
            }

            if (key.name === 'enter') {
                form.screen.destroy();
                resolve(
                    buildResult(
                        form.fields,
                        form.state
                    )
                );
            }

            renderForm(
                form.screen,
                form.fields,
                form.state,
                config.title
            );
        });
    });
}

function buildResult(fields, state) {
    const result = {};
    for (const field of fields) {
        if (field.type === 'select') {
            result[field.name] = field.options[state[field.name]].value;
        } else {
            result[field.name] = state[field.name]
        }
    }
    return result;
}