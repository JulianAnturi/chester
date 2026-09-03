import BaseFormView from './BaseFormView.js'
//HACK: key values should not contain spaces.
export default class KeyValueFormView extends BaseFormView {
    constructor(app, onSave, initialValues = {}, title = 'Create Header') {
        const fields = [
            { name: 'key', label: 'Key' },
            { name: 'value', label: 'Value' }
        ];

        super(app, title, fields, initialValues);
        this.onSave = onSave;
    }

    handleKey(ch, key) {
        if (key.name === 'enter' || key.ctrl && key.name === 's') {
            const header = {
                key: this.state.key.trim(),
                value: this.state.value.trim()
            };
            this.onSave?.(header);
            this.app.ui.viewManager.pop();
            return;
        }
        if(key.name === 'esc'){
            this.app.ui.viewManager.pop();
            return
        }
        super.handleKey(ch, key);
    }
}