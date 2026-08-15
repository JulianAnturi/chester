import BasicAuthView from "./authorizationType/BasicAuthView.js";
import blessed from 'blessed';
import BaseView from '../BaseView.js';

export default class AuthorizationView extends BaseView {

    constructor(
        app,
        ownerType,
        ownerId,
        authorization = null
    ) {
        super(app);

        this.container = null;
        this.ownerType = ownerType;
        this.ownerId = ownerId;
        this.authorization = authorization;
        this.authorizationId = authorization?.id ?? null;
        this.selectedType = authorization?.type ?? null;
        this.config = this.parseConfig(authorization?.config);
        this.options = [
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
                value: 'api_key',
                label: 'API Key'
            }
        ];
        this.loadAuthorization();
        const currentType = authorization?.type ?? null;
        const currentIndex = this.options.findIndex(
            option => option.value === currentType
        );

        this.state = {
            focus: currentIndex >= 0 ? currentIndex : 0
        };
    }

    render(parent) {

        if (this.container) {
            this.container.destroy();
        }

        this.container = blessed.box({
            parent: parent,
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 'line',
            label: ' Authorization '
        });

        if (this.selectedType === null) {
            this.renderAuthorizationOptions(this.container);
        } else {
            this.renderAuthorizationSummary(this.container);
        }

    }

    handleKey(ch, key) {

        if (!key) {
            return;
        }

        if (key.name === 'escape') {
            this.app.ui.viewManager.pop();
            return;
        }

        if (
            key.name === 'up' ||
            (key.shift && key.name === 'tab')
        ) {
            this.state.focus =
                (
                    this.state.focus -
                    1 +
                    this.options.length
                ) %
                this.options.length;

            return;
        }

        if (
            key.name === 'down' ||
            key.name === 'tab'
        ) {
            this.state.focus =
                (
                    this.state.focus +
                    1
                ) %
                this.options.length;

            return;
        }

        if (key.name === 'enter') {

            const option = this.options[this.state.focus];

            if (this.selectedType !== null) {
                this.openEditor();
                return;
            }
            this.selectAuthorizationType(option);
            return;
        }
    }

    openEditor() {

        switch (this.selectedType) {

            case 'basic':
                this.openBasicAuth();
                return;

            case 'bearer':
                this.openBearerAuth();
                return;

            case 'api_key':
                this.openApiKeyAuth();
                return;

            case 'none':
            case null:
                return;
        }
    }

    editAuthorization() {

        const option = this.options.find(
            option => option.value === this.selectedType
        );

        if (!option) {
            return;
        }

        this.selectAuthorizationType(option);
    }
    selectAuthorizationType(option) {

        switch (option.value) {

            case 'basic':
                this.openBasicAuth();
                break;

            case 'bearer':
                // this.openBearerAuth();
                break;

            case 'api_key':
                // this.openApiKeyAuth();
                break;

            case 'none':
                this.saveAuthorization('none', {});
                break;

            case null:
                this.saveAuthorization(null, {});
                break;

            default:
                throw new Error(
                    `Unsupported authorization type: ${option.value}`
                );
        }
    }

    openBasicAuth() {

        const config = typeof this.authorization.config === 'string' ? JSON.parse(this.authorization.config) : {};
        const initialValues =
            this.authorization?.type === 'basic'
                ? config
                : {};

        const view = new BasicAuthView(
            this.app,
            initialValues,
            (config) => {
                this.saveAuthorization('basic', config);
            },
            (type) => {
                this.changeAuthorizationType(type);
            }
        );

        this.app.ui.viewManager.push(view);
    }

    saveAuthorization(type, config) {
        this.selectedType = type;
        this.config = config;

        const repository = this.app.repositories.authorizations;
        const now = new Date().toISOString();

        const values = {
            owner_type: this.ownerType,
            owner_id: this.ownerId,
            type,
            config: JSON.stringify(config),
            updated_at: now
        };

        try {
            const authorization = repository.findByOwner(
                this.ownerType,
                this.ownerId
            );

            let result;

            if (authorization) {
                this.authorizationId = authorization.id;

                result = repository.update(
                    authorization.id,
                    values
                );
            } else {
                result = repository.create({
                    ...values,
                    created_at: now
                });

                if (result?.lastInsertRowid) {
                    this.authorizationId = Number(
                        result.lastInsertRowid
                    );
                }
            }

            this.authorization = {
                ...(this.authorization ?? {}),
                ...values,
                id: this.authorizationId,
                config
            };

            this.statusMessage = 'Authorization saved successfully';
        } catch (error) {
            this.statusMessage = 'Error: ' + error.message;
            this.refresh();
        }
    }

    renderAuthorizationOptions(parent) {
        this.options.forEach((option, index) => {
            const focused = this.state.focus === index;
            blessed.box({
                parent: parent,
                top: 2 + index,
                left: 2,
                width: '70%',
                height: 1,
                content: `${focused ? '>' : ' '} ${option.label}`
            });
        });

        blessed.box({
            parent: parent,
            bottom: 1,
            left: 2,
            width: '90%',
            height: 1,
            content: '↑/↓ Navigate | Enter Select | Esc Cancel'
        });
    }

    renderAuthorizationSummary(parent) {
        const option = this.options.find(opt => opt.value === this.selectedType);
        const typeLabel = option?.label ?? this.selectedType;
        // console.log('CONFIG:', this.config);
        // console.log('TYPE:', typeof this.config);
        // console.log('KEYS:', Object.keys(this.config));
        // console.log('USERNAME:', this.config?.username);
        // console.log('JSON:', JSON.stringify(this.config));

        blessed.box({
            parent: parent,
            top: 2,
            left: 2,
            width: '90%',
            height: 1,
            content: `Type: ${typeLabel}`
        });

        if (this.selectedType === 'basic') {
            blessed.box({
                parent: parent,
                top: 4,
                left: 2,
                width: '90%',
                height: 1,
                content: `Username: ${this.config.username}`
            });
            blessed.box({
                parent: parent,
                top: 5,
                left: 2,
                width: '90%',
                height: 1,
                content: `Password: ${'*'.repeat(this.config.password?.length ?? 0)}`
            });
        }

        if (this.selectedType === 'none') {
            blessed.box({
                parent: parent,
                top: 4,
                left: 2,
                width: '90%',
                height: 1,
                content: 'No authentication'
            });
        }

        if (this.statusMessage) {
            blessed.box({
                parent: parent,
                top: 7,
                left: 2,
                width: '90%',
                height: 1,
                content: this.statusMessage
            });
        }

        blessed.box({
            parent: parent,
            bottom: 1,
            left: 2,
            width: '90%',
            height: 1,
            content: 'Enter: Edit | Esc: Back'
        });
    }
    loadAuthorization() {
        const repository = this.app.repositories.authorizations;

        const authorization = repository.findByOwner(
            this.ownerType,
            this.ownerId
        );

        if (!authorization) {
            this.authorization = null;
            this.authorizationId = null;
            this.selectedType = null;
            this.config = {};
            return;
        }

        this.authorization = authorization;
        this.authorizationId = authorization.id;
        this.selectedType = authorization.type;
        this.config = this.parseConfig(authorization?.config);
    }
    refresh() {
        this.loadAuthorization();
    }

    parseConfig(config) {
        if (!config) {
            return {};
        }

        if (typeof config === 'object') {
            return config;
        }

        try {
            return JSON.parse(config);
        } catch {
            return {};
        }
    }
    changeAuthorizationType(type) {

        switch (type) {

            case 'basic':
                return;

            case 'bearer':
                this.openBearerAuth();
                return;

            case 'api_key':
                this.openApiKeyAuth();
                return;

            case 'none':
                this.saveAuthorization('none', {});
                this.app.ui.viewManager.pop();
                return;

            case null:
                this.saveAuthorization(null, {});
                this.app.ui.viewManager.pop();
                return;

            default:
                throw new Error(
                    `Unsupported authorization type: ${type}`
                );
        }
    }

}