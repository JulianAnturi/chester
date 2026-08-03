import BaseView from './BaseView.js';
import renderForm from '../forms/renderForm.js';
import editField from '../../handlers/editField.js';
import createFormState from '../forms/createFormState.js';

/**
 * this is used to manage all forms of the application
 * it main function is a generic logic of forms (navigation, edition and render)
 */

export default class BaseFormView extends BaseView {

    constructor(app,
        title,
        fields,
        initialValues = {}
    ) {
        super(app);

        this.title = title;
        this.fields = fields;
        this.screen = app.ui.screen;

        this.state = createFormState(fields, initialValues);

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

    render() {
        renderForm(this.screen, this.fields, this.state, this.title);
    }

    handleKey(ch, key) {

        const currentField = this.fields[this.state.focus];

        if (key.name === 'escape') {
            this.app.ui.viewManager.pop();
        }
        if (
            key.shift &&
            key.name === 'tab'
        ) {

            this.state.focus =
                (
                    this.state.focus - 1 +
                    this.fields.length
                )
                %
                this.fields.length;

            return;
        }

        if (key.name === 'tab') {

            this.state.focus =
                (
                    this.state.focus + 1
                )
                %
                this.fields.length;

            return;
        }

        if (currentField.type !== 'modal') {
            editField(
                this.state,
                currentField,
                ch,
                key
            );
        }

    }
}