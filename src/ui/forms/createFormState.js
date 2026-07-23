export default function createFormState(
    fields,
    initialValues = {}
) {

    const state = {
        focus: 0,
        cursor: {}
    };

    for (const field of fields) {

        const value =
            initialValues?.[field.name]
            ?? field.value
            ?? '';

        if (field.type === 'select') {

            const selectedIndex =
                field.options.findIndex(
                    option => option.value === value
                );

            state[field.name] =
                selectedIndex >= 0
                    ? selectedIndex 
                    : 0;

        } else {

            state[field.name] = value;

            if (
                typeof value === 'string' ||
                typeof value === 'number'
            ) {
                state.cursor[field.name] =
                    String(value).length;
            }
        }
    }

    return state;
}