import { supabase } from '../pages/Login';

/*
 * Single entry point for every call to the Mother's Love API.
 *
 * Pages should not call fetch directly: this module attaches the Supabase
 * access token, turns FastAPI error bodies into real Error objects, and
 * reopens the login modal when the server says the session is no longer good.
 */

export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export class ApiError extends Error {
    constructor(message, status, detail) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.detail = detail;
    }
}

/*
 * FastAPI puts a string in `detail` for HTTPException, and a list of
 * {loc, msg} objects for request-validation failures. Flatten both into one
 * line so callers always have something printable.
 */
function messageFromDetail(detail, fallback) {
    if (!detail) return fallback;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
        const parts = detail
            .map((e) => (e && e.msg ? `${(e.loc || []).join('.')}: ${e.msg}` : null))
            .filter(Boolean);
        if (parts.length) return parts.join(', ');
    }
    return fallback;
}

async function request(path, { method = 'GET', body, headers = {}, signal } = {}) {
    // Sent on every request when a session exists. Public endpoints ignore it,
    // and it lets the server attribute guest-checkout orders to a signed-in user.
    const { data: { session } } = await supabase.auth.getSession();

    const finalHeaders = { ...headers };
    if (session?.access_token) {
        finalHeaders.Authorization = `Bearer ${session.access_token}`;
    }
    if (body !== undefined) {
        finalHeaders['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers: finalHeaders,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal,
    });

    if (res.status === 401) {
        // The token is missing, expired, or rejected. Prompt a fresh sign-in
        // rather than leaving the page in a half-loaded state.
        window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { view: 'login' } }));
    }

    if (!res.ok) {
        let detail;
        try {
            detail = (await res.json()).detail;
        } catch {
            // Error bodies are not always JSON (proxy timeouts, HTML error pages).
        }
        throw new ApiError(
            messageFromDetail(detail, `Request failed (${res.status})`),
            res.status,
            detail,
        );
    }

    if (res.status === 204) return null;
    return res.json();
}

export const api = {
    get: (path, options) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
    del: (path, options) => request(path, { ...options, method: 'DELETE' }),
};

export default api;
