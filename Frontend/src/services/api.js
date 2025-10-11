import axios from 'axios';
import toast from 'react-hot-toast';
import { API_CONFIG } from '../config/api';

// Create axios instance with base configuration
const api = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors with retry logic
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;
        
        console.log('API Error:', error.config?.url, error.response?.status, error.response?.data);
        
        if (error.response?.status === 401) {
            console.log('401 Unauthorized error for:', error.config?.url);
            console.log('Current token exists:', !!localStorage.getItem('token'));
            
            // Check if this is a login-related endpoint - don't retry for these
            const isAuthEndpoint = error.config?.url?.includes('/auth/');
            
            if (!isAuthEndpoint && !originalRequest._retry) {
                originalRequest._retry = true;
                
                const currentToken = localStorage.getItem('token');
                const currentUser = localStorage.getItem('user');
                
                if (currentToken && currentUser) {
                    console.log('🔄 Retrying request with existing token after brief delay...');
                    
                    // Wait a bit and retry the request
                    await new Promise(resolve => setTimeout(resolve, 200));
                    
                    // Ensure the token is set in the retry request
                    originalRequest.headers.Authorization = `Bearer ${currentToken}`;
                    
                    try {
                        return await api(originalRequest);
                    } catch (retryError) {
                        console.log('❌ Retry failed, checking if we should redirect...');
                        
                        // If retry also fails, check if we should redirect
                        setTimeout(() => {
                            const stillHasToken = localStorage.getItem('token');
                            const stillHasUser = localStorage.getItem('user');
                            
                            if (!stillHasToken || !stillHasUser) {
                                console.log('No valid authentication found after retry, redirecting to login');
                                localStorage.removeItem('token');
                                localStorage.removeItem('user');
                                
                                if (!window.location.pathname.includes('/login')) {
                                    window.location.href = '/login';
                                }
                            }
                        }, 100);
                        
                        return Promise.reject(retryError);
                    }
                } else {
                    console.log('No authentication data found, redirecting to login');
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    
                    if (!window.location.pathname.includes('/login')) {
                        window.location.href = '/login';
                    }
                }
            }
        } else if (error.response?.status === 403) {
            toast.error('Access denied. Insufficient permissions.');
        } else if (error.response?.status >= 500) {
            toast.error('Server error. Please try again later.');
        }
        return Promise.reject(error);
    }
);

export default api;