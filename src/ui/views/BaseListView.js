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

    constructor(
        app,
        title,
        repo,
        actions
    ) {
        super(app);
        this.repo = repo;
        this.title = title;
        this.actions = actions;
        this.records = repo.findAll();
        this.state = ListState(this.records);
        this.refresh();
    }

    render(screen) {
        renderList(screen, this.records, this.state, this.title, ['id', ...this.repo.columns]);
    }

    handleKey(ch, key) {
        const record = this.records[this.state.focus];
        if (!record) return;

        if (key.name === 'e') {
            this.editRecord(record);
            return
        }

        if (key.name === 'c') {
            this.createRecord(record);
            return
        }

        if (key.name === 'd') {
            this.deleteRecord(record);
            return
        }

        if (key.name === 'enter') {
            this.openRecord(record);
            return;
        }
        if (
            key.shift &&
            key.name === 'tab' || key.name === 'up'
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

        if (key.name === 'tab' || key.name === 'down') {

            this.state.focus =
                (
                    this.state.focus + 1
                )
                %
                this.records.length;
            return;
        }
    }

    openRecord(record) {
        this.app.commands.run(
            this.actions.open,
            [record.id]
        );
    }

    editRecord(record) {

        this.app.commands.run(
            this.actions.edit,
            [record.id]
        );
    }

    createRecord(record) {

        this.app.commands.run(
            this.actions.create,
            [record.id]
        );
    }
    deleteRecord(record) {

        this.app.commands.run(
            this.actions.delete,
            [record.id]
        );
    }
    refresh() {
        this.records = this.repo.findAll();
        if (this.state.focus >= this.records.length) {
            this.state.focus = Math.max(0, this.records.length - 1);
        }
    }

}