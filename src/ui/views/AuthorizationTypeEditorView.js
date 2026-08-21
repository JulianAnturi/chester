import blessed from 'blessed';
import BaseView from './BaseView.js';

export default class AuthorizationTypeEditorView extends BaseView {

    constructor(
        app,
        options,
        currentValue,
        onSelect
    ) {
        super(app);

        this.options = options;
        this.selected = Math.max(
            0,
            options.findIndex(
                option => option.value === currentValue
            )
        );

        this.onSelect = onSelect;
    }

    render(parent) {

        if (this.container) {
            this.container.destroy();
            this.container = null;
        }

        this.container = blessed.box({
            parent,
            top: 'center',
            left: 'center',
            width: 40,
            height: this.options.length + 4,
            border: 'line',
            label: ' Authorization Type '
        });


        this.options.forEach((option, index) => {

            blessed.box({
                parent: this.container,
                top: 1 + index,
                left: 2,
                width: '90%',
                height: 1,
                content:
                    `${index === this.selected ? '>' : ' '} ${option.label}`
            });
        });

        blessed.box({
            parent: this.container,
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

        if (key.name === 'escape') {
            this.app.ui.viewManager.pop();
            return;
        }

        if (key.name === 'up') {

            this.selected =
                (
                    this.selected -
                    1 +
                    this.options.length
                ) %
                this.options.length;

            this.app.ui.viewManager.render();
            return;
        }

        if (key.name === 'down') {

            this.selected =
                (
                    this.selected +
                    1
                ) %
                this.options.length;

            this.app.ui.viewManager.render();
            return;
        }

        if (key.name === 'enter') {

            const option = this.options[this.selected];

            this.onSelect?.(option);
            return;
        }
    }
}