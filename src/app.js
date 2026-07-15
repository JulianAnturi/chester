import getDatabase from './database/sqlite/connection.js';

import RequestHistoryRepository from './repositories/RequestHistoryRepository.js';
import AuthorizationRepository from './repositories/AuthorizationRepository.js'
import EnvironmentRepository from './repositories/EnvironmentRepository.js';
import CollectionRepository from './repositories/CollectionRepository.js';
import RequestTagRepository from './repositories/RequestTagRepository.js';
import WorkspaceRepository from './repositories/WorkspaceRepository.js';
import VariableRepository from './repositories/VariableRepository.js';
import RequestRepository from './repositories/RequestRepository.js';
import FolderRepository from './repositories/FolderRespository.js';
import HeaderRepository from './repositories/HeaderRepository.js';
import ParamRepository from './repositories/ParamRepository.js';
import BodyRepository from './repositories/BodyRepository.js';



export default function createApp() {
    const db = getDatabase();

    const repositories = {
        requestsHistory: new RequestHistoryRepository(db),
        environments: new EnvironmentRepository(db),
        requestsTags: new RequestTagRepository(db),
        collections: new CollectionRepository(db),
        workspaces: new WorkspaceRepository(db),
        variables: new VariableRepository(db),
        requests: new RequestRepository(db),
        tags: new RequestTagRepository(db),
        folders: new FolderRepository(db),
        headers: new HeaderRepository(db),
        params: new ParamRepository(db),
        bodies: new BodyRepository(db),
    }

    return {
        db,
        repositories
    };
} 