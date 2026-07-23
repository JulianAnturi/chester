import BaseView from './BaseView.js';
import renderForm from '../forms/renderForm.js';
import editField from '../../handlers/editField.js';
import ListState from '../forms/ListState.js';
import renderList from '../forms/renderList.js';
import createFormState from '../forms/createFormState.js';

/**
 * this is used to manage all list of the application
 * it main function is a generic logic of list (navigation, edition and render)
 */

export default class BaseListView extends BaseView {

    constructor(app,
        title,
        records,
        columns
    ) {
        super(app);
        this.title = title;
        this.records = records;
        this.screen = app.ui.screen
        this.state = ListState(records);
        this.columns = this.columns
    }

    render() {
        renderList(this.screen, this.records, this.state, this.title, this.columns);
    }

    handleKey(ch, key) {

        const currentField = this.records[this.state.focus];


        if (
            key.shift &&
            key.name === 'tab'
        ) {

            this.state.focus =
                (
                    this.state.focus - 1 +
                    this.records.length
                )
                %
                this.records.length;

            return;
        }

        if (key.name === 'tab') {

            this.state.focus =
                (
                    this.state.focus + 1
                )
                %
                this.records.length;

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