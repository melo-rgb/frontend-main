import { persistFacebookTrackingData } from '@/lib/facebookTracking';

export const API_BASE = '/api';
const DEFAULT_FETCH_TIMEOUT_MS = 15000;

export const getAuthToken = () => localStorage.getItem('token');
export const setAuthToken = (token: string) => localStorage.setItem('token', token);
export const removeAuthToken = () => localStorage.removeItem('token');
export const getRefreshToken = () => localStorage.getItem('refreshToken');
export const setRefreshToken = (token: string) => localStorage.setItem('refreshToken', token);

export const getUserAvatar = () =>
    localStorage.getItem('avatarUrl') ||
    localStorage.getItem('avatar') ||
    localStorage.getItem('userAvatar');
export const setUserAvatar = (url: string) => localStorage.setItem('avatarUrl', url);

export const getUserNickname = () =>
    localStorage.getItem('nickname') ||
    localStorage.getItem('userName') ||
    localStorage.getItem('username');
export const setUserNickname = (name: string) => localStorage.setItem('nickname', name);

export const setPostLoginRedirect = (path: string) => {
    if (!path || path === '/login' || path === '#/login') return;
    localStorage.setItem('postLoginRedirect', path);
};
export const consumePostLoginRedirect = () => {
    const value = localStorage.getItem('postLoginRedirect');
    if (value) localStorage.removeItem('postLoginRedirect');
    return value;
};
export const redirectToLogin = () => {
    const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    persistFacebookTrackingData(window.location.href);
    const existing = localStorage.getItem('postLoginRedirect');
    if (!existing) {
        setPostLoginRedirect(currentPath);
    }
    const encoded = encodeURIComponent(currentPath);
    window.location.href = `/login?redirect=${encoded}`;
};

interface FetchOptions extends RequestInit {
    token?: string;
}

async function fetchWithTimeout(input: string, init: RequestInit, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS) {
    const controller = new AbortController();
    const externalSignal = init.signal;
    let didExternalAbort = false;

    const onExternalAbort = () => {
        didExternalAbort = true;
        controller.abort();
    };

    if (externalSignal) {
        if (externalSignal.aborted) {
            didExternalAbort = true;
            controller.abort();
        } else {
            externalSignal.addEventListener('abort', onExternalAbort, { once: true });
        }
    }

    const timeoutId = window.setTimeout(() => {
        controller.abort();
    }, timeoutMs);

    try {
        return await fetch(input, {
            ...init,
            signal: controller.signal,
        });
    } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError' && !didExternalAbort) {
            throw new Error(JSON.stringify({ code: 'TIMEOUT', message: `Request timeout after ${timeoutMs}ms` }));
        }
        throw error;
    } finally {
        window.clearTimeout(timeoutId);
        if (externalSignal) {
            externalSignal.removeEventListener('abort', onExternalAbort);
        }
    }
}

export type ApiErrorInfo = {
    code?: string;
    message?: string;
};

export function parseApiError(error: unknown): ApiErrorInfo {
    if (!(error instanceof Error) || !error.message) return {};
    try {
        const parsed = JSON.parse(error.message);
        return {
            code: parsed?.code != null ? String(parsed.code) : undefined,
            message: typeof parsed?.message === 'string' ? parsed.message : undefined,
        };
    } catch {
        return {
            message: error.message,
        };
    }
}

async function refreshAccessToken(): Promise<string | null> {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;

    try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
        });
        const text = await res.text();
        const json = text ? JSON.parse(text) : null;
        const ok = json && (json.code === 0 || json.code === '0');
        if (!ok || !json.data) return null;

        if (json.data.accessToken) setAuthToken(json.data.accessToken);
        if (json.data.refreshToken) setRefreshToken(json.data.refreshToken);
        if (json.data.headPhotoUrl) setUserAvatar(json.data.headPhotoUrl);

        return json.data.accessToken || null;
    } catch {
        return null;
    }
}

export async function apiFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const headers = new Headers(options.headers);
    const token = getAuthToken();

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await fetchWithTimeout(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        if (response.status === 401) {
            removeAuthToken();
            redirectToLogin();
        }
        if (response.status === 403) {
            const newToken = await refreshAccessToken();
            if (newToken) {
                const retryHeaders = new Headers(options.headers);
                retryHeaders.set('Authorization', `Bearer ${newToken}`);
                if (!retryHeaders.has('Content-Type') && !(options.body instanceof FormData)) {
                    retryHeaders.set('Content-Type', 'application/json');
                }
                const retryRes = await fetchWithTimeout(`${API_BASE}${endpoint}`, {
                    ...options,
                    headers: retryHeaders,
                });
                if (retryRes.ok) {
                    const retryText = await retryRes.text();
                    return retryText ? JSON.parse(retryText) : ({} as T);
                }
            }
            redirectToLogin();
        }
        const errorBody = await response.text();
        throw new Error(errorBody || `HTTP Error ${response.status}`);
    }

    // Handle empty responses
    const text = await response.text();
    return text ? JSON.parse(text) : ({} as T);
}
