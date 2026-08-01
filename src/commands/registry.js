export const commands = {

    //Workspaces
    'workspace:list': () => import('./workspace/listWorkspaceCommand.js'),
    'workspace:create': () => import('./workspace/createWorkspaceComand.js'),
    'workspace:edit': () => import('./workspace/editWorkspaceCommand.js'),
    'workspace:delete': () => import('./workspace/deleteWorkspaceCommand.js'),

    'w:l': () => import('./workspace/listWorkspaceCommand.js'),
    'w:c': () => import('./workspace/createWorkspaceComand.js'),
    'w:e': () => import('./workspace/editWorkspaceCommand.js'),
    'w:d': () => import('./workspace/deleteWorkspaceCommand.js'),

    // collections
    'collection:list': () => import('./collection/listCollectionCommand.js'),
    'collection:create': () => import('./collection/createCollectionComand.js'),
    'collection:delete': () => import('./collection/deleteCollectionCommand.js'),
    'collection:edit': () => import('./collection/editCollectionCommand.js'),

    'c:l': () => import('./collection/listCollectionCommand.js'),
    'c:c': () => import('./collection/createCollectionComand.js'),
    'c:d': () => import('./collection/deleteCollectionCommand.js'),
    'c:e': () => import('./collection/editCollectionCommand.js'),

    //folders
    
    'folder:list': () => import('./folders/listWorkspaceCommand.js'),
    'folder:run': () => import('./folders/run.js'),
    'folder:create': () => import('./folders/create.js'),

    'f:l': () => import('./folders/listWorkspaceCommand.js'),
    'f:r': () => import('./folders/run.js'),
    'f:c': () => import('./folders/create.js'),

    //Requests
    'request:list': () => import('./request/listRequestCommand.js'),
    'request:run': () => import('./request/run.js'),
    'request:create': () => import('./request/createRequestCommand.js'),
    'request:update': () => import('./request/update.js'),
    'request:duplicate': () => import('./request/duplicate.js'),
    'r:l': () => import('./request/listRequestCommand.js'),
    'r:r': () => import('./request/run.js'),
    'r:c': () => import('./request/createRequestCommand.js'),
    'r:u': () => import('./request/update.js'),
    'r:du': () => import('./request/duplicate.js'),
}

