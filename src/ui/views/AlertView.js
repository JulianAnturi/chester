import blessed from 'blessed';

/**
 * this class shows alerts when an action happens, example to create a new record.
 * 
 */
export default class AlertView {

    constructor(
        message,
        type,
        app
    ) {
        this.app = app;
        this.screen = app.ui.screen;
        this.message = message;
        this.type = type;
    }

    render(screen) {

        const typeAlert = {
            'secondary': '#E2E3E5',
            'primary': '#447dbd',
            'warning': '#c09f33',
            'success': '#6af38a',
            'error': '#992e37',
            'info': '#9ce6f3',
        };
        if (this.message instanceof Object) {
            this.message = JSON.stringify(this.message, null, 2);
        }
        this.type === undefined ? this.type = 'info' : this.type = this.type;
        const color = this.type in typeAlert ? typeAlert[this.type] : typeAlert.info

        const container = blessed.box({
            parent: screen,
            border: 'line',
            label: ` ${this.type.toUpperCase()} `,
            width: '80%',
            height: '40%',
            top: 'center',
            left: 'center',
        });

        const messageBox = blessed.box({
            parent: container,
            top: 1,
            left: 1,
            width: '100%-5',
            height: '80%-2',
            content: this.message,
            style: { bg: color, bold: true },
            wrap: true,
            padding: 1
        });
        const footer = blessed.box({
            parent: container,
            bottom: 1,
            left: 1,
            width: '100%-5',
            height: 1,
            content: 'Press ESC to exit',
            style: { fg: 'white', bg: 'black' },
        });
        screen.render();

    }

    handleKey(ch, key) {
        if (key.name === 'escape') {
            this.app.ui.viewManager.pop();
        }

    }

    handlesOwnInput() {
        return false;
    }
    handlesOwnRendering() {
        return false;
    }
}