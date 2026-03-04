import api from './api';

export const getProfile = async () => {
    const response = await api.get('/student/profile');
    return response.data;
};

export const updateProfile = async (profileData) => {
    const response = await api.post('/student/profile', profileData);
    return response.data;
};

export const getBranches = async () => {
    const response = await api.get('/student/branches');
    return response.data;
};

export const submitApplication = async (applicationData) => {
    const response = await api.post('/student/apply', applicationData);
    return response.data;
};

export const getApplication = async () => {
    const response = await api.get('/student/application');
    return response.data;
};
