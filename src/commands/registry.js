export  const commands = {

    'request:list': () => import('./request/list.js'),
    'request:run': () => import('./request/run.js'),
    'request:duplicate': () => import('./request/duplicate.js'),

    'workspace:list': () => import('./workspace/list.js'),
    'workspace:create': () => import('./workspace/create.js'),

    'collection:list': () => import('./collection/list.js'),
    'collection:create': () => import('./collection/create.js')

}

