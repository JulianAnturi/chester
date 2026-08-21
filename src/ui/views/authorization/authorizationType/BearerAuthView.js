import authorizationTypes from '../../../../constants/authorizationTypes.js';
import AuthorizationTypeEditorView from '../../AuthorizationTypeEditorView.js';
import BaseFormView from '../../BaseFormView.js';

export default class BearerAuthView extends BaseFormView {

    constructor(
        app,
        initialValues = {},
        onSave = null,
        onChangeType = null
    ) {

        const fields = [
            {
                name: 'token',
                label: 'Token'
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
            'Bearer Token',
            fields,
            {...initialValues,
                authorizationType: initialValues.authorizationType ?? 'Bearer Token'
            }
        );

        this.onSave = onSave;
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
            token: this.state.token || ''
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