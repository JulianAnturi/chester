import AlertView from "./AlertView.js";
import blessed from 'blessed';
import renderGrid from '../forms/Layout/renderGrid.js';

/**
 * Contract for all views, 
 * his function is define the minimun interface for any view
 */
export default class BaseView {
    constructor(app) {
        this.app = app;
    }

    render(screen) { }
    handleKey(ch, key) { }
    handlesOwnRendering() {
        return false;
    }

    getLayout(){
        return null;
    }
    renderGrid(parent, layout = null){
        return renderGrid(parent, layout ?? this.getLayout());
    }

    handlesOwnInput() {
        return false;
    }
    /**
     * This open a modal with an alert. If type is not valid null or undefined then alert will show info type by default. 
     * @param {any } message - Message to show 
     * @param {String} type - type of alert, availables: 'primary', 'secondary', 'success', 'info', 'warning' and 'error'
     */
    showAlert(message, type) {
        this.app.ui.viewManager.push(
            new AlertView(message, type, this.app)
        );
    }

    destroy() { }
    beforeleave() { }
    createStatusBar(container, content) {

        return blessed.box({
            parent: container,

            bottom: 1,
            left: 2,

            width: '100%-4',
            height: 1,

            content: content || 'Tab: Next Option | Shift+Tab: Previous Option | Enter: Edit | Esc: Cancel '
        });

    }
}