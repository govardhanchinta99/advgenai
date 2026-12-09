import axios from 'axios';

const normalizeApiBaseUrl = (rawUrl) => {
    const trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
    if (!trimmed) {
        return import.meta.env.PROD
            ? 'https://advgenai.onrender.com/api'
            : 'http://localhost:3001/api';
    }
    return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 45000,
    headers: {
        'Content-Type': 'application/json',
    },
});

let refreshPromise = null;

const clearSessionAndRedirect = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('shopmate-auth-change'));
    if (window.location.pathname !== '/login') {
        window.location.href = '/login';
    }
};

api.interceptors.request.use((config) => {
    config.headers = config.headers || {};
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const isAuthEndpoint =
            originalRequest?.url?.includes('/users/login') ||
            originalRequest?.url?.includes('/users/register') ||
            originalRequest?.url?.includes('/users/refresh');

        if (
            error.response &&
            error.response.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !isAuthEndpoint
        ) {
            originalRequest._retry = true;
            const refreshToken = localStorage.getItem('refreshToken');

            if (!refreshToken) {
                clearSessionAndRedirect();
                return Promise.reject(error);
            }

            try {
                if (!refreshPromise) {
                    refreshPromise = axios
                        .post(`${API_BASE_URL}/users/refresh`, { refreshToken })
                        .finally(() => {
                            refreshPromise = null;
                        });
                }

                const response = await refreshPromise;
                if (response.status === 200) {
                    localStorage.setItem('accessToken', response.data.accessToken);
                    localStorage.setItem('refreshToken', response.data.refreshToken);
                    window.dispatchEvent(new Event('shopmate-auth-change'));

                    originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                clearSessionAndRedirect();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export const logout = () => {
    clearSessionAndRedirect();
};

export default api;
