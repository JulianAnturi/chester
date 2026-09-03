import authorizationTypes from '../../../../constants/authorizationTypes.js';
import AuthorizationTypeEditorView from '../../AuthorizationTypeEditorView.js';
import BaseFormView from '../../BaseFormView.js';
import JsonEditorView from '../../JsonEditorView.js';

export default class JwtBearerAuthView extends BaseFormView {

    constructor(
        app,
        initialValues = {},
        onSave = null,
        onChangeType = null
    ) {

        const fields = [
            {
                name: 'token',
                label: 'Token',
                ui: {
                    row: 0,
                    column: 0,
                    width: 12
                }
            },
            {
                name: 'addTokenTo',
                label: 'Add JWT Token To',
                type: 'select',
                options: [
                    {
                        value: 'query',
                        label: 'Query'
                    },
                    {
                        value: 'request',
                        label: 'Request'
                    },
                ],
                ui: {
                    row: 1,
                    column: 0,
                    width: 6
                }
            },
            {
                name: 'queryParanName',
                label: 'Query Param Name',
                visibleWhen: (state) =>
                    state.addTokenTo === 'query'
            },
            {
                name: 'requestHeaderPrefix',
                label: 'Request Header Prefix',
                visibleWhen: (state) =>
                    state.addTokenTo === 'request'
            },
            {
                name: 'jwtHeaders',
                label: 'JWT Headers',
                type: 'modal',
                value: {},
                editor: JsonEditorView,
                editorType: 'json'
            },
            {
                name: 'authorizationType',
                label: 'Authorization Type',
                type: 'modal',
                value: authorizationTypes,
                editor: AuthorizationTypeEditorView,
                editorType: 'select',
                onSelect: (option) => {
                    onChangeType?.(option.value);
                },
                ui: {
                    row: 1,
                    column: 6,
                    width: 6
                }
            }
        ];

        super(
            app,
            'Bearer Token',
            fields,
            {
                ...initialValues,
                authorizationType: initialValues.authorizationType ?? 'JWT Bearer'
            }
        );

        this.onSave = onSave;
    }

    handleKey(ch, key) {

        if (!key) {
            return;
        }

        if (
            (key.ctrl && key.name === 's')
        ) {
            this._save();
            return;
        }

        super.handleKey(ch, key);
    }

    _save() {
        this.app.logger(
            import.meta.filename,
            {
                method: '_save',
                token: this.state.token
            }
        );
        const config = {
            token: this.state.token || '',
            addTokenTo: this.state.addTokenTo,
            queryParanName: this.state.queryParanName || '',
            requestHeaderPrefix: this.state.requestHeaderPrefix || '',
            jwtHeaders: this.state.jwtHeaders || {}
        };

        this.onSave?.(config);
        this.app.ui.viewManager.pop();
    }
    render(parent) {

        this.app.logger(
            import.meta.filename,
            'render BearerAuthView'
        );

        super.render(parent);
    }
}