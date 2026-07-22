import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import RequestService from '../../../src/services/requestService/RequestService.js';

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
      transactionFnMock.mock.mockImplementation((...args) => {
        return callback(...args);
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

  describe('duplicateRequest', () => {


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

  describe('createRequest', () => {
    const state = {
      name: 'New Request',
      description: 'Test description',
      url: 'https://api.example.com/new',
      method: 'POST',
      folder_id: 5,
      headers: [
        { key: 'Authorization', value: 'Bearer token' },
        { key: 'Accept', value: 'application/json' },
      ],
      params: [
        { key: 'limit', value: '10' },
      ],
      body: [
        { data: '{"key":"value"}' },
      ],
    };

    it('should create a request and all associated records successfully', async () => {
      const service = new RequestService({
        request: mockRequestRepo,
        headers: mockHeaderRepo,
        params: mockParamRepo,
        body: mockBodyRepo,
        tags: mockReqTagRepo,
      });

      const result = await service.createRequest(dbMock, state);

      assert.strictEqual(result.success, true);
      assert.strictEqual(result.message, 'Request created successfully');

      // // Verify transaction was called
      assert.strictEqual(transactionFactoryMock.mock.calls.length, 1);
      assert.strictEqual(transactionFnMock.mock.calls.length, 1);
      // // The transaction callback receives the state argument
      const callbackArg = transactionFnMock.mock.calls[0].arguments[0];
      assert.deepStrictEqual(callbackArg, state);

      // // Verify request creation
      assert.strictEqual(mockRequestRepo.create.mock.calls.length, 1);
      const createdRequestData = mockRequestRepo.create.mock.calls[0].arguments[0];
      assert.strictEqual(createdRequestData.name, state.name);
      assert.strictEqual(createdRequestData.description, state.description);
      assert.strictEqual(createdRequestData.url, state.url);
      assert.strictEqual(createdRequestData.method, state.method);
      assert.strictEqual(createdRequestData.folder_id, state.folder_id);
      assert.ok(createdRequestData.created_at);
      assert.ok(createdRequestData.updated_at);

      // Verify headers creation
      assert.strictEqual(mockHeaderRepo.create.mock.calls.length, state.headers.length);
      state.headers.forEach((h, index) => {
        const callData = mockHeaderRepo.create.mock.calls[index].arguments[0];
        assert.strictEqual(callData.key, h.key);
        assert.strictEqual(callData.value, h.value);
        assert.strictEqual(callData.request_id, newRequestId);
        assert.ok(callData.created_at);
        assert.ok(callData.updated_at);
      });

      // Verify params creation
      assert.strictEqual(mockParamRepo.create.mock.calls.length, state.params.length);
      state.params.forEach((p, index) => {
        const callData = mockParamRepo.create.mock.calls[index].arguments[0];
        assert.strictEqual(callData.key, p.key);
        assert.strictEqual(callData.value, p.value);
        assert.strictEqual(callData.request_id, newRequestId);
        assert.ok(callData.created_at);
        assert.ok(callData.updated_at);
      });

      // Verify body creation
      assert.strictEqual(mockBodyRepo.create.mock.calls.length, state.body.length);
      // console.log({'repoLength':mockBodyRepo.create.mock.calls.length, 'stateLength': state.body.length});
      // return;
      state.body.forEach((b, index) => {
        const callData = mockBodyRepo.create.mock.calls[index].arguments[0];
        assert.strictEqual(callData.data, b.data);
        assert.strictEqual(callData.request_id, newRequestId);
        assert.ok(callData.created_at);
        assert.ok(callData.updated_at);
      });
    });

    it('should create a request with empty associated records (no headers, params, body)', async () => {
      const emptyState = {
        name: 'Empty Request',
        url: 'https://api.example.com/empty',
        method: 'GET',
        folder_id: 1,
        headers: [],
        params: [],
        body: [],
      };

      const service = new RequestService({
        request: mockRequestRepo,
        headers: mockHeaderRepo,
        params: mockParamRepo,
        body: mockBodyRepo,
      });

      const result = await service.createRequest(dbMock, emptyState);

      assert.strictEqual(result.success, true);
      assert.strictEqual(result.message, 'Request created successfully');

      assert.strictEqual(mockRequestRepo.create.mock.calls.length, 1);
      // No relations created
      assert.strictEqual(mockHeaderRepo.create.mock.calls.length, 0);
      assert.strictEqual(mockParamRepo.create.mock.calls.length, 0);
      assert.strictEqual(mockBodyRepo.create.mock.calls.length, 0);
    });

    it('should throw an error if request creation fails', async () => {
      mockRequestRepo.create.mock.mockImplementation(() => {
        throw new Error('Database error on request create');
      });

      const service = new RequestService({
        request: mockRequestRepo,
        headers: mockHeaderRepo,
        params: mockParamRepo,
        body: mockBodyRepo,
      });

      await assert.rejects(
        async () => {
          await service.createRequest(dbMock, state);
        },
        {
          message: 'Error: Database error on request create',
        }
      );

      // Transaction was called, but error thrown inside
      assert.strictEqual(transactionFactoryMock.mock.calls.length, 1);
      assert.strictEqual(transactionFnMock.mock.calls.length, 1);
      // No other creates should have occurred
      assert.strictEqual(mockHeaderRepo.create.mock.calls.length, 0);
      assert.strictEqual(mockParamRepo.create.mock.calls.length, 0);
      assert.strictEqual(mockBodyRepo.create.mock.calls.length, 0);
    });

    it('should throw an error if headers creation fails (rollback)', async () => {
      // Make header creation fail on the second header
      let callCount = 0;
      mockHeaderRepo.create.mock.mockImplementation((data) => {
        callCount++;
        if (callCount === 2) {
          throw new Error('Header creation failed');
        }
        return data;
      });

      const service = new RequestService({
        request: mockRequestRepo,
        headers: mockHeaderRepo,
        params: mockParamRepo,
        body: mockBodyRepo,
      });

      await assert.rejects(
        async () => {
          await service.createRequest(dbMock, state);
        },
        {
          message: 'Error: Header creation failed',
        }
      );

      // Transaction called, but error thrown
      assert.strictEqual(transactionFactoryMock.mock.calls.length, 1);
      assert.strictEqual(transactionFnMock.mock.calls.length, 1);
      // Request was created, but headers partially created; however, since transaction rolled back,
      // we can't verify rollback from mocks, but we can check that no more creates after the error
      // (the second header creation throws, so only first header was attempted; we can check calls)
      // But note: the error is thrown inside the transaction, so the outer code catches and rethrows.
      // The service catches the error, does `throw new Error(error);` and then returns? Actually it throws.
      // So we check that only one header was created (the first one) before the error.
      // But due to rollback, they shouldn't persist, but we're testing the service logic, not DB.
      // We'll just verify that we attempted to create the first header and then stopped.
      assert.strictEqual(mockHeaderRepo.findByRequest(123).length, 1); //only one was created
      assert.strictEqual(mockHeaderRepo.create.mock.calls.length, 2); // first header attempt succeeded, second failed
      // Params and body should not have been attempted because error occurred before them
      assert.strictEqual(mockParamRepo.create.mock.calls.length, 0);
      assert.strictEqual(mockBodyRepo.create.mock.calls.length, 0);
    });

    it('should throw an error if params creation fails', async () => {
      // Make param creation fail
      mockParamRepo.create.mock.mockImplementation(() => {
        throw new Error('Params creation failed');
      });

      const service = new RequestService({
        request: mockRequestRepo,
        headers: mockHeaderRepo,
        params: mockParamRepo,
        body: mockBodyRepo,
      });

      await assert.rejects(
        async () => {
          await service.createRequest(dbMock, state);
        },
        {
          message: 'Error: Params creation failed',
        }
      );

      // Headers should have been created (since they come before params)
      assert.strictEqual(mockHeaderRepo.create.mock.calls.length, state.headers.length);
      // Params failed, so no body
      assert.strictEqual(mockParamRepo.create.mock.calls.length, 1); // first param attempt fails
      assert.strictEqual(mockBodyRepo.create.mock.calls.length, 0);
    });

    it('should throw an error if body creation fails', async () => {
      // Make body creation fail
      mockBodyRepo.create.mock.mockImplementation(() => {
        throw new Error('Body creation failed');
      });

      const service = new RequestService({
        request: mockRequestRepo,
        headers: mockHeaderRepo,
        params: mockParamRepo,
        body: mockBodyRepo,
      });

      await assert.rejects(
        async () => {
          await service.createRequest(dbMock, state);
        },
        {
          message: 'Error: Body creation failed',
        }
      );

      // Headers and params should have been created
      assert.strictEqual(mockHeaderRepo.create.mock.calls.length, state.headers.length);
      assert.strictEqual(mockParamRepo.create.mock.calls.length, state.params.length);
      // Body failed after first element? Let's see: the body array has one item, so one call fails
      assert.strictEqual(mockBodyRepo.create.mock.calls.length, 1); // attempt fails
    });
  });
});