import blessed from 'blessed';

/**
 * The form is enclosed in a box with a border and the given title.
 * Existing screen children are destroyed before rendering.
 *
 * For the focused field (determined by `state.focus`), a visual indicator (`>`) is shown.
 * - For `select` fields, the displayed value is taken from `field.options[state[field.name]]?.label`.
 * - For `modal` fields, the value is shown as a count of items: `${state[field.name].length} items`.
 * - For other editable fields, if focused, a cursor position is inserted as `|` based on `state.cursor[field.name]`.
 *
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
    parent,
    fields,
    state,
    title
) {

    const visibleFields = fields.filter(field => {
        if (typeof field.visibleWhen !== 'function')
            return true;

        return field.visibleWhen(state);
    });


    const form = blessed.box({
        parent,
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        border: 'line',
        label: ` ${title} `
    });

    visibleFields.forEach((field, index) => {

        const fieldIndex = fields.indexOf(field);
        const focused = state.focus === fieldIndex;
        let displayValue = state[field.name] ?? '';
        blessed.box({
            parent: form,
            top: 2 + index * 3,
            left: 2,
            width: '90%',
            height: 1,
            content: `${focused ? '>' : ' '}` + `${field.label}: ${displayValue}`
        });


        //SELECT FIELD

        if (field.type === 'select') {

            const option = field.options.find(
                option => option.value === displayValue
            );

            displayValue =
                option?.label ??
                'Select an option';
        }

        //MODAL FIELD

        else if (field.type === 'modal') {

            if (Array.isArray(displayValue)) {
                displayValue =
                    `${displayValue.length} items`;
            } else if (
                displayValue !== null &&
                typeof displayValue === 'object'
            ) {
                displayValue = 'Configured';
            } else {
                displayValue =
                    displayValue ?? '';
            }
        }

        // INPUT FIELDS

        else {
            displayValue = String(displayValue);

            if (focused) {

                const cur =
                    state.cursor[field.name] ??
                    displayValue.length;

                displayValue =
                    displayValue.slice(0, cur) +
                    '|' +
                    displayValue.slice(cur);
            }
        }

        const fieldBox = blessed.box({
            parent: form,
            top: 2 + index * 3,
            left: 2,
            width: '90%',
            height: 3,
            border: {
                type: 'line'
            },
            label: `${field.label}`,
            content: focused ? `> ${displayValue}` : ` ${displayValue}`
        });

        if (focused) {
            field.style = {
                border: {
                    fg: 'green'
                }
            }
        }

        });
    }