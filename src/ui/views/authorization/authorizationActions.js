import BasicAuthView from "./authorizationType/BasicAuthView.js";
import BearerAuthView from "./authorizationType/BearerAuthView.js";
import JwtBearerAuthView from "./authorizationType/JwtBearerAuthView.js";

//TODO: validate if is possible refactor all switches and ifs

export default class AuthorizationActions {

    constructor(view) {
        this.view = view;
        this.repository =
            this.view.app.repositories.authorizations;
        this.editors = {
            basic: BasicAuthView,
            bearer: BearerAuthView,
            jwt_bearer: JwtBearerAuthView,
            // api_key: ApiKeyAuthView
        }
    }

    selectAuthorizationType(type) {
        if (type === 'none' || type === null) {
            this.saveAuthorization(type, {});
            return;
        }
        this.openAuthorizationEditor(type);
    }

    changeAuthorizationType(type) {
        if (type === 'none' || type === null) {
            this.saveAuthorization(type, {});
            this.view.app.ui.viewManager.pop();
            return;
        }

        const Editor = this.getAuthorizationEditor(type);

        if (!Editor) {
            throw new Error(
                `Unsupported authorization type: ${type}`
            );
        }

        this.view.app.ui.viewManager.pop();
        this.view.app.ui.viewManager.pop();

        this.openAuthView(type);
    }

    openEditor(){
        const type = this.view.selectedType;
        if(type === 'none' || type === null)
            return; 
        this.openAuthorizationEditor(type);
    }

    openAuthorizationEditor(type){
        const Editor = this.getAuthorizationEditor(type);
        if(!Editor){
            throw new Error(`Unsupported authorization type: ${type}`)
        }
        const initialValues = this.view.selectedType === type ? this.view.config : {};
        const view = new Editor(
            this.view.app,
            initialValues,
            (config)=>{
                this.saveAuthorization(type, config);
            },
            (newType) => {
                this.changeAuthorizationType(newType);
            }
        );
        this.view.app.ui.viewManager.push(view);
    }

    getAuthorizationEditor(type) {
        return this.editors[type] ?? null;
    }

    saveAuthorization(type, config) {

        const now = new Date().toISOString();

        const values = {
            owner_type: this.view.ownerType,
            owner_id: this.view.ownerId,
            type,
            config: JSON.stringify(config),
            updated_at: now
        };

        const authorization = this.repository.findByOwner(this.view.ownerType, this.view.ownerId);

        let result;

        if (authorization) {
            this.view.authorizationId = authorization.id;
            result = this.repository.update(authorization.id, values);
        } else {
            result = this.repository.create({ ...values, created_at: now });

            if (result?.lastInsertRowid)
                this.view.authorizationId = Number(result.lastInsertRowid);
        }

        this.view.authorization = {
            ...(this.view.authorization ?? {}),
            ...values,
            id: this.view.authorizationId,
            config
        };

        this.view.selectedType = type;
        this.view.config = config;
        this.view.statusMessage = 'Authorization saved successfully';
    }

    loadAuthorization() {
        return this.repository.findByOwner(this.view.ownerType, this.view.ownerId);
    }


    openAuthView(typeAuth, Editor) {
        const initialValues = this.view.selectedType === typeAuth ? this.view.config : {};
        const view = new Editor(
            this.view.app,
            initialValues,
            (config) => {
                this.saveAuthorization(typeAuth, config);
            },
            (type) => {
                this.changeAuthorizationType(type);
            }
        );
        this.view.app.ui.viewManager.push(view);
    }
}