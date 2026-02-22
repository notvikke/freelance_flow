import axios from 'axios';
import type { Project, ForecastResponse, RealHourlyRateResponse } from '../types';

const API_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
});

// Interceptor to add token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const getProjects = async (userId: string) => {
    const response = await api.get<Project[]>(`/projects/?user_id=${userId}`);
    return response.data;
};

export const getForecast = async (userId: string) => {
    const response = await api.post<ForecastResponse>(`/projects/forecast?user_id=${userId}`, {
        months_history: 6,
        include_pipeline: true
    });
    return response.data;
};

export const getStats = async (userId: string) => {
    const response = await api.get<RealHourlyRateResponse>(`/stats/real-hourly-rate?user_id=${userId}`);
    return response.data;
};

export const createProject = async (projectData: any) => {
    // Note: API expects project data in body, user_id as query param currently
    const response = await api.post(`/projects/?user_id=${projectData.user_id}`, projectData);
    return response.data;
};

export const addTimeLog = async (projectId: string, logData: any) => {
    // API expects full logData structure based on schema
    const response = await api.post(`/projects/${projectId}/time-logs`, logData);
    return response.data;
};

export default api;
