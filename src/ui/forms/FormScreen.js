/**
 * Initializes and returns the state object for a form screen on a Blessed terminal UI.
 *
 * The state includes:
 * - A `focus` property set to `0` (first field focused).
 * - A `cursor` object to track the cursor position for each editable field, initially set to the length of the value.
 *
 * For each field, the initial value is resolved using `initialValues[field.name]`, falling back to `field.value`,
 * and finally to an empty string (`''`) if neither is provided.
 *
 * - For fields of type `'select'`:
 *   The resolved initial value is matched against the `value` property of the `field.options` array.
 *   If a match is found, the state stores the index of that option; otherwise, it defaults to `0` (first option).
 * - For all other field types:
 *   The resolved value is coerced to a string and stored in the state.
 *   The cursor position for that field is set to the length of the string.
 *
 * @param {Object} screen - The Blessed screen instance (from `blessed.screen()`).
 * @param {Object} options - The configuration object for the form.
 * @param {string} options.title - The title of the form (used later by the renderer).
 * @param {Array<Object>} options.fields - An array of field definitions. Each field must have:
 *   - `name` {string}: The key used to access the value in the state.
 *   - `type` {string}: The field type (e.g., `'text'`, `'select'`, `'modal'`).
 *   - `value` {any} (optional): The default value if not provided in `initialValues`.
 *   - `options` {Array<{value: any, label: string}>} (required for `type: 'select'`):
 *     An array of options where `value` is used for matching the initial state.
 * @param {Object} [options.initialValues] - Optional initial values keyed by field name.
 *   For `select` fields, the value should match the `value` property of an option.
 *
 * @returns {Object} The form state object containing:
 *   - `screen` {Object}: The provided screen instance.
 *   - `fields` {Array<Object>}: The provided fields definition.
 *   - `state` {Object}: The initialized state with properties:
 *     - `focus` {number}: Always `0`.
 *     - `cursor` {Object<string, number>}: Cursor positions for editable fields.
 *     - `[field.name]` {string|number}: The resolved value for each field
 *       (string for regular fields, number index for select fields).
 */

export default function FormScreen(screen, {
    title,
    fields,
    initialValues = {}
}) {


    const state = {
        focus: 0,
        cursor: {}
    };

    for (const field of fields) {
        const value = initialValues?.[field.name] ?? field.value ?? '';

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