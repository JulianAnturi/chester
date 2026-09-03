import blessed from 'blessed';
import BaseView from "./BaseView.js";
import KeyValueFormView from './KeyValueFormView.js';

/**
 *  this is the view in charge of show lists of key-values items, such as params, body headers, etc.
 */
export default class KeyValueEditorView extends BaseView {
    constructor(app, title, parentState, fieldName) {
        super(app);
        this.title = title;
        this.app = app;
        this.parentState = parentState;
        this.fieldName = fieldName;
        this.selected = 0;
    }

    render(screen) {
        const items = this.parentState[this.fieldName] || [];
        const listItems = items.map((item, index) =>
            `${index === this.selected ? '>' : ' '} ${item.key}: ${item.value}`
        );
        if (listItems.length === 0) listItems.push('(No items)');

        const sw = screen.width || 80;
        const sh = screen.height || 24;
        const w = Math.floor(sw * 0.8);
        const h = Math.floor(sh * 0.8);
        const top = Math.floor((sh - h) / 2);
        const left = Math.floor((sw - w) / 2);

        const container = blessed.box({
            parent: screen,
            border: 'line',
            label: this.title,
            width: w,
            height: h,
            top: top,
            left: left,
        });

        blessed.box({
            parent: container,
            top: 1,
            left: 2,
            content: 'A Add | E Edit | D Delete | Esc Back',
        });

        const list = blessed.list({
            parent: container,
            top: 3,
            left: 2,
            width: '100%-4',
            height: '100%-6',
            items: listItems,
            style: {
                selected: { bg: 'blue' },
                item: { fg: 'white' }
            },
            keys: true,
            scrollable: true,
            mouse: true
        });
        list.select(this.selected);
    }

    handleKey(ch, key) {
        if (key.name === 'escape') {
            this.app.ui.viewManager.pop();
            return;
        }
        if (key.name === 'up') {
            this.selected = Math.max(0, this.selected - 1);
            this.app.ui.viewManager.render();
            return;
        }
        if (key.name === 'down') {
            const items = this.parentState[this.fieldName] || [];
            this.selected = Math.min(items.length - 1, this.selected + 1);
            this.app.ui.viewManager.render();
            return;
        }
        if (key.name === 'a') {
            this.app.ui.viewManager.push(
                new KeyValueFormView(
                    this.app,
                    (header) => {
                        const head = {
                            key: header.key.trim(),
                            value: header.value.trim()
                        };

                        const items = this.parentState[this.fieldName] || [];
                        items.push(head);
                        this.selected = items.length - 1;
                        this.app.ui.viewManager.render();
                    },
                    {},
                    'Add ' + this.title
                )
            );
            return;
        }
        if (key.name === 'd') {
            const items = this.parentState[this.fieldName] || [];
            items.splice(this.selected, 1);
            if (this.selected >= items.length)
                this.selected = items.length - 1;
            if (items.length === 0)
                this.selected = 0;

            this.app.ui.viewManager.render();
        }
        if (key.name === 'e') {
            const items = this.parentState[this.fieldName] || [];
            if (items.length === 0) return;
            const item = items[this.selected];
            this.app.ui.viewManager.push(
                new KeyValueFormView(
                    this.app,

                    (updatedHeader) => {
                        items[this.selected] = {
                            key: updatedHeader.key.trim(),
                            value: updatedHeader.value.trim()
                        };
                        this.app.ui.viewManager.render();
                    },
                    { key: item.key, value: item.value },
                    'Edit ' + this.title
                )
            );
            return;
        }
        
    }
}