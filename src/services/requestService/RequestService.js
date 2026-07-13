import RequestTagRepository from '../../repositories/RequestTagRepository.js';
import RequestRepository from '../../repositories/RequestRepository.js';
import HeaderRepository from '../../repositories/HeaderRepository.js';
import ParamRepository from '../../repositories/ParamRepository.js';
import BodyRepository from '../../repositories/BodyRepository.js';
import HttpClient from './HttpClient.js';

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
    httpClient

  ) {
    this.repositories = repositories;
    this.httpClient = HttpClient;
  }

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
}