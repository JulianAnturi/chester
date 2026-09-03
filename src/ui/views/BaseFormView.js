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
        this.state = createFormState(fields, initialValues);

        for (const field of fields) {

            if (field.type !== 'select') continue;

            const value = this.state[field.name];
            const index = field.options.findIndex(
                option => option.value === value
            );

            this.state[`${field.name}_index`] =
                index >= 0 ? index : 0;
        }
        this.normalizeFocus();
    }

    isFieldVisible(field) {
        if (typeof field.visibleWhen !== 'function') return true;

        return field.visibleWhen(this.state);
    }

    getVisibleFields() {
        return this.fields.filter(
            field => this.isFieldVisible(field)
        );
    }
    normalizeFocus() {
        const visibleFields = this.getVisibleFields();
        if (visibleFields.length === 0) {
            this.state.focus = 0;
            return;
        }

        const currentField = this.fields[this.state.focus];
        if (currentField && this.isFieldVisible(currentField)) return;
        const firstVisibleField = visibleFields[0];
        this.state.focus = this.fields.indexOf(firstVisibleField);

    }
    render(parent) {
        this.normalizeFocus();
        const grid = this.renderGrid(parent);
        renderForm(grid.form, this.fields, this.state, this.title, this.getLayout().areas.form);
        this.screen.render();
    }
    getLayout() {
        return {
            columns: 12,
            rows: 1,
            areas: {

                form: {
                    row: 0,
                    col: 0,
                    colSpan: 12
                }
            }
        };
    }

    handleKey(ch, key) {

        if (!key) return;
        if (key.name === 'escape') {
            this.app.ui.viewManager.pop();
            return;
        }

        const visibleFields = this.getVisibleFields();
        if (visibleFields.length === 0) return;

        const currentField = this.fields[this.state.focus];
        if (key.shift && key.name === 'tab') {
            this.moveFocus(visibleFields, -1);
            return;
        }

        if (key.name === 'tab') {
            this.moveFocus(visibleFields, + 1);
            return;
        }

        if (currentField.type === 'modal') {
            this.openModalField(currentField);
            return;
        }

        editField(this.state, currentField, ch, key);
    }

    moveFocus(visibleFields, direction) {

        const currentIndex =
            visibleFields.indexOf(
                this.fields[this.state.focus]
            );

        if (currentIndex === -1) {
            this.state.focus =
                this.fields.indexOf(
                    visibleFields[0]
                );
        } else {

            const nextIndex =
                (
                    currentIndex +
                    direction +
                    visibleFields.length
                ) %
                visibleFields.length;

            this.state.focus =
                this.fields.indexOf(
                    visibleFields[nextIndex]
                );
        }

        this.render(this.container);
    }

    openModalField(field) {

        const Editor = field.editor;

        if (!Editor) return;

        if (field.editorType === 'json') {

            this.app.ui.viewManager.push(
                new Editor(
                    this.app,
                    this.state[field.name],
                    (value) => {
                        this.state[field.name] =
                            value;

                        if (typeof field.onSelect === 'function')
                            field.onSelect(value);
                    }
                )
            );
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
                }
            )
        );
    }
}