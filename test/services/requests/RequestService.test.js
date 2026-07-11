import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { RequestService } from '../../../src/services/requestService/RequestService.js';

describe('RequestService', () => {
  const originalRequestId = 123;
  const newRequestId = 456;
  const originalRequest = {
    id: originalRequestId,
    name: 'Original Request',
    method: 'GET',
    url: 'https://api.example.com',
    created_at: '2025-01-01T00:00:00.000Z',
    updated_at: '2025-01-01T00:00:00.000Z',
  };
  const headers = [{ id: 1, request_id: originalRequestId, key: 'Content-Type', value: 'application/json' }];
  const params = [{ id: 2, request_id: originalRequestId, key: 'page', value: '1' }];
  const bodies = [{ id: 3, request_id: originalRequestId, data: '{"foo":"bar"}' }];
  const tags = [
    { request_id: originalRequestId, tag_id: 10 },
    { request_id: originalRequestId, tag_id: 20 },
  ];

  let dbMock;
  let transactionFactoryMock; // db.transaction mock
  let transactionFnMock; // the function returned by db.transaction
  let mockRequestRepo, mockHeaderRepo, mockParamRepo, mockBodyRepo, mockReqTagRepo;

  beforeEach(() => {
    mock.reset();

    // Create mock repositories
    mockRequestRepo = {
      findById: mock.fn((id) => (id === originalRequestId ? originalRequest : null)),
      create: mock.fn((data) => ({ id: newRequestId, ...data })),
    };
    mockHeaderRepo = {
      findByRequest: mock.fn((id) => (id === originalRequestId ? headers : [])),
      create: mock.fn((data) => data),
    };
    mockParamRepo = {
      findByRequest: mock.fn((id) => (id === originalRequestId ? params : [])),
      create: mock.fn((data) => data),
    };
    mockBodyRepo = {
      findByRequest: mock.fn((id) => (id === originalRequestId ? bodies : [])),
      create: mock.fn((data) => data),
    };
    mockReqTagRepo = {
      findByRequest: mock.fn((id) => (id === originalRequestId ? tags : [])),
      create: mock.fn((data) => data),
    };

    // Mock db.transaction to return a function that executes the callback
    transactionFnMock = mock.fn();
    transactionFactoryMock = mock.fn((callback) => {
      transactionFnMock.mock.resetCalls();
      transactionFnMock.mock.mockImplementation(() => {
        return callback();
      });
      return transactionFnMock;
    });

    dbMock = {
      transaction: transactionFactoryMock,
    };
  });

  afterEach(() => {
    mock.reset();
  });

  it('should duplicate a request and all associated records', async () => {
    const service = new RequestService({
      request: mockRequestRepo,
      header: mockHeaderRepo,
      param: mockParamRepo,
      body: mockBodyRepo,
      tag: mockReqTagRepo,
    });

    const result = await service.duplicateRequest(dbMock, originalRequestId);

    // Verify main request duplication
    assert.strictEqual(result.id, newRequestId);
    assert.strictEqual(result.name, 'Original Request copy');
    assert.ok(result.created_at);
    assert.ok(result.updated_at);

    // Verify repository calls
    assert.strictEqual(mockRequestRepo.findById.mock.calls.length, 1);
    assert.strictEqual(mockRequestRepo.create.mock.calls.length, 1);
    const createdRequest = mockRequestRepo.create.mock.calls[0].arguments[0];
    assert.strictEqual(createdRequest.name, 'Original Request copy');

    // Headers copied
    assert.strictEqual(mockHeaderRepo.findByRequest.mock.calls.length, 1);
    assert.strictEqual(mockHeaderRepo.create.mock.calls.length, headers.length);

    // Params copied
    assert.strictEqual(mockParamRepo.findByRequest.mock.calls.length, 1);
    assert.strictEqual(mockParamRepo.create.mock.calls.length, params.length);

    // Body copied
    assert.strictEqual(mockBodyRepo.findByRequest.mock.calls.length, 1);
    assert.strictEqual(mockBodyRepo.create.mock.calls.length, bodies.length);

    // Tags copied
    assert.strictEqual(mockReqTagRepo.findByRequest.mock.calls.length, 1);
    assert.strictEqual(mockReqTagRepo.create.mock.calls.length, tags.length);

    // Transaction called
    assert.strictEqual(transactionFactoryMock.mock.calls.length, 1);
    assert.strictEqual(transactionFnMock.mock.calls.length, 1);
  });

  it('should throw an error if the original request is not found', async () => {
    mockRequestRepo.findById.mock.mockImplementation(() => null);

    const service = new RequestService({
      request: mockRequestRepo,
      header: mockHeaderRepo,
      param: mockParamRepo,
      body: mockBodyRepo,
      tag: mockReqTagRepo,
    });

    await assert.rejects(
      async () => {
        await service.duplicateRequest(dbMock, 999);
      },
      {
        message: 'Request 999 not found',
      }
    );

    // Transaction was started but threw inside
    assert.strictEqual(transactionFactoryMock.mock.calls.length, 1);
    assert.strictEqual(transactionFnMock.mock.calls.length, 1);
    // No records created
    assert.strictEqual(mockRequestRepo.create.mock.calls.length, 0);
    assert.strictEqual(mockHeaderRepo.create.mock.calls.length, 0);
    assert.strictEqual(mockParamRepo.create.mock.calls.length, 0);
    assert.strictEqual(mockBodyRepo.create.mock.calls.length, 0);
    assert.strictEqual(mockReqTagRepo.create.mock.calls.length, 0);
  });

  it('should handle empty associated records (headers, params, body, tags)', async () => {
    mockHeaderRepo.findByRequest.mock.mockImplementation(() => []);
    mockParamRepo.findByRequest.mock.mockImplementation(() => []);
    mockBodyRepo.findByRequest.mock.mockImplementation(() => []);
    mockReqTagRepo.findByRequest.mock.mockImplementation(() => []);

    const service = new RequestService({
      request: mockRequestRepo,
      header: mockHeaderRepo,
      param: mockParamRepo,
      body: mockBodyRepo,
      tag: mockReqTagRepo,
    });

    const result = await service.duplicateRequest(dbMock, originalRequestId);
    assert.strictEqual(result.id, newRequestId);
    assert.strictEqual(result.name, 'Original Request copy');

    // No extra records created
    assert.strictEqual(mockHeaderRepo.create.mock.calls.length, 0);
    assert.strictEqual(mockParamRepo.create.mock.calls.length, 0);
    assert.strictEqual(mockBodyRepo.create.mock.calls.length, 0);
    assert.strictEqual(mockReqTagRepo.create.mock.calls.length, 0);
  });
});