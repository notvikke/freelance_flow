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

export const getProjects = async () => {
    const response = await api.get<Project[]>(`/projects/`);
    return response.data;
};

export const getForecast = async () => {
    const response = await api.post<ForecastResponse>(`/projects/forecast`, {
        months_history: 6,
        include_pipeline: true
    });
    return response.data;
};

export const getStats = async () => {
    const response = await api.get<RealHourlyRateResponse>(`/stats/real-hourly-rate`);
    return response.data;
};

interface CreateProjectPayload {
    name: string;
    contract_value: number;
    currency: string;
    exchange_rate: number;
    platform_fee_percent: number;
    probability_score: number;
    status: 'pipeline' | 'active' | 'completed' | 'cancelled';
}

export const createProject = async (projectData: CreateProjectPayload) => {
    const response = await api.post(`/projects/`, projectData);
    return response.data;
};

export const addTimeLog = async (projectId: string, logData: any) => {
    // API expects full logData structure based on schema
    const response = await api.post(`/projects/${projectId}/time-logs`, logData);
    return response.data;
};

export default api;
