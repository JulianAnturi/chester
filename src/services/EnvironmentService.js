import  EnvironmentRepository  from "../repositories/EnvironmentRepository.js";

export default class EnvironmentService {
    resolveVariables(db, text) {

        if (!/\{\{.*?}\}/.test(text))
            return text;

        const envRepo = new EnvironmentRepository(db);
        const activeEnviroment = envRepo.getActiveEnvironment();
        if (!activeEnviroment || !activeEnviroment.id)
            throw new Error('There is not an active environment');

        const variables = envRepo.findVariables(activeEnviroment.id);
        return text.replace(/\{\{(.*?)\}\}/g,
            (_, variableName) => {
                const variable = variables.find(
                    v => v.key === variableName
                );
                return variable ? variable.value : `{{${variableName}}}`;
            }
        );
    }
}