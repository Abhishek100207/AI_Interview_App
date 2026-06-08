import { Capacitor } from '@capacitor/core';

export const isCapacitor = () => {
    return Capacitor.isNativePlatform();
};

export const getApiBaseUrl = () => {
    if (isCapacitor()) {
        return 'http://10.0.2.2:8000/api/v1';
    }
    // Desktop Browser fallback
    return import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';
};

export const getWsBaseUrl = () => {
    if (isCapacitor()) {
        return 'ws://10.0.2.2:8000';
    }
    // Note: VITE_WS_BASE_URL if you define it in .env, otherwise fallback
    const baseUrl = import.meta.env.VITE_WS_BASE_URL || 'ws://127.0.0.1:8000';
    return baseUrl.replace(/\/ws\/?$/, '');
};
