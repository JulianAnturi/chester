export default class AuthorizationActions {

    constructor(view) {
        this.view = view;
        this.repository =
            this.view.app.repositories.authorizations;
    }

    selectAuthorizationType(type) {

        switch (type) {

            case 'basic':
                this.view.openBasicAuth();
                return;

            case 'bearer':
                this.view.openBearerAuth();
                return;

            case 'api_key':
                this.view.openApiKeyAuth();
                return;

            case 'none':
                this.saveAuthorization('none', {});
                return;

            case null:
                this.saveAuthorization(null, {});
                return;

            default:
                throw new Error(
                    `Unsupported authorization type: ${type}`
                );
        }
    }

    changeAuthorizationType(type) {

        if (type === 'basic') {
            return;
        }

        this.selectAuthorizationType(type);

        if (
            type === 'none' ||
            type === null
        ) {
            this.view.app.ui.viewManager.pop();
        }
    }

    saveAuthorization(type, config) {

        const now = new Date().toISOString();

        const values = {
            owner_type: this.view.ownerType,
            owner_id: this.view.ownerId,
            type,
            config: JSON.stringify(config),
            updated_at: now
        };

        const authorization = this.repository.findByOwner(
            this.view.ownerType,
            this.view.ownerId
        );

        let result;

        if (authorization) {

            this.view.authorizationId = authorization.id;

            result = this.repository.update(
                authorization.id,
                values
            );

        } else {

            result = this.repository.create({
                ...values,
                created_at: now
            });

            if (result?.lastInsertRowid) {
                this.view.authorizationId =
                    Number(result.lastInsertRowid);
            }
        }

        this.view.authorization = {
            ...(this.view.authorization ?? {}),
            ...values,
            id: this.view.authorizationId,
            config
        };

        this.view.selectedType = type;
        this.view.config = config;
        this.view.statusMessage =
            'Authorization saved successfully';
    }

    loadAuthorization() {

        return this.repository.findByOwner(
            this.view.ownerType,
            this.view.ownerId
        );
    }
}