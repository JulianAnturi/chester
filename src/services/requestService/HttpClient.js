import axios from 'axios';
import EnvironmentService from '../EnvironmentService.js';

export default class HttpClient {
  constructor(db = null) {
    this.httpClient = axios;
    this.db = db;
    this.envService = new EnvironmentService();
  }

  async makeRequest(state) {

    const urlResult =
      this._validateUrl(state.url);

    if (!urlResult.ok)
      return urlResult;

    let resolvedUrl;

    try {

      resolvedUrl =
        this.envService.resolveVariables(
          this.db,
          urlResult.url
        );

    } catch (err) {

      return {
        ok: false,
        error: err.message
      };
    }

    const headersResult =
      this._parseHeaders(state.headers);

    if (!headersResult.ok)
      return headersResult;

    const paramsResult =
      this._parseParams(state.params);

    if (!paramsResult.ok)
      return paramsResult;

    const bodyResult =
      this._parseBody(
        state.body,
        state.method
      );

    if (!bodyResult.ok)
      return bodyResult;

    const config =
      this._buildConfig({
        method: state.method,
        url: resolvedUrl,
        headers: headersResult.headers,
        params: paramsResult.params,
        data: bodyResult.data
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

  _parseHeaders(headers = []) {

    if (!Array.isArray(headers) || headers.length === 0) {
      return {
        ok: true,
        headers: {}
      };
    }

    try {

      const parsedHeaders = Object.fromEntries(
        headers.map(header => [
          header.key,
          header.value
        ])
      );

      return {
        ok: true,
        headers: parsedHeaders
      };

    } catch (error) {

      return {
        ok: false,
        error: `Invalid headers: ${error.message}`
      };
    }
  }

  _parseBody(body = [], method = 'GET') {

    const normalizedMethod =
      String(method || 'GET').toUpperCase();

    if (normalizedMethod === 'GET') {
      return {
        ok: true,
        data: undefined
      };
    }

    if (!Array.isArray(body) || body.length === 0) {
      return {
        ok: true,
        data: undefined
      };
    }

    try {

      const data = Object.fromEntries(
        body.map(item => [
          item.key,
          item.value
        ])
      );

      return {
        ok: true,
        data
      };

    } catch (error) {

      return {
        ok: false,
        error: `Invalid body: ${error.message}`
      };
    }
  }

  _parseParams(params = []) {

    if (!Array.isArray(params) || params.length === 0) {
      return {
        ok: true,
        params: {}
      };
    }

    try {

      const parsedParams = Object.fromEntries(
        params.map(param => [
          param.key,
          param.value
        ])
      );

      return {
        ok: true,
        params: parsedParams
      };

    } catch (error) {

      return {
        ok: false,
        error: `Invalid params: ${error.message}`
      };
    }
  }

  _buildConfig({ method, url, headers, data, params }) {
    const config = {
      method,
      url,
      timeout: 15000,
      validateStatus: () => true,
      headers,
      params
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