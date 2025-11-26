import axios from 'axios';

const API_URL = 'http://localhost:3000';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to attach the token
api.interceptors.request.use(
    (config) => {
        const user = localStorage.getItem('pm_ajay_user');
        if (user) {
            const parsedUser = JSON.parse(user);
            if (parsedUser.token) {
                config.headers.Authorization = `Bearer ${parsedUser.token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    registerStateAdmin: (data) => api.post('/auth/register-state-admin', data),
    registerDistrictAdmin: (data) => api.post('/auth/register-district-admin', data),
    acceptInvitation: (data) => api.post('/auth/accept-invitation', data),
};

export const dataAPI = {
    getStates: () => api.get('/states'),
    getStateAdmins: () => api.get('/state-admins'),
    getDistricts: (stateId) => api.get(`/states/${stateId}/districts`),
    getGPs: (districtId) => api.get(`/districts/${districtId}/gp`),
    deleteDistrictAdmin: (userId) => api.delete(`/district-admins/${userId}`),
    deleteStateAdmin: (userId) => api.delete(`/state-admins/${userId}`),
};

export default api;
