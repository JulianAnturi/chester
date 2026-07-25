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
    'collection:list': () => import('./collection/list.js'),
    'collection:create': () => import('./collection/create.js'),

    'c:l': () => import('./collection/list.js'),
    'c:c': () => import('./collection/create.js'),

    //folders
    
    'folder:list': () => import('./folders/list.js'),
    'folder:run': () => import('./folders/run.js'),
    'folder:create': () => import('./folders/create.js'),

    'f:l': () => import('./folders/list.js'),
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

