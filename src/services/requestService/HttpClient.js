import axios from 'axios';
import EnvironmentService from '../EnvironmentService.js';

export default class HttpClient {
  constructor(httpClient = axios, db = null, environmentService = new EnvironmentService()) {
    this.httpClient = httpClient;
    this.db = db;
    this.envService = environmentService;
  }

  async makeRequest(state) {
    const urlResult = this._validateUrl(state.url);
    if (!urlResult.ok) return urlResult;

    let resolvedUrl;
    try {
      resolvedUrl = this.envService.resolveVariables(this.db, urlResult.url);
    } catch (err) {
      return { ok: false, error: err.message };
    }

    const headersResult = this._parseHeaders(state.headers);
    if (!headersResult.ok) return headersResult;
    const bodyResult = this._parseBody(state.body, state.method);
    if (!bodyResult.ok) return bodyResult;
    const config = this._buildConfig({
      method: state.method,
      url: resolvedUrl,
      headers: headersResult.headers,
      data: bodyResult.data,
    });
    return this._executeRequest(config);
  }

  _validateUrl(url) {
    const fail = { ok: false, error: 'URL cannot be empty!' };
    if (url === null) return fail;
    const trimmed = url.trim();
    if (!trimmed) return fail;
    return { ok: true, url: trimmed };
  }

  _parseHeaders(headersStr) {
    const trimmed = headersStr.trim();
    if (!trimmed) return { ok: true, headers: {} };
    try {
      return { ok: true, headers: JSON.parse(trimmed) };
    } catch {
      return { ok: false, error: 'Invalid JSON in headers' };
    }
  }

  _parseBody(bodyStr, method) {
    if (method.toUpperCase() === 'GET') return { ok: true, data: undefined };
    const trimmed = bodyStr.trim();
    if (!trimmed) return { ok: true, data: {} };
    try {
      return { ok: true, data: JSON.parse(trimmed) };
    } catch {
      return { ok: false, error: 'Invalid JSON in body' };
    }
  }

  _buildConfig({ method, url, headers, data }) {
    const config = {
      method,
      url,
      timeout: 15000,
      validateStatus: () => true,
      headers,
    };
    if (data !== undefined) config.data = data;
    return config;
  }

  async _executeRequest(config) {
    const start = Date.now();
    try {
      const res = await this.httpClient(config);
      return {
        ok: true,
        status: res.status,
        statusText: res.statusText,
        data: res.data,
        time: Date.now() - start,
      };
    } catch (err) {
      return { ok: false, error: err.message || 'Unknown network error' };
    }
  }
}