import BasicAuthView from "./authorizationType/BasicAuthView.js";
import BearerAuthView from "./authorizationType/BearerAuthView.js";

export default class AuthorizationActions {

    constructor(view) {
        this.view = view;
        this.repository =
            this.view.app.repositories.authorizations;
    }

    selectAuthorizationType(type) {
        switch (type) {

            case 'basic':
                this.openAuthView('basic', BasicAuthView);
                return;

            case 'bearer':
                this.openAuthView('bearer', BearerAuthView);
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
            this.openAuthView('basic', BasicAuthView);
            return;
        }

        if (type === 'none' || type === null) {
            this.saveAuthorization(type, {});
            this.view.app.ui.viewManager.pop();
            return;
        }

        const Editor = this.getAuthorizationEditor(type);

        if (!Editor) {
            throw new Error(
                `Unsupported authorization type: ${type}`
            );
        }
        this.view.app.ui.viewManager.pop();

        this.view.app.ui.viewManager.pop();
        this.openAuthView(type, Editor);
    }

    getAuthorizationEditor(type) {

        switch (type) {

            case 'basic':
                return BasicAuthView;

            case 'bearer':
                return BearerAuthView;

            // case 'api_key':
            //     return ApiKeyAuthView;

            default:
                return null;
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

        const authorization = this.repository.findByOwner(this.view.ownerType, this.view.ownerId);

        let result;

        if (authorization) {
            this.view.authorizationId = authorization.id;
            result = this.repository.update(authorization.id, values);
        } else {
            result = this.repository.create({ ...values, created_at: now });

            if (result?.lastInsertRowid)
                this.view.authorizationId = Number(result.lastInsertRowid);
        }

        this.view.authorization = {
            ...(this.view.authorization ?? {}),
            ...values,
            id: this.view.authorizationId,
            config
        };

        this.view.selectedType = type;
        this.view.config = config;
        this.view.statusMessage = 'Authorization saved successfully';
    }

    loadAuthorization() {
        return this.repository.findByOwner(this.view.ownerType, this.view.ownerId);
    }

    openEditor() {

        switch (this.view.selectedType) {

            case 'basic':
                this.openAuthView('basic', BasicAuthView);
                return;

            case 'bearer':
                this.openAuthView('bearer', BearerAuthView);
                return;

            case 'api_key':
                this.openApiKeyAuth();
                return;

            case 'none':
            case null:
                return;
        }
    }

    openAuthView(typeAuth, Editor) {
        const initialValues = this.view.selectedType === typeAuth ? this.view.config : {};
        const view = new Editor(
            this.view.app,
            initialValues,
            (config) => {
                this.saveAuthorization(typeAuth, config);
            },
            (type) => {
                this.changeAuthorizationType(type);
            }
        );
        this.view.app.ui.viewManager.push(view);
    }
}