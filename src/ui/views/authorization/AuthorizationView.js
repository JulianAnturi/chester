import BasicAuthView from "./authorizationType/BasicAuthView.js";
import blessed from 'blessed';
import BaseView from '../BaseView.js';
import authorizationTypes from '../../../constants/authorizationTypes.js';
//FIX: change 'authorizationRenderer.js to AuthorizationRenderer.js'
import AuthorizationRenderer from "./authorizationRenderer.js";
import AuthorizationActions from "./AuthorizationActions.js";

export default class AuthorizationView extends BaseView {

    constructor(app, ownerType, ownerId, authorization = null) {
        super(app);

        this.container = null;
        this.ownerType = ownerType;
        this.ownerId = ownerId;
        this.authorization = authorization;
        this.authorizationId = authorization?.id ?? null;
        this.selectedType = authorization?.type ?? null;
        this.config = this.parseConfig(authorization?.config);
        this.options = authorizationTypes;

        this.actions = new AuthorizationActions(this);
        this.renderer = new AuthorizationRenderer();

        this.statusMessage = '';
        this.state = { focus: 0 };
        this.loadAuthorization();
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
            this.renderer.renderAuthorizationOptions(this.container, this.options, this.state.focus);
        } else {
            this.renderer.renderAuthorizationSummary(this.container, this.options, this.selectedType,this.config, this.statusMessage);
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
            this.actions.selectAuthorizationType(option.value);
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

        this.actions.selectAuthorizationType(option.value);
    }

    openBasicAuth() {

        const initialValues = this.selectedType === 'basic' ? this.config : {};
        const view = new BasicAuthView(
            this.app,
            initialValues,
            (config) => {
                this.actions.saveAuthorization('basic', config);
            },
            (type) => {
                this.actions.changeAuthorizationType(type);
            }
        );

        this.app.ui.viewManager.push(view);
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

    loadAuthorization() {

        const authorization =
            this.actions.loadAuthorization();

        if (!authorization) {
            this.authorization = null;
            this.authorizationId = null;
            this.selectedType = null;
            this.config = {};
            this.state.focus = 0;

            return;
        }

        this.authorization = authorization;
        this.authorizationId = authorization.id;
        this.selectedType = authorization.type;

        this.config = this.parseConfig(
            authorization.config
        );

        const index = this.options.findIndex(
            option => option.value === this.selectedType
        );

        this.state.focus =
            index >= 0 ? index : 0;
    }

}