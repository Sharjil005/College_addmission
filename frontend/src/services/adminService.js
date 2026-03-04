import api from './api';

export const getStats = async () => {
    const response = await api.get('/admin/stats');
    return response.data;
};

export const getApplications = async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const response = await api.get(`/admin/applications?${params}`);
    return response.data;
};

export const getApplicationDetail = async (id) => {
    const response = await api.get(`/admin/applications/${id}`);
    return response.data;
};

export const updateApplicationStatus = async (id, status) => {
    const response = await api.patch(`/admin/applications/${id}/status`, { status });
    return response.data;
};
