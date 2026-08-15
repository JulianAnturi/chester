import BaseFormView from '../../BaseFormView.js';
import blessed from 'blessed';

export default class BasicAuthView extends BaseFormView {

    constructor(app, initialValues = {}, onSave = null, onChangeType = null) {

        const fields = [
            {
                name: 'username',
                label: 'Username'
            },
            {
                name: 'password',
                label: 'Password'
            }
        ];

        super(
            app,
            'Basic Authentication',
            fields,
            initialValues
        );

        this.app = app;
        this.onSave = onSave;
        this.onChangeType = onChangeType;

        this.typeOptions = [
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

        this.typeFocus = this.typeOptions.findIndex(
            option => option.value === 'basic'
        );

        this.typeSelector = null;
        this.parent = null;
    }


    openTypeSelector() {

        if (this.typeSelector) {
            return;
        }
        this.typeSelector = blessed.box({
            parent: this.parent,
            top: 'center',
            left: 'center',
            width: 40,
            height: this.typeOptions.length + 4,
            border: 'line',
            label: ' Authorization Type '
        });

        // this.typeFocus = this.typeOptions.findIndex(
        //     option => option.value === 'basic'
        // );

        this.renderTypeSelector();

        // this.screen.render();
    }

    renderTypeSelector() {

        if (!this.typeSelector) {
            return;
        }

        while (this.typeSelector.children.length > 0) {
            this.typeSelector.children[0].destroy();
        }

        this.typeOptions.forEach((option, index) => {

            const focused =
                this.typeFocus === index;

            blessed.box({
                // parent: this.container,
                parent: this.typeSelector,
                top: 1 + index,
                left: 2,
                width: '90%',
                height: 1,
                content:
                    `${focused ? '>' : ' '} ${option.label}`
            });
        });

        blessed.box({
            parent: this.typeSelector,
            bottom: 0,
            left: 2,
            width: '90%',
            height: 1,
            content:
                '↑/↓ Select | Enter Confirm | Esc Cancel'
        });
    }


    handleKey(ch, key) {

        if (!key) {
            return;
        }

        if (this.typeSelector) {
            this.handleTypeKey(key);
            return;
        }

        if (
            key.ctrl &&
            key.name === 's'
        ) {
            this._save();
            return;
        }

        if (
            key.ctrl &&
            key.name === 't'
        ) {
            this.openTypeSelector();
            return;
        }

        super.handleKey(ch, key);
    }

    closeTypeSelector() {

        if (!this.typeSelector) {
            return;
        }

        this.typeSelector.destroy();

        this.typeSelector = null;

        // this.screen.render();
    }

    render(parent) {
        this.parent = parent;
        super.render(parent);
    }

    handleTypeKey(key) {

        if (key.name === 'escape') {
            this.closeTypeSelector();
            return;
        }

        if (key.name === 'up') {

            this.typeFocus =
                (
                    this.typeFocus -
                    1 +
                    this.typeOptions.length
                ) %
                this.typeOptions.length;

            this.renderTypeSelector();
            // this.screen.render();

            return;
        }

        if (key.name === 'down') {

            this.typeFocus =
                (
                    this.typeFocus +
                    1
                ) %
                this.typeOptions.length;

            this.renderTypeSelector();
            // this.screen.render();

            return;
        }

        if (key.name === 'enter') {

            const selected =
                this.typeOptions[this.typeFocus];

            this.closeTypeSelector();

            if (selected.value === 'basic') {
                return;
            }

            if (typeof this.onChangeType === 'function') {
                this.onChangeType(selected.value);
            }

            return;
        }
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
}