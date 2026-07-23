import AlertView from "./AlertView.js";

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
}