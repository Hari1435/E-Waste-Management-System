import axios from 'axios';

const API_URL = 'http://localhost:8080/api/admin';

// Create axios instance with auth header
const createAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const adminService = {
  // Dashboard
  getDashboard: async () => {
    const response = await axios.get(`${API_URL}/dashboard`, {
      headers: createAuthHeader()
    });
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
    
    const response = await axios.get(`${API_URL}/requests?${params.toString()}`, {
      headers: createAuthHeader()
    });
    return response.data;
  },

  getRequestById: async (requestId) => {
    const response = await axios.get(`${API_URL}/requests/${requestId}`, {
      headers: createAuthHeader()
    });
    return response.data;
  },

  getRequestsByStatus: async (status) => {
    const response = await axios.get(`${API_URL}/requests/status/${status}`, {
      headers: createAuthHeader()
    });
    return response.data;
  },

  // Request Actions
  approveRequest: async (requestId, adminNotes = '') => {
    const response = await axios.post(`${API_URL}/requests/approve/${requestId}`, 
      { adminNotes }, 
      { headers: createAuthHeader() }
    );
    return response.data;
  },

  rejectRequest: async (requestId, rejectionReason, adminNotes = '') => {
    const response = await axios.post(`${API_URL}/requests/reject/${requestId}`, 
      { rejectionReason, adminNotes }, 
      { headers: createAuthHeader() }
    );
    return response.data;
  },

  schedulePickup: async (scheduleData) => {
    const response = await axios.post(`${API_URL}/requests/schedule`, 
      scheduleData, 
      { headers: createAuthHeader() }
    );
    return response.data;
  },

  startPickup: async (requestId, adminNotes = '') => {
    const response = await axios.post(`${API_URL}/requests/start-pickup/${requestId}`, 
      { adminNotes }, 
      { headers: createAuthHeader() }
    );
    return response.data;
  },

  completePickup: async (requestId, adminNotes = '') => {
    const response = await axios.post(`${API_URL}/requests/complete/${requestId}`, 
      { adminNotes }, 
      { headers: createAuthHeader() }
    );
    return response.data;
  },

  updateRequestStatus: async (updateData) => {
    const response = await axios.put(`${API_URL}/requests/update-status`, 
      updateData, 
      { headers: createAuthHeader() }
    );
    return response.data;
  }
};

export default adminService;
