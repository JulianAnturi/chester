import blessed from 'blessed';

export default class ViewManager {
    constructor(screen) {
        this.screen = screen;
        this.stack = [];
        this.container = null;
    }

    push(view) {
        this.stack.push(view);
        this.render();
    }

    pop() {
        if (this.stack.length === 1) {
            return;
        }
        this.stack.pop();
        const view = this.current();

        if (view && typeof view.refresh === 'function')
            view.refresh();


        this.render();
    }

    current() {
        return this.stack[this.stack.length - 1];
    }
    render() {
        if (this.container) {
            this.container.destroy();
            this.container = null;
        }
        const view = this.current();
        if (!view) {
            this.screen.render();
            return;
        }

        this.container = blessed.box({
            parent: this.screen,
            top: 0,
            left: 0,
            width: '100%',
            height: '100%'
        });

        view.render(this.container);
        this.screen.render();
    }
}