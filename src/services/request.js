import axios from 'Axios';

export async function makeRequest(state) {
    if (!state.url.trim()) {
        return {
            ok: false,
            error: 'URL cannot be empty!'
        }
    }

    const config = {
        method: state.method,
        url: state.url.trim(),
        timeout: 15000,
        validateStatus: () => true
    }
    try {
        if (state.headers.trim()) {
            config.headers = JSON.parse(state.headers)
        }
    } catch (e) {
        return {
            ok: false,
            error: 'Invalid JSON in headers'
        }
    }
    try {
        if (state.method !== 'GET') config.data = state.body ? JSON.parse(state.body) : {}

    } catch (e) {
        return {
            ok: false,
            error: 'Invalid JSON in body'
        }
    }
    const start = Date.now()
    try {
        const res = await axios(config)
        const time = Date.now() - start

        return {
            ok: true,
            status: res.status,
            statusText: res.statusText,
            data: res.data,
            time
        }
    } catch (e) {
        return {
            ok: false,
            error: e.mesage
        }
    }
}