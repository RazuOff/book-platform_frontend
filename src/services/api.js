// src/services/api.js
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
export const API_ORIGIN = BASE_URL.replace(/\/api$/, '');

export function fileUrl(path) {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    if (path.startsWith('/')) return API_ORIGIN + path;
    return `${API_ORIGIN}/${path}`;
}

async function request(path, options = {}) {
    const headers = options.headers ? { ...options.headers } : { 'Content-Type': 'application/json' };
    const stored = localStorage.getItem('auth');
    if (stored) {
        try {
            const { token } = JSON.parse(stored);
            if (token) headers['Authorization'] = `Bearer ${token}`;
        } catch {}
    }
    const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    if (!res.ok) {
        let message = 'Request failed';
        try {
            const err = await res.json();
            message = err.error || message;
        } catch {}
        throw new Error(message);
    }
    if (res.status === 204) return null;
    return res.json();
}

export const bookApi = {
    getFeatured: () => request('/books'),
    getPopular: () => request('/books/popular'),
    getNew: () => request('/books/new'),
    getById: (id) => request(`/books/${id}`),
    getChapters: (bookId) => request(`/books/${bookId}/chapters`),
    getByUser: (userId) => request(`/users/${userId}/books`),
    getMy: () => request('/me/books'),
    create: (data) => request('/books', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/books/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/books/${id}`, { method: 'DELETE' })
};

export const chapterApi = {
    create: (bookId, payload) => request(`/books/${bookId}/chapters`, { method: 'POST', body: JSON.stringify(payload) }),
    update: (chapterId, payload) => request(`/chapters/${chapterId}`, { method: 'PUT', body: JSON.stringify(payload) }),
    remove: (chapterId) => request(`/chapters/${chapterId}`, { method: 'DELETE' }),
    getOne: (chapterId) => request(`/chapters/${chapterId}`)
};

export const ratingApi = {
    get: (bookId) => request(`/books/${bookId}/rating`),
    set: (bookId, score) => request(`/books/${bookId}/rating`, { method: 'POST', body: JSON.stringify({ score }) })
};

export const statsApi = {
    getMy: () => request('/me/stats')
};

export const authApi = {
    login: async (email, password) => {
        return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    },
    register: async ({ name, email, password }) => {
        return request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    },
    logout: async () => true
};

export const userApi = {
    getProfile: () => Promise.resolve({ name: "Пользователь" }),
    updateProfile: (data) => Promise.resolve(data)
};

export const uploadApi = {
    uploadCover: async (file) => {
        const form = new FormData();
        form.append('file', file);
        const stored = localStorage.getItem('auth');
        const headers = {};
        if (stored) {
            try {
                const { token } = JSON.parse(stored);
                if (token) headers['Authorization'] = `Bearer ${token}`;
            } catch {}
        }
        const res = await fetch(`${BASE_URL}/upload/cover`, { method: 'POST', body: form, headers });
        if (!res.ok) {
            let message = 'Upload failed';
            try { const err = await res.json(); message = err.error || message; } catch {}
            throw new Error(message);
        }
        return res.json();
    }
};

export const libraryApi = {
    addOrUpdate: (bookId, status) => request('/library', { method: 'POST', body: JSON.stringify({ bookId, status }) }),
    remove: (bookId) => request(`/library/${bookId}`, { method: 'DELETE' }),
    list: (status) => request(`/me/library${status ? `?status=${encodeURIComponent(status)}` : ''}`),
    getItem: (bookId) => request(`/library/${bookId}`)
};