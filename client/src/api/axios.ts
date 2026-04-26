import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Don't redirect here — let AuthContext and PrivateRoute handle auth state
api.interceptors.response.use(
    (res) => res,
    (err) => Promise.reject(err)
);

export default api;