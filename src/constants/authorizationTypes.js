const authorizationTypes = [
    {
        value: null,
        label: 'Inherit'
    },
    {
        value: 'none',
        label: 'No Auth'
    },
    {
        value: 'basic',
        label: 'Basic Auth'
    },
    {
        value: 'bearer',
        label: 'Bearer Token'
    },
    {
        value: 'jwt_bearer',
        label: 'JWT Bearer'
    },
    {
        value: 'api_key',
        label: 'API Key'
    }
];

export default authorizationTypes;