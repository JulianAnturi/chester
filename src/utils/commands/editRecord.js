import AlertView from "../../ui/views/AlertView.js";
/**
 *  this function is used to validate if the record exists in the repository, if not it will show an alert and return false
 *  if the record exists it will return the record
 * @param {array | string} args arguments of the command example: id
 * @param {*} app main app function
 * @param {*} repository respository extracted from app
 * @param {String} entityName The entity name example: Collection
 * @returns {boolean | array } if validation fails returns false, else the record
 */
export default async function editRecord(args, app, repository, entityName) {
    const id = Number(args[1]) ? args[1] : Number(args);
    if (id == null) {
        const alert = new AlertView(`id is not defined, executed command chester ${entityName.toLowerCase()}:edit <id>`, 'error', app);
        app.ui.viewManager.push(alert);
        return false;
    }
    const record = repository.findById(id);
    if (typeof record !== 'object') {
        const alert = new AlertView(` ${entityName} with id ${id} does not exists`, 'error', app);
        app.ui.viewManager.push(alert);
        return false;
    }
    return record;

}