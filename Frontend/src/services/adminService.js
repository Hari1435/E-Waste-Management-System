import api from './api';

const API_URL = '/ewaste-requests';

const adminService = {
  // Dashboard
  getDashboard: async () => {
    const response = await api.get(`${API_URL}/admin/stats`);
    return response.data;
  },

  // Request Management
  getAllRequests: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        params.append(key, filters[key]);
      }
    });
    
    const response = await api.get(`${API_URL}/admin/all?${params.toString()}`);
    return response.data;
  },

  getRequestById: async (requestId) => {
    const response = await api.get(`${API_URL}/${requestId}`);
    return response.data;
  },

  getRequestsByStatus: async (status) => {
    const response = await api.get(`${API_URL}/admin/status/${status}`);
    return response.data;
  },

  // Request Actions - using the available admin endpoint
  updateRequestStatus: async (requestId, status, adminNotes = '') => {
    const response = await api.put(`${API_URL}/admin/${requestId}`, {
      status,
      adminNotes
    });
    return response.data;
  },

  // Convenience methods that use updateRequestStatus
  approveRequest: async (requestId, adminNotes = '') => {
    return adminService.updateRequestStatus(requestId, 'APPROVED', adminNotes);
  },

  rejectRequest: async (requestId, rejectionReason, adminNotes = '') => {
    return adminService.updateRequestStatus(requestId, 'REJECTED', `${rejectionReason}. ${adminNotes}`);
  },

  schedulePickup: async (requestId, adminNotes = '') => {
    return adminService.updateRequestStatus(requestId, 'SCHEDULED', adminNotes);
  },

  startPickup: async (requestId, adminNotes = '') => {
    return adminService.updateRequestStatus(requestId, 'IN_PROGRESS', adminNotes);
  },

  completePickup: async (requestId, adminNotes = '') => {
    return adminService.updateRequestStatus(requestId, 'COMPLETED', adminNotes);
  }
};

export default adminService;
