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
        this.stack.pop();
        this.render();
    }

    current() {
        return this.stack[this.stack.length - 1];
    }
    render() {
        this.screen.clear;
        this.screen.children.forEach(child => child.destroy());
        const view = this.current();
        if (view) {
            view.render(this.screen);
        }
        setTimeout(()=> {
        this.screen.render();
        }, 10);
    }
}