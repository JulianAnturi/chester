export default class ViewManager {
    constructor(screen) {
        this.screen = screen;
        this.stack = [];
    }

    push(view) {
        this.stack.push(view);
        this.render();
    }

    pop() {
        if(this.stack.length === 1){
            return;
        }
        this.stack.pop();

        for (let i = this.stack.length - 1; i >= 0; i--) {
            const view = this.stack[i];

            if (typeof view.refresh === 'function') {
                view.refresh();
                break;
            }
        }

        this.render();
    }

    current() {
        return this.stack[this.stack.length - 1];
    }
    render() {
        this.screen.children.forEach(child => child.destroy());
        const view = this.current();
        if (view) {
            view.render(this.screen);
        }
        setTimeout(() => {
            this.screen.render();
        }, 10);
    }
}