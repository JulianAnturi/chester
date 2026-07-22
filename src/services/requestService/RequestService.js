import RequestTagRepository from '../../repositories/RequestTagRepository.js';
import RequestRepository from '../../repositories/RequestRepository.js';
import HeaderRepository from '../../repositories/HeaderRepository.js';
import ParamRepository from '../../repositories/ParamRepository.js';
import BodyRepository from '../../repositories/BodyRepository.js';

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
    repositories = null,

  ) {
    this.repositories = repositories;
  }

  //DUPLICATE REQUEST

  /**
   * Duplicates an existing request and all its associated records.
   * @param {Object} db - Database instance with transaction support.
   * @param {string|number} requestId - ID of the request to duplicate.
   * @returns {Object} The duplicated request object.
   * @throws {Error} If the original request is not found.
   */
  duplicateRequest(db, requestId) {
    const transaction = db.transaction(() => {
      // Use injected repositories if provided, otherwise create new ones
      const reqTagRepo = this.repositories?.tag ?? new RequestTagRepository(db);
      const requestRepo = this.repositories?.request ?? new RequestRepository(db);
      const headerRepo = this.repositories?.header ?? new HeaderRepository(db);
      const paramRepo = this.repositories?.param ?? new ParamRepository(db);
      const bodyRepo = this.repositories?.body ?? new BodyRepository(db);

      const duplicatedRequest = this.#copyRequest(requestRepo, requestId);
      const newRequestId = duplicatedRequest.id;

      this.#copyTags(reqTagRepo, requestId, newRequestId);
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
  testReturn(message) {
    if (message instanceof Object) {
      message = JSON.stringify(message);
    }
    return { success: true, message: message };
  }
  createRequest(db, state) {

    const transaction = db.transaction((state) => {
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
        const requestRepo = this.repositories?.request ?? new RequestRepository(db);
        const newRequest = requestRepo.create({ ...request, created_at: date, updated_at: date });
        const requestId = newRequest.id;


        const relations = [
          {
            items: headers,
            repository: this.repositories?.headers ?? new HeaderRepository(db)
          },
          {
            items: params,
            repository: this.repositories?.params ?? new ParamRepository(db)
          },
          {
            items: body,
            repository: this.repositories?.body ?? new BodyRepository(db)
          }
        ];

        relations.forEach(({ items, repository }) => {

          this.#saveRelatedItems(db, items, requestId, repository);
        });
        return { success: true, message: 'Request created successfully' };
      } catch (error) {
        throw new Error(error);

        return { success: false, message: error.message };
      }

    });
    const result = transaction(state);
    return result;


  }

  /**
   * Creates relatives tables to Request.
   * @param {Object} db - Database instance with transaction support.
   * @param {Array} items - an array with multi object to create in db.
   * @param {String} requestId - id of Request to add relative tables.
   * @param {Array} params - an Array with some params to create.
   * @param {any} repository - Repository to execute create function.
   */
  #saveRelatedItems(db, items, requestId, repository) {

    if (this.#arrayIsEmpty(items))
      return;
    const now = new Date().toISOString();

    items.forEach(item => {
      repository.create({
        ...item,
        request_id: requestId,
        created_at: now,
        updated_at: now
      });
    });


  }
  /**
   * check if an array is empty
   * @param {Array} array - array to evaluate
   * @returns {boolean} - true = empty, false = contains elements
   */
  #arrayIsEmpty(array) {
    return array.length === 0 ? true : false;
  }
}