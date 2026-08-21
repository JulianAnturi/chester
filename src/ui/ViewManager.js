import blessed from 'blessed';
import logger from '../utils/logger.js';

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
        logger(
            import.meta.filename,
            {
                method: 'push',
                view: view.constructor.name,
                before: this.getStackNames()
            }
        );
        this.stack.push(view);
        this.render();
    }

    pop() {
        logger(
            import.meta.filename,
            {
                method: 'viewManager.pop',
                before: this.getStackNames(),
                caller: new Error().stack
            }
        );

        if (this.stack.length === 1) {
            return;
        }
        this.stack.pop();

        logger(
            import.meta.filename,
            {
                method: 'pop',
                after: this.getStackNames()
            }
        );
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
        logger(
            import.meta.filename,
            {
                method: 'render',
                currentView: view?.constructor.name,
                stack: this.getStackNames()
            }
        );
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