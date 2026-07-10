export function resolveVariables(text, variables) {
    return text.replace(/\{\{(.*?)\}\}/g,
        (_, variableName) => {
            const variable = variables.find(
                v => v.key === variableName
            );

            return variable ? variable.value : `{{${variableName}}}`;
        }
    );
}