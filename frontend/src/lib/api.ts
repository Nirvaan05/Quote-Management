import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Token storage
let accessToken: string | null = null;

export const setToken = (token: string) => {
    accessToken = token;
    if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', token);
    }
};

export const getToken = (): string | null => {
    if (accessToken) return accessToken;
    if (typeof window !== 'undefined') {
        accessToken = localStorage.getItem('access_token');
    }
    return accessToken;
};

export const clearToken = () => {
    accessToken = null;
    if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
    }
};

// API helpers
async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
    const token = getToken();
    console.log('[fetchWithAuth] URL:', url, 'Token:', token ? token.substring(0, 20) + '...' : 'null');

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${url}`, {
        ...options,
        headers,
        credentials: 'include',
    });

    console.log('[fetchWithAuth] Response status:', response.status);

    // Try to refresh token if unauthorized
    if (response.status === 401 && !url.includes('/auth/')) {
        console.log('[fetchWithAuth] Attempting token refresh...');
        const refreshed = await refreshToken();
        if (refreshed) {
            const newToken = getToken();
            console.log('[fetchWithAuth] New token after refresh:', newToken ? newToken.substring(0, 20) + '...' : 'null');
            (headers as Record<string, string>)['Authorization'] = `Bearer ${newToken}`;
            return fetch(`${API_URL}${url}`, {
                ...options,
                headers,
                credentials: 'include',
            });
        }
    }

    return response;
}

// Auth API
export const authAPI = {
    async register(data: { username: string; email: string; password: string; role: string }) {
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await response.json();
        console.log('[register] Response:', result);
        if (!response.ok) throw new Error(result.detail || 'Registration failed');
        console.log('[register] Setting token:', result.access_token?.substring(0, 20) + '...');
        setToken(result.access_token);
        console.log('[register] Token after set:', getToken()?.substring(0, 20) + '...');
        return result;
    },

    async login(data: { username: string; password: string; remember_me: boolean }) {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(data),
        });
        const result = await response.json();
        console.log('[login] Response:', result);
        if (!response.ok) throw new Error(result.detail || 'Login failed');
        console.log('[login] Setting token:', result.access_token?.substring(0, 20) + '...');
        setToken(result.access_token);
        console.log('[login] Token after set:', getToken()?.substring(0, 20) + '...');
        return result;
    },

    async logout() {
        await fetchWithAuth('/api/auth/logout', { method: 'POST' });
        clearToken();
    },

    async getMe() {
        const response = await fetchWithAuth('/api/auth/me');
        if (!response.ok) throw new Error('Not authenticated');
        return response.json();
    },
};

async function refreshToken(): Promise<boolean> {
    try {
        const response = await fetch(`${API_URL}/api/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
        });
        if (response.ok) {
            const result = await response.json();
            setToken(result.access_token);
            return true;
        }
    } catch (e) {
        console.error('Token refresh failed:', e);
    }
    return false;
}

// Quotes API
export const quotesAPI = {
    async getApproved() {
        const response = await fetch(`${API_URL}/api/quotes/approved`);
        return response.json();
    },

    async getAll(status?: string) {
        const url = status ? `/api/quotes?status=${status}` : '/api/quotes';
        const response = await fetchWithAuth(url);
        return response.json();
    },

    async getById(id: number) {
        const response = await fetchWithAuth(`/api/quotes/${id}`);
        return response.json();
    },

    async update(id: number, data: { content?: string; author_name?: string; tags?: string }) {
        const response = await fetchWithAuth(`/api/quotes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'Update failed');
        return result;
    },

    async delete(id: number) {
        const response = await fetchWithAuth(`/api/quotes/${id}`, {
            method: 'DELETE',
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'Delete failed');
        return result;
    },

    async approve(id: number) {
        const response = await fetchWithAuth(`/api/quotes/${id}/approve`, {
            method: 'POST',
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'Approve failed');
        return result;
    },

    async reject(id: number) {
        const response = await fetchWithAuth(`/api/quotes/${id}/reject`, {
            method: 'POST',
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'Reject failed');
        return result;
    },
};

// Images API
export const imagesAPI = {
    async upload(quoteId: number, files: File[]) {
        const token = getToken();
        const formData = new FormData();
        files.forEach((file) => {
            formData.append('files', file);
        });

        const response = await fetch(`${API_URL}/api/quotes/${quoteId}/images`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'Upload failed');
        return result;
    },

    async getAll(quoteId: number) {
        const response = await fetch(`${API_URL}/api/quotes/${quoteId}/images`);
        return response.json();
    },

    getRandomImageUrl(quoteId: number) {
        return `${API_URL}/api/quotes/${quoteId}/random-image?t=${Date.now()}`;
    },

    getImageUrl(imageId: number) {
        return `${API_URL}/api/images/${imageId}`;
    },

    async delete(imageId: number) {
        const response = await fetchWithAuth(`/api/images/${imageId}`, {
            method: 'DELETE',
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'Delete failed');
        return result;
    },
};

// Scraper API
export const scraperAPI = {
    async run() {
        const response = await fetchWithAuth('/api/scraper/run', {
            method: 'POST',
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'Scraper failed to start');
        return result;
    },

    async getStatus() {
        const response = await fetch(`${API_URL}/api/scraper/status`);
        return response.json();
    },
};
