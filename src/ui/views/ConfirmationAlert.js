import blessed from 'blessed';

export default class ConfirmationAlert {

    constructor(message, type, app) {
        this.app = app;
        this.screen = app.ui.screen;
        this.message = message;
        this.type = type ?? 'warning';
    }

    show() {
        this.app.ui.modalOpen = true;
        return new Promise((resolve) => {

            const form = blessed.form({
                parent: this.screen,
                keys: true,
                mouse: true,
                border: 'line',
                label: ' CONFIRMATION ',
                width: '60%',
                height: 8,
                top: 'center',
                left: 'center'
            });

            blessed.text({
                parent: form,
                top: 1,
                left: 2,
                width: '95%',
                content: this.message
            });

            const accept = blessed.button({
                parent: form,
                mouse: true,
                keys: true,
                shrink: true,
                padding: {
                    left: 1,
                    right: 1
                },
                left: 5,
                top: 4,
                name: 'accept',
                content: 'Accept',
                style: {
                    bg: 'green',
                    focus: {
                        bg: 'blue'
                    },
                    hover: {
                        bg: 'blue'
                    }
                }
            });

            const cancel = blessed.button({
                parent: form,
                mouse: true,
                keys: true,
                shrink: true,
                padding: {
                    left: 1,
                    right: 1
                },
                left: 20,
                top: 4,
                name: 'cancel',
                content: 'Cancel',
                style: {
                    bg: 'red',
                    focus: {
                        bg: 'blue'
                    },
                    hover: {
                        bg: 'blue'
                    }
                }
            });

            const close = (result) => {
                this.app.ui.modalOpen = false;
                form.destroy();
                this.screen.render();
                resolve(result);
            };

            accept.on('press', () => close(true));
            cancel.on('press', () => close(false));

            form.key(['escape'], () => close(false));

            this.screen.key(['tab'], () => {
                this.screen.focusNext();
                this.screen.render();
            });

            this.screen.key(['S-tab'], () => {
                this.screen.focusPrevious();
                this.screen.render();
            });

            accept.focus();
            this.screen.render();
        });
    }
}