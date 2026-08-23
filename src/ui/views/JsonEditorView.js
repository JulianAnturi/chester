import blessed from 'blessed';
import BaseView from './BaseView.js';

export default class JsonEditorView extends BaseView {

    constructor(
        app,
        initialValue = '',
        onSave = null
    ) {
        super(app);

        this.onSave = onSave;
        this.value = typeof initialValue === 'string'
            ? initialValue
            : JSON.stringify(initialValue, null, 2);

        this.container = null;
        this.textbox = null;
        this.status = null;
    }

    render(parent) {
        this.app.ui.screen.program.write('\x1B[?25h');
        this.container = blessed.box({
            parent,
            top: 'center',
            left: 'center',
            width: '80%',
            height: '80%',
            border: 'line',
            label: ' Edit JSON '
        });

        this.textbox = blessed.textarea({
            parent: this.container,
            top: 1,
            left: 2,
            width: '100%-4',
            height: '100%-5',
            input: true,
            keys: true,
            scrollable: true,
            value: this.value,
            border: {
                type: 'line'
            }
        });


        this.status = this.createStatusBar(this.container, 'Tab: Format | Ctrl+S: Save | Esc: Cancel');
        this.textbox.key('escape', () => {

            this.app.ui.screen.program.write('\x1B[?25l');
            this.cancel();
        });

        this.textbox.key('C-s', () => {

            this.app.ui.screen.program.write('\x1B[?25l');
            this.app.ui.screen.program.hideCursor();
            this.save();
        });

        this.textbox.key('C-c', () => {

            this.app.ui.screen.program.hideCursor();
            process.exit(0);
        })

        this.textbox.key('tab', () => {
            this.format();
            this.textbox.focus();
        });

        this.app.ui.screen.render();
        this.textbox.focus();
        this.textbox.readInput();
        this.app.ui.screen.render();
        this.textbox.on('keypress', (ch, key) => {

            setImmediate(() => {
                if (
                    this.textbox &&
                    !this.textbox.destroyed
                ) {
                    this.app.ui.screen.render();
                }
            });
        });
    }

    cancel() {
        this.app.ui.viewManager.pop();
    }

    format() {

        const value = this.textbox.getValue();
        const corrected = this.correctKeys(value);

        try {

            const parsed = JSON.parse(corrected);
            const formatted = JSON.stringify(parsed, null, 2);

            this.textbox.setValue(formatted);
            this.status.setContent('JSON formatted successfully');
            this.textbox.focus();
            this.app.ui.screen.render();

        } catch (error) {

            this.status.setContent(`Invalid JSON: ${error.message}`);
            this.textbox.focus();
            this.app.ui.screen.render();
        }
    }

    destroy() {
        if (this.textbox) {
            this.textbox.blur();
            this.textbox.detach();
            this.textbox = null;
        }
    }

    correctKeys(value) {
        return value.replace(/([{,]\s*)([A-Za-z_$][\w$-]*)\s*:/g, '$1"$2":');
    }

    save() {

        const value = this.textbox.getValue();
        const corrected = this.correctKeys(value);

        try {

            const parsed = JSON.parse(corrected);

            this.onSave?.(parsed);
            this.app.ui.viewManager.pop();

        } catch (error) {

            this.status.setContent(`Invalid JSON: ${error.message}`);
            this.app.ui.screen.render();
        }
    }
    handlesOwnRendering() {
        return true;
    }

    handlesOwnInput() {
        return true;
    }

    beforeLeave() {
        if (!this.textbox) return;

        this.textbox.detach();
        this.textbox = null;
    }
}