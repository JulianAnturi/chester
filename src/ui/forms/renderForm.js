import blessed from 'blessed';
import clearScreen from '../clearScreen.js';

/**
 * Renders a form on a Blessed screen, displaying each field with its label and current value.
 * The form is enclosed in a box with a border and the given title.
 * Existing screen children are destroyed before rendering.
 *
 * For the focused field (determined by `state.focus`), a visual indicator (`>`) is shown.
 * - For `select` fields, the displayed value is taken from `field.options[state[field.name]]?.label`.
 * - For `modal` fields, the value is shown as a count of items: `${state[field.name].length} items`.
 * - For other editable fields, if focused, a cursor position is inserted as `|` based on `state.cursor[field.name]`.
 *
 * After rendering, the screen is refreshed and the terminal cursor is hidden.
 *
 * @param {Object} screen - The Blessed screen instance (from `blessed.screen()`).
 * @param {Array<Object>} fields - An array of field definitions. Each field must have:
 *   - `name` {string}: The key used to access the value in `state`.
 *   - `type` {string}: The field type (e.g., `'text'`, `'select'`, `'modal'`).
 *   - `label` {string}: The label displayed before the value.
 *   - `options` {Object<string, {label: string}>} (required for `type: 'select'`):
 *      A mapping of option values to objects with a `label` property.
 * @param {Object} state - The current form state. Expected to contain:
 *   - `[field.name]` {any}: The current value for each field (type depends on the field).
 *   - `focus` {number}: The index of the currently focused field in the `fields` array.
 *   - `cursor` {Object<string, number>}: An object mapping field names to the current cursor position
 *      (used for editable fields to display a cursor marker).
 * @param {string} title - The title text to display in the border label of the form box.
 * @returns {void}
 */
export default function renderForm(
    screen,
    fields,
    state,
    title
) {

    clearScreen(screen);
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
            if (value.length > 0) {

                value =
                    value.slice(0, cur) +
                    '|' +
                    value.slice(cur);
            }
        }

        if (field.type === 'modal') {
            value = `${(state[field.name] ?? []).length} items`;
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