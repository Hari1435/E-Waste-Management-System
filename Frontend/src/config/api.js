// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  TIMEOUT: 30000, // 30 seconds
  
  // API Endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      REGISTER: '/auth/register',
      REFRESH: '/auth/refresh'
    },
    USER: {
      PROFILE: '/user/profile',
      DASHBOARD: '/user/dashboard',
      CHANGE_PASSWORD: '/user/change-password'
    },
    EWASTE: {
      REQUESTS: '/ewaste-requests',
      MY_REQUESTS: '/ewaste-requests/my-requests',
      STATS: '/ewaste-requests/stats',
      SUMMARY: '/ewaste-requests/summary',
      VALIDATE: '/ewaste-requests/validate',
      UPLOAD_IMAGES: (id) => `/ewaste-requests/${id}/images`
    },
    DEVICE_TYPES: {
      ALL: '/device-types',
      CONDITIONS: '/device-types/conditions',
      TIME_SLOTS: '/device-types/time-slots'
    },
    ADMIN: {
      REQUESTS: '/ewaste-requests/admin/all',
      STATS: '/ewaste-requests/admin/stats',
      UPDATE_REQUEST: (id) => `/ewaste-requests/admin/${id}`,
      REQUESTS_BY_STATUS: (status) => `/ewaste-requests/admin/status/${status}`
    },
    HEALTH: {
      CHECK: '/health',
      MILESTONE2: '/health/milestone2'
    }
  }
};

export default API_CONFIG;