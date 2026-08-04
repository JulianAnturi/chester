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
    
    'folder:list': () => import('./folder/listFolderCommand.js'),
    'folder:create': () => import('./folder/createFolderComand.js'),
    'folder:delete': () => import('./folder/deleteFolderCommand.js'),
    'folder:edit': () => import('./folder/editFolderCommand.js'),

    'f:l': () => import('./folder/listFolderCommand.js'),
    'f:c': () => import('./folder/createFolderComand.js'),
    'f:d': () => import('./folder/deleteFolderCommand.js'),
    'f:e': () => import('./folder/editFolderCommand.js'),

    //Requests
    'request:list': () => import('./request/listRequestCommand.js'),
    'request:run': () => import('./request/run.js'),
    'request:create': () => import('./request/createRequestCommand.js'),
    'request:edit': () => import('./request/editRequestCommand.js'),
    'request:delete': () => import('./request/deleteRequestCommand.js'),
    'request:duplicate': () => import('./request/duplicateRequestCommand.js'),
    'r:l': () => import('./request/listRequestCommand.js'),
    'r:r': () => import('./request/run.js'),
    'r:c': () => import('./request/createRequestCommand.js'),
    'r:u': () => import('./request/editRequestCommand.js'),
    'r:du': () => import('./request/duplicateRequestCommand.js'),
    'r:d': () => import('./request/deleteRequestCommand.js'),
}

