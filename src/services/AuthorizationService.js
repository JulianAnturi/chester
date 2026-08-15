import { AUTH_OWNER } from "../constants/authOwner.js";
import app from '../app.js';

export default class AuthorizationService {

    resolveAuth(requestId) {

        const request = this.repositories.requests.findById(requestId);

        if (!request) {
            return null;
        }

        const chain = [

            {
                owner: AUTH_OWNER.REQUEST,
                id: request.id
            }

        ];

        if (request.folder_id) {

            const folder =
                this.repositories.folders.findById(
                    request.folder_id
                );

            chain.push({
                owner: AUTH_OWNER.FOLDER,
                id: folder.id
            });

            if (folder?.collection_id) {

                const collection =
                    this.repositories.collections.findById(
                        folder.collection_id
                    );

                chain.push({
                    owner: AUTH_OWNER.COLLECTION,
                    id: collection.id
                });

                if (collection?.workspace_id) {

                    chain.push({
                        owner: AUTH_OWNER.WORKSPACE,
                        id: collection.workspace_id
                    });

                }
            }
        }

        const repo =
            this.repositories.authorizations;

        for (const item of chain) {

            const auth =
                repo.findByOwner(
                    item.owner,
                    item.id
                );

            if (auth) {
                return auth;
            }

        }

        return null;
    }
}