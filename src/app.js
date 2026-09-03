import { commands as commandRegistry } from './commands/registry.js';
import RequestHistoryRepository from './repositories/RequestHistoryRepository.js';
import AuthorizationRepository from './repositories/AuthorizationRepository.js';
import EnvironmentRepository from './repositories/EnvironmentRepository.js';
import CollectionRepository from './repositories/CollectionRepository.js';
import RequestTagRepository from './repositories/RequestTagRepository.js';
import RequestService from './services/requestService/RequestService.js';
import WorkspaceRepository from './repositories/WorkspaceRepository.js';
import VariableRepository from './repositories/VariableRepository.js';
import RequestRepository from './repositories/RequestRepository.js';
import FolderRepository from './repositories/FolderRespository.js';
import HeaderRepository from './repositories/HeaderRepository.js';
import HttpClient from './services/requestService/HttpClient.js';
import ParamRepository from './repositories/ParamRepository.js';
import BodyRepository from './repositories/BodyRepository.js';
import getDatabase from './database/sqlite/connection.js';
import ViewManager from './ui/ViewManager.js';
import blessed from 'blessed';
import logger from './utils/logger.js'
import runCommand from './commands/commandRunner.js';



export default function createApp() {
    const db = getDatabase();

    const repositories = {
        requestsHistory: new RequestHistoryRepository(db),
        authorizations: new AuthorizationRepository(db),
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

    const services = {
        request: new RequestService(db,repositories),
        httpClient: new HttpClient(db)
    }

    const screen = blessed.screen({
        smartCSR: true,
        title: 'Chester',
        mouse: true,
        vi: false

    });
    screen.program.write('\x1B[?25l');

    screen.key(['C-c'], () => process.exit(0));

    const viewManager = new ViewManager(screen);

    screen.on('keypress', (ch, key) => {


        if (app.ui.modalOpen) return;

        const view = viewManager.current();

        if (!view) return;
        if (!view?.handlesOwnInput()) {
            view.handleKey(ch, key);
        }

        if (viewManager.current() === view && !view?.handlesOwnRendering()) {
            viewManager.render();
        }
    });

    const app = {
        logger,
        db,
        repositories,
        services,
        ui: {
            modalOpen: false,
            screen,
            viewManager
        },
        commands: {
            run: (command, args = []) => runCommand(command, args, app)

        }
    }
    return app;

} 