import blessed from 'blessed';
import BaseView from './BaseView.js';
import renderForm from '../forms/renderForm.js';
import editField from '../../handlers/editField.js';
import createFormState from '../forms/createFormState.js';

/**
 * this is used to manage all forms of the application
 * it main function is a generic logic of forms (navigation, edition and render)
 */

export default class BaseFormView extends BaseView {

    constructor(
        app,
        title,
        fields,
        initialValues = {}
    ) {
        super(app);

        this.title = title;
        this.fields = fields;
        this.screen = app.ui.screen;

        this.container = null;
        this.formContainer = null;

        this.state = createFormState(
            fields,
            initialValues
        );

        for (const field of fields) {

            if (field.type !== 'select') {
                continue;
            }

            const value = this.state[field.name];

            const index = field.options.findIndex(
                option => option.value === value
            );

            this.state[`${field.name}_index`] =
                index >= 0 ? index : 0;
        }
    }

    render(parent) {
        renderForm(
            parent,
            this.fields,
            this.state,
            this.title
        );

        this.screen.render();
    }

    handleKey(ch, key) {

        if (!key) {
            return;
        }

        if (key.name === 'escape') {
            this.app.ui.viewManager.pop();
            return;
        }

        const currentField =
            this.fields[this.state.focus];

        if (
            key.shift &&
            key.name === 'tab'
        ) {

            this.state.focus =
                (
                    this.state.focus -
                    1 +
                    this.fields.length
                ) %
                this.fields.length;

            this.render(this.container);
            return;
        }

        if (key.name === 'tab') {

            this.state.focus =
                (
                    this.state.focus + 1
                ) %
                this.fields.length;

            this.render(this.container);
            return;
        }

        if (currentField.type === 'modal') {
            this.openModalField(currentField);
            return;
        }

        editField(
            this.state,
            currentField,
            ch,
            key
        );

        this.render(this.container);
    }

    openModalField(field) {

        const Editor = field.editor;

        if (!Editor) {
            return;
        }

        this.app.ui.viewManager.push(
            new Editor(
                this.app,
                field.value,
                this.state[field.name],
                (selected) => {

                    this.state[field.name] =
                        selected.value;

                    if (typeof field.onSelect === 'function') {
                        field.onSelect(selected);
                    }

                    this.app.ui.viewManager.pop();
                }
            )
        );
    }
}