import { describe, it, before, after, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import MakeRequest from '../../../src/services/requestService/MakeRequestService.js';

describe('MakeRequest', () => {
  let mockHttpClient;
  let makeRequest;

  before(() => {
    mockHttpClient = mock.fn();
    makeRequest = new MakeRequest(mockHttpClient);
  });

  after(() => {
    mock.reset();
  });

  // Reset mock calls and set a default implementation before each test
  beforeEach(() => {
    mockHttpClient.mock.resetCalls();
    // Default implementation: throw an error to catch unexpected calls
    mockHttpClient.mock.mockImplementation(async () => {
      throw new Error('Unexpected client call');
    });
  });

  // Helper to set a specific implementation for the mock client
  function mockClient(implementation) {
    mockHttpClient.mock.resetCalls();
    mockHttpClient.mock.mockImplementation(implementation);
  }

  describe('URL validation', () => {
    it('should return error if URL is empty', async () => {
      const state = { url: '   ', method: 'GET', headers: '', body: '' };
      const result = await makeRequest.makeRequest(state);
      assert.deepStrictEqual(result, {
        ok: false,
        error: 'URL cannot be empty!',
      });
      assert.strictEqual(mockHttpClient.mock.calls.length, 0);
    });

    it('should accept URL with trimmed spaces', async () => {
      mockClient(async () => ({
        status: 200,
        statusText: 'OK',
        data: {},
      }));

      const state = { url: '  https://api.example.com  ', method: 'GET', headers: '', body: '' };
      const result = await makeRequest.makeRequest(state);
      assert.ok(result.ok);
      assert.strictEqual(result.status, 200);
      const callArgs = mockHttpClient.mock.calls[0].arguments[0];
      assert.strictEqual(callArgs.url, 'https://api.example.com');
    });
  });

  describe('Headers parsing', () => {
    it('should return error if headers are not valid JSON', async () => {
      const state = { url: 'https://api.test', method: 'GET', headers: '{invalid}', body: '' };
      const result = await makeRequest.makeRequest(state);
      assert.deepStrictEqual(result, {
        ok: false,
        error: 'Invalid JSON in headers',
      });
      assert.strictEqual(mockHttpClient.mock.calls.length, 0);
    });

    it('should parse headers correctly', async () => {
      mockClient(async (config) => ({
        status: 200,
        statusText: 'OK',
        data: {},
      }));

      const state = {
        url: 'https://api.test',
        method: 'GET',
        headers: '{"Authorization":"Bearer token"}',
        body: '',
      };
      await makeRequest.makeRequest(state);
      const callArgs = mockHttpClient.mock.calls[0].arguments[0];
      assert.deepStrictEqual(callArgs.headers, { Authorization: 'Bearer token' });
    });

    it('should send empty headers if header field is empty', async () => {
      mockClient(async (config) => ({
        status: 200,
        statusText: 'OK',
        data: {},
      }));

      const state = { url: 'https://api.test', method: 'GET', headers: '   ', body: '' };
      await makeRequest.makeRequest(state);
      const callArgs = mockHttpClient.mock.calls[0].arguments[0];
      assert.deepStrictEqual(callArgs.headers, {});
    });
  });

  describe('Body parsing', () => {
    it('should return error if body is not valid JSON (and method is not GET)', async () => {
      const state = { url: 'https://api.test', method: 'POST', headers: '', body: '{bad}' };
      const result = await makeRequest.makeRequest(state);
      assert.deepStrictEqual(result, {
        ok: false,
        error: 'Invalid JSON in body',
      });
      assert.strictEqual(mockHttpClient.mock.calls.length, 0);
    });

    it('should ignore body if method is GET', async () => {
      mockClient(async (config) => ({
        status: 200,
        statusText: 'OK',
        data: {},
      }));

      const state = { url: 'https://api.test', method: 'GET', headers: '', body: '{"key":"value"}' };
      await makeRequest.makeRequest(state);
      const callArgs = mockHttpClient.mock.calls[0].arguments[0];
      assert.strictEqual(callArgs.data, undefined);
    });

    it('should send parsed body for non-GET methods', async () => {
      mockClient(async (config) => ({
        status: 201,
        statusText: 'Created',
        data: { id: 1 },
      }));

      const state = { url: 'https://api.test', method: 'POST', headers: '', body: '{"name":"test"}' };
      await makeRequest.makeRequest(state);
      const callArgs = mockHttpClient.mock.calls[0].arguments[0];
      assert.deepStrictEqual(callArgs.data, { name: 'test' });
    });

    it('should send empty object {} if body field is empty in POST', async () => {
      mockClient(async (config) => ({
        status: 200,
        statusText: 'OK',
        data: {},
      }));

      const state = { url: 'https://api.test', method: 'POST', headers: '', body: '' };
      await makeRequest.makeRequest(state);
      const callArgs = mockHttpClient.mock.calls[0].arguments[0];
      assert.deepStrictEqual(callArgs.data, {});
    });
  });

  describe('Request execution', () => {
    it('should return success with status, data and time', async () => {
      const fakeResponse = {
        status: 200,
        statusText: 'OK',
        data: { success: true },
      };
      mockClient(async () => fakeResponse);

      const state = { url: 'https://api.test', method: 'GET', headers: '', body: '' };
      const result = await makeRequest.makeRequest(state);
      assert.ok(result.ok);
      assert.strictEqual(result.status, 200);
      assert.strictEqual(result.statusText, 'OK');
      assert.deepStrictEqual(result.data, { success: true });
      assert.ok(typeof result.time === 'number');
    });

    it('should handle network errors (httpClient rejects)', async () => {
      mockClient(async () => { throw new Error('Network Error'); });

      const state = { url: 'https://api.test', method: 'GET', headers: '', body: '' };
      const result = await makeRequest.makeRequest(state);
      assert.deepStrictEqual(result, {
        ok: false,
        error: 'Network Error',
      });
    });

    it('should handle timeout and other errors', async () => {
      mockClient(async () => { throw new Error('timeout of 15000ms exceeded'); });

      const state = { url: 'https://api.test', method: 'GET', headers: '', body: '' };
      const result = await makeRequest.makeRequest(state);
      assert.strictEqual(result.ok, false);
      assert.strictEqual(result.error, 'timeout of 15000ms exceeded');
    });
  });

  describe('Axios configuration', () => {
    it('should include validateStatus that always returns true', async () => {
      let validateStatusFn = null;
      mockClient(async (config) => {
        validateStatusFn = config.validateStatus;
        return { status: 404, statusText: 'Not Found', data: {} };
      });

      const state = { url: 'https://api.test', method: 'GET', headers: '', body: '' };
      const result = await makeRequest.makeRequest(state);
      assert.strictEqual(result.status, 404);
      assert.ok(result.ok);
      assert.strictEqual(validateStatusFn(), true);
    });

    it('should set timeout to 15000ms', async () => {
      let capturedConfig = null;
      mockClient(async (config) => {
        capturedConfig = config;
        return { status: 200, statusText: 'OK', data: {} };
      });

      const state = { url: 'https://api.test', method: 'GET', headers: '', body: '' };
      await makeRequest.makeRequest(state);
      assert.strictEqual(capturedConfig.timeout, 15000);
    });
  });
});