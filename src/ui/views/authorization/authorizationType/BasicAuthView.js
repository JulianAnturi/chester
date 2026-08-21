import authorizationTypes from '../../../../constants/authorizationTypes.js';
import AuthorizationTypeEditorView from '../../AuthorizationTypeEditorView.js';
import BaseFormView from '../../BaseFormView.js';

export default class BasicAuthView extends BaseFormView {

    constructor(
        app,
        initialValues = {},
        onSave = null,
        onChangeType = null
    ) {

        const fields = [
            {
                name: 'username',
                label: 'Username'
            },
            {
                name: 'password',
                label: 'Password'
            },
            {
                name: 'authorizationType',
                label: 'Authorization Type',
                type: 'modal',
                value: authorizationTypes,
                editor: AuthorizationTypeEditorView,
                onSelect: (option) => { onChangeType?.(option.value) }
            }
        ];

        super(
            app,
            'Basic Authentication',
            fields,
            {
                ...initialValues,
                authorizationType: initialValues.authorizationType ?? 'basic'
            },
        );

        this.onSave = onSave();
        this.app = app;
        this.onSave = onSave;
        this.onChangeType = onChangeType;
    }

    handleKey(ch, key) {

        if (!key) {
            return;
        }

        if (
            key.name === 'enter' ||
            (key.ctrl && key.name === 's')
        ) {
            this._save();
            return;
        }

        super.handleKey(ch, key);
    }
    _save() {

        const config = {
            username: this.state.username || '',
            password: this.state.password || ''
        };

        if (typeof this.onSave === 'function') {
            this.onSave(config);
        }

        this.app.ui.viewManager.pop();
    }

    render(parent) {
        super.render(parent);
    }
}