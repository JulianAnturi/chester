import BaseRepository from "./BaseRepository.js";

export default class WorkspaceRepository extends BaseRepository {
    constructor(db) {
        super(db, 'workspaces', [
            'name',
            'description',
            'created_at',
            'updated_at'
        ]);
    }

    /**
     * Finds a workspace by name with partial matching
     * @param {string} name - The name to search for
     * @returns {Object|null} The workspace object or null if not found
     */
    findByName(name) {
        return this.db
            .prepare('SELECT * FROM workspaces WHERE name LIKE ?')
            .get(`%${name}%`);
    }

    /**
     * Performs a global search across all entities
     * @param {string} term - The search term
     * @returns {Array} Array of search results
     */
    globalSearch(term) {
        const like = `%${term}%`;

        const folderCTE = `
            WITH RECURSIVE folder_path AS (
                SELECT f.id, f.name, f.collection_id, f.parent_folder_id, f.name as path
                FROM folders f 
                WHERE f.parent_folder_id IS NULL
                UNION ALL 
                SELECT f.id, f.name, f.collection_id, f.parent_folder_id,
                    fp.path || ' / ' || f.name
                FROM folders f 
                JOIN folder_path fp ON f.parent_folder_id = fp.id
            )
        `;

        const workspaces = this.db.prepare(`
            SELECT id, name, 'workspace' AS type, name AS path 
            FROM workspaces 
            WHERE name LIKE ?
        `).all(like);

        const collections = this.db.prepare(`
            SELECT c.id, c.name, 'collection' AS type, 
            w.name || ' / ' || c.name AS path 
            FROM collections c 
            JOIN workspaces w ON w.id = c.workspace_id
            WHERE c.name LIKE ?
        `).all(like);

        const folders = this.db.prepare(`
            ${folderCTE}
            SELECT fp.id, fp.name, 'folder' AS type, 
            w.name || ' / ' || c.name || fp.path AS path 
            FROM folder_path fp 
            JOIN collections c ON c.id = fp.collection_id
            JOIN workspaces w ON w.id = c.workspace_id
            WHERE fp.name LIKE ?
        `).all(like);

        const requests = this.db.prepare(`
            ${folderCTE}
            SELECT r.id, r.name, 'request' AS type, r.method, r.url,
            w.name || ' / ' || c.name || ' / ' || fp.path || ' / ' || r.name AS path
            FROM requests r 
            JOIN folder_path fp ON fp.id = r.folder_id
            JOIN collections c ON c.id = fp.collection_id
            JOIN workspaces w ON w.id = c.workspace_id
            WHERE r.name LIKE ?
        `).all(like);

        const tags = this.db.prepare(`
            SELECT id, name, 'tag' AS type, name AS path, color 
            FROM tags
            WHERE name LIKE ? 
        `).all(like);

        return [
            ...workspaces,
            ...collections,
            ...folders,
            ...requests,
            ...tags
        ];
    }

    /**
     * Retrieves the complete hierarchical tree structure of all workspaces.
     * @returns {Array} Array of workspace objects with nested collections, folders, requests
     */
    getTree() {
        // Get all workspaces
        const workspaces = this.db.prepare('SELECT * FROM workspaces ORDER BY name').all();

        const result = workspaces.map(workspace => {
            // Get collections for this workspace
            const collections = this.db.prepare(`
                SELECT * FROM collections WHERE workspace_id = ? ORDER BY name
            `).all(workspace.id);

            const collectionsWithFolders = collections.map(collection => {
                const folders = this._getFolderTree(collection.id);
                return {
                    ...collection,
                    folders: folders
                };
            });

            return {
                ...workspace,
                collections: collectionsWithFolders
            };
        });

        return result;
    }

    /**
     * Gets the complete folder tree for a specific collection.
     * @private
     * @param {number} collectionId - The collection ID
     * @returns {Array} Nested folder tree
     */
    _getFolderTree(collectionId) {
        // Get all folders in the collection with hierarchy info
        const folders = this.db.prepare(`
            WITH RECURSIVE folder_hierarchy AS (
                SELECT 
                    f.id,
                    f.name,
                    f.description,
                    f.parent_folder_id,
                    f.created_at,
                    f.updated_at,
                    0 as level,
                    f.name as path
                FROM folders f 
                WHERE f.collection_id = ? AND f.parent_folder_id IS NULL
                
                UNION ALL
                
                SELECT 
                    f.id,
                    f.name,
                    f.description,
                    f.parent_folder_id,
                    f.created_at,
                    f.updated_at,
                    fh.level + 1 as level,
                    fh.path || ' / ' || f.name as path
                FROM folders f
                INNER JOIN folder_hierarchy fh ON f.parent_folder_id = fh.id
                WHERE f.collection_id = ?
            )
            SELECT * FROM folder_hierarchy ORDER BY level, name
        `).all(collectionId, collectionId);

        // Build a map of folder id -> folder object with requests
        const folderMap = {};
        const rootFolders = [];

        // First pass: create folder objects with empty requests and children
        folders.forEach(folder => {
            folderMap[folder.id] = {
                ...folder,
                requests: [],
                children: []
            };
        });

        // Second pass: get requests for each folder and build tree
        folders.forEach(folder => {
            const folderNode = folderMap[folder.id];
            
            // Get requests for this folder
            const requests = this.db.prepare(`
                SELECT * FROM requests WHERE folder_id = ? ORDER BY name
            `).all(folder.id);
            folderNode.requests = requests;

            if (folder.parent_folder_id === null) {
                rootFolders.push(folderNode);
            } else if (folderMap[folder.parent_folder_id]) {
                folderMap[folder.parent_folder_id].children.push(folderNode);
            }
        });

        return rootFolders;
    }

    /**
     * Gets the complete tree structure for a specific workspace.
     * @param {number} workspaceId - The workspace ID
     * @returns {Object|null} The workspace object with full tree
     */
    getWorkspaceTree(workspaceId) {
        const workspace = this.findById(workspaceId);
        if (!workspace) return null;

        // Get collections for this workspace
        const collections = this.db.prepare(`
            SELECT * FROM collections WHERE workspace_id = ? ORDER BY name
        `).all(workspaceId);

        const collectionsWithFolders = collections.map(collection => {
            const folders = this._getFolderTree(collection.id);
            return {
                ...collection,
                folders: folders
            };
        });

        return {
            ...workspace,
            collections: collectionsWithFolders
        };
    }

    /**
     * Gets a flattened list of all folders and their complete paths.
     * @param {number} collectionId - The collection ID
     * @returns {Array} Array of folders with paths
     */
    getFolderPaths(collectionId) {
        return this.db.prepare(`
            WITH RECURSIVE folder_path AS (
                SELECT 
                    f.id,
                    f.name,
                    f.parent_folder_id,
                    f.name as path,
                    0 as level
                FROM folders f
                WHERE f.collection_id = ? AND f.parent_folder_id IS NULL
                
                UNION ALL
                
                SELECT 
                    f.id,
                    f.name,
                    f.parent_folder_id,
                    fp.path || ' / ' || f.name as path,
                    fp.level + 1 as level
                FROM folders f
                INNER JOIN folder_path fp ON f.parent_folder_id = fp.id
                WHERE f.collection_id = ?
            )
            SELECT id, name, path, level
            FROM folder_path
            ORDER BY path
        `).all(collectionId, collectionId);
    }

    /**
     * Gets statistics about the workspace tree structure.
     * @param {number} workspaceId - The workspace ID
     * @returns {Object} Statistics object
     */
    getWorkspaceStats(workspaceId) {
        return this.db.prepare(`
            SELECT
                (SELECT COUNT(*) FROM collections WHERE workspace_id = ?) as total_collections,
                (SELECT COUNT(*) FROM folders f 
                 JOIN collections c ON f.collection_id = c.id 
                 WHERE c.workspace_id = ?) as total_folders,
                (SELECT COUNT(*) FROM requests r 
                 JOIN folders f ON r.folder_id = f.id 
                 JOIN collections c ON f.collection_id = c.id 
                 WHERE c.workspace_id = ?) as total_requests,
                (SELECT COUNT(*) FROM tags t 
                 JOIN requests_tags rt ON t.id = rt.tag_id 
                 JOIN requests r ON rt.request_id = r.id 
                 JOIN folders f ON r.folder_id = f.id 
                 JOIN collections c ON f.collection_id = c.id 
                 WHERE c.workspace_id = ?) as total_tags_used
        `).get(workspaceId, workspaceId, workspaceId, workspaceId);
    }
}