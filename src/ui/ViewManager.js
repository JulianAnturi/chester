import blessed from 'blessed';

export default class ViewManager {
    constructor(screen) {
        this.screen = screen;
        this.stack = [];
        this.container = null;
    }

    getStackNames() {
        return this.stack.map(view => view.constructor.name);
    }
    replace(view) {

        if (this.stack.length === 0) {
            this.push(view);
            return;
        }

        this.stack.pop();
        this.stack.push(view);
        this.render();
    }

    push(view) {
        this.stack.push(view);
        this.render();
    }

    pop() {
        if (this.stack.length === 1) {
            return;
        }

        const leavingView = this.current();
        if (leavingView && typeof leavingView.beforeLeave === 'function')
            leavingView.beforeLeave();


        this.stack.pop();

        const view = this.current();

        if (view && typeof view.refresh === 'function')
            view.refresh();


        this.render();
    }

    current() {
        return this.stack[this.stack.length - 1];
    }
    render(forceDestroy = true) {
        const view = this.current();
        if (!view) {
            this.screen.render();
            return;
        }
        if (forceDestroy && this.container) {
            this.container.destroy();
            this.container = null;
        }
        if (!this.container) {
            this.container = blessed.box({
                parent: this.screen,
                top: 0,
                left: 0,
                width: '100%',
                height: '100%'
            });
        }
        view.render(this.container);
        this.screen.render();
    }
}