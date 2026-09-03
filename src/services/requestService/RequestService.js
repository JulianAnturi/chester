import RequestTagRepository from '../../repositories/RequestTagRepository.js';
import RequestRepository from '../../repositories/RequestRepository.js';
import HeaderRepository from '../../repositories/HeaderRepository.js';
import ParamRepository from '../../repositories/ParamRepository.js';
import BodyRepository from '../../repositories/BodyRepository.js';
import AuthorizationRepository from '../../repositories/AuthorizationRepository.js';

export default class RequestService {
  /**
   * @param {Object} [repositories] - Optional injected repositories.
   * @param RequestRepository [repositories.request]
   * @param HeaderRepository [repositories.header]
   * @param ParamRepository [repositories.param]
   * @param BodyRepository [repositories.body]
   * @param RequestTagRepository [repositories.tag]
   */
  constructor(
    db,
    repositories = null,

  ) {
    this.db = db;
    this.repositories = repositories;
  }

  //DUPLICATE REQUEST
  /**
   * 
   * Duplicates an existing request and all its associated records.
   * @param {Object} db - Database instance with transaction support.
   * @param {string|number} requestId - ID of the request to duplicate.
   * @returns {Object} The duplicated request object.
   * @throws {Error} If the original request is not found.
   */
  duplicateRequest(requestId) {
    const transaction = this.db.transaction(() => {
      // Use injected repositories if provided, otherwise create new ones
      const authRepo = this.repositories?.authorizations ?? new AuthorizationRepository(this.db);
      const requestRepo = this.repositories?.request ?? new RequestRepository(this.db);
      const reqTagRepo = this.repositories?.tag ?? new RequestTagRepository(this.db);
      const headerRepo = this.repositories?.header ?? new HeaderRepository(this.db);
      const paramRepo = this.repositories?.param ?? new ParamRepository(this.db);
      const bodyRepo = this.repositories?.body ?? new BodyRepository(this.db);

      const duplicatedRequest = this.#copyRequest(requestRepo, requestId);
      const newRequestId = duplicatedRequest.id;

      this.#copyTags(reqTagRepo, requestId, newRequestId);
      this.#copyTable(authRepo, requestId, newRequestId);
      this.#copyTable(headerRepo, requestId, newRequestId);
      this.#copyTable(paramRepo, requestId, newRequestId);
      this.#copyTable(bodyRepo, requestId, newRequestId);

      return duplicatedRequest;
    });

    return transaction();
  }

  /**
   * Copies a single request record.
   * @param {RequestRepository} repository - Request repository instance.
   * @param {string|number} requestId - ID of the request to copy.
   * @returns {Object} The newly created request.
   * @throws {Error} If the original request does not exist.
   */
  #copyRequest(repository, requestId) {
    const now = new Date().toISOString();
    const original = repository.findById(requestId);

    if (!original) {
      throw new Error(`Request ${requestId} not found`);
    }

    const { id, ...data } = original;
    return repository.create({
      ...data,
      name: `${data.name} copy`,
      created_at: now,
      updated_at: now,
    });
  }

  /**
   * Copies all records from a given table (headers, params, body) for a request.
   * @param {Object} repository - Repository instance.
   * @param {string|number} requestId - Original request ID.
   * @param {string|number} newRequestId - New request ID to assign.
   */
  #copyTable(repository, requestId, newRequestId) {
    const now = new Date().toISOString();
    const records = repository.findByRequest(requestId);

    records.forEach((record) => {
      const { id, ...data } = record;
      repository.create({
        ...data,
        request_id: newRequestId,
        created_at: now,
        updated_at: now,
      });
    });
  }

  /**
   * Copies all tags associated with a request.
   * @param {RequestTagRepository} repository - RequestTagRepository instance.
   * @param {string|number} requestId - Original request ID.
   * @param {string|number} newRequestId - New request ID to assign.
   */
  #copyTags(repository, requestId, newRequestId) {
    const tags = repository.findByRequest(requestId);

    tags.forEach((tag) => {
      repository.create({
        request_id: newRequestId,
        tag_id: tag.tag_id,
      });
    });
  }

  //CREATE REQUEST

  /**
   * Creates a new Request and all its associated records.
   * @param {Object} db - Database instance with transaction support.
   * @param {Object} request - a request Object to create.
   * @param {Array} headers - an Array with some headers to create.
   * @param {Array} params - an Array with some params to create.
   * @param {Array} body - an Array with some bodies to create.
   * @returns {Object} The new request object.
   * @throws {Error} If request or its relations are wrong.
   */
  createRequest(state) {

    const transaction = this.db.transaction((state) => {
      try {

        const request = {
          'name': state?.name,
          'description': state?.description,
          'url': state?.url,
          'method': state?.method,
          'folder_id': state?.folder_id
        }

        const date = new Date().toISOString();
        const headers = state.headers ?? [];
        const params = state.params ?? [];
        const body = state.body ?? [];
        const requestRepo = this.repositories?.request ?? new RequestRepository(this.db);
        const newRequest = requestRepo.create({ ...request, created_at: date, updated_at: date });
        const requestId = newRequest.id;


        const relations = [
          {
            items: headers,
            repository: this.repositories?.headers ?? new HeaderRepository(this.db)
          },
          {
            items: params,
            repository: this.repositories?.params ?? new ParamRepository(this.db)
          },
          {
            items: body,
            repository: this.repositories?.body ?? new BodyRepository(this.db)
          }
        ];

        relations.forEach(({ items, repository }) => {

          this.#saveRelatedItems(items, requestId, repository);
        });
        return { success: true, message: 'Request created successfully' };
      } catch (error) {

        return { success: false, message: error.message };
      }

    });
    const result = transaction(state);
    return result;


  }

  /**
   * Creates relatives tables to Request.
   * @param {Object} this.db - Database instance with transaction support.
   * @param {Array} items - an array with multi object to create in this.db.
   * @param {String} requestId - id of Request to add relative tables.
   * @param {Array} params - an Array with some params to create.
   * @param {any} repository - Repository to execute create function.
   */
  #saveRelatedItems(items, requestId, repository, isEditing = false) {

    if (this.#arrayIsEmpty(items))
      return;
    const now = new Date().toISOString();
    if (!isEditing) {

      items.forEach(item => {
        repository.create({
          ...item,
          request_id: requestId,
          created_at: now,
          updated_at: now
        });
      });
    } else {

      items.forEach(item => {
        repository.update(item.id, {
          ...item,
          request_id: requestId,
          created_at: now,
          updated_at: now
        });
      });
    }
  }

  /**
   * check if an array is empty
   * @param {Array} array - array to evaluate
   * @returns {boolean} - true = empty, false = contains elements
   */
  #arrayIsEmpty(array) {
    return array.length === 0 ? true : false;

  }

  //EDIT REQUEST
  /**
   * Edits an existing Request and all its associated records.  
   * @param {Object} db - Database instance with transaction support.
   * @param {Object} data - a request Object to edit.
   * @returns {Object} The updated request object.
   * @throws {Error} If request or its relations are wrong.
   */
  editRequest(data) {

    const transaction = this.db.transaction((data) => {

      try {
        const requestId = data?.id;
        const request = {
          'name': data?.name,
          'description': data?.description,
          'url': data?.url,
          'method': data?.method,
          'folder_id': data?.folder_id
        }

        const date = new Date().toISOString();
        const headers = data?.headers ?? [];
        const params = data?.params ?? [];
        const body = data?.body ?? [];
        const requestRepo = this.repositories?.request ?? new RequestRepository(this.db);
        requestRepo.update(requestId, { ...request, updated_at: date });

        const relations = [
          {
            items: headers,
            repository: this.repositories?.headers ?? new HeaderRepository(this.db)
          },
          {
            items: params,
            repository: this.repositories?.params ?? new ParamRepository(this.db)
          },
          {
            items: body,
            repository: this.repositories?.body ?? new BodyRepository(this.db)
          }
        ];

        relations.forEach(({ items, repository }) => {
          this._updateRelatedItems(items, requestId, repository);
        });
        return { success: true, message: 'Request updated successfully' };
      } catch (error) {

        return { success: false, message: error.message };
      }
    });
    const result = transaction(data);
    return result;
  }

  /**
   * Updates related items for a Request.
   * @param {Object} this.db - Database instance with transaction support.
   * @param {Array} items - an array with multi object to update in this.db.
   * @param {String} requestId - id of Request to add relative tables.
   * @param {Array} params - an Array with some params to create.
   * @param {any} repository - Repository to execute create function.
   */
  _updateRelatedItems(items = [], requestId, repository) {
    const now = new Date().toISOString();
    const existingItems = repository.findByRequest(requestId);

    const incomingIdArray = items
      .filter(item => item.id)
      .map(item => item.id);

    const incomingIds = new Set(incomingIdArray);

    existingItems.forEach(existing => {
      if (!incomingIds.has(existing.id)) {
        repository.delete(existing.id);
      }
    });

    items.forEach(item => {
      if (item.id) {
        if (repository.constructor.name === 'HeaderRepository' ||
          repository.constructor.name === 'ParamRepository') {
        }
        repository.update(item.id, { ...item, updated_at: now });
      } else {
        repository.create({ ...item, request_id: requestId, created_at: now, updated_at: now });
      }
    });
  }
}