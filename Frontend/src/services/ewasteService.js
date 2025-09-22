import api from './api';

class EWasteService {
  // Get device types from backend
  async getDeviceTypes() {
    try {
      const response = await api.get('/device-types');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch device types'
      };
    }
  }

  // Get device conditions from backend
  async getDeviceConditions() {
    try {
      const response = await api.get('/device-types/conditions');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch device conditions'
      };
    }
  }

  // Get time slots from backend
  async getTimeSlots() {
    try {
      const response = await api.get('/device-types/time-slots');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch time slots'
      };
    }
  }

  // Validate request data
  async validateRequest(requestData) {
    try {
      const response = await api.post('/ewaste-requests/validate', requestData);
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Validation failed',
        errors: error.response?.data?.errors
      };
    }
  }

  // Create a new E-Waste request
  async createRequest(requestData) {
    try {
      console.log('🚀 Creating e-waste request with data:', requestData);
      
      const response = await api.post('/ewaste-requests', requestData);
      
      console.log('✅ Request creation response:', response.data);
      
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('💥 E-waste request creation error:', error);
      
      if (error.response) {
        console.error('📡 Server error response:', error.response.status, error.response.data);
        return {
          success: false,
          message: error.response.data?.message || `Server error: ${error.response.status}`,
          errors: error.response.data?.errors
        };
      } else if (error.request) {
        console.error('🌐 Network error - no response received');
        return {
          success: false,
          message: 'Network error: Could not reach server'
        };
      } else {
        console.error('🔧 Request setup error:', error.message);
        return {
          success: false,
          message: error.message || 'Failed to create request'
        };
      }
    }
  }

  // Upload images for a request
  async uploadImages(requestId, images) {
    try {
      const formData = new FormData();
      images.forEach(image => {
        formData.append('images', image.file || image);
      });

      const response = await api.post(`/ewaste-requests/${requestId}/images`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to upload images'
      };
    }
  }

  // Get user's requests
  async getUserRequests(page = 0, size = 10) {
    try {
      const params = size > 0 ? { page, size } : { size: 0 };
      const response = await api.get('/ewaste-requests/my-requests', { params });
      
      return {
        success: true,
        data: response.data.data,
        totalElements: response.data.totalElements,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch requests'
      };
    }
  }

  // Get specific request by ID
  async getRequestById(requestId) {
    try {
      const response = await api.get(`/ewaste-requests/${requestId}`);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch request'
      };
    }
  }

  // Get user statistics
  async getUserStats() {
    try {
      const response = await api.get('/ewaste-requests/stats');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch statistics'
      };
    }
  }

  // Get user summary (new endpoint)
  async getUserSummary() {
    try {
      const response = await api.get('/ewaste-requests/summary');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch summary'
      };
    }
  }

  // Delete a request
  async deleteRequest(requestId) {
    try {
      const response = await api.delete(`/ewaste-requests/${requestId}`);
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete request'
      };
    }
  }

  // Admin: Get all requests
  async getAllRequests(page = 0, size = 10) {
    try {
      const params = { page, size };
      const response = await api.get('/ewaste-requests/admin/all', { params });
      
      return {
        success: true,
        data: response.data.data,
        totalElements: response.data.totalElements,
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch requests'
      };
    }
  }

  // Admin: Get requests by status
  async getRequestsByStatus(status) {
    try {
      const response = await api.get(`/ewaste-requests/admin/status/${status}`);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch requests'
      };
    }
  }

  // Admin: Update request status
  async updateRequestStatus(requestId, updateData) {
    try {
      const response = await api.put(`/ewaste-requests/admin/${requestId}`, updateData);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update request'
      };
    }
  }

  // Admin: Get detailed statistics
  async getAdminStats() {
    try {
      const response = await api.get('/ewaste-requests/admin/stats');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch admin statistics'
      };
    }
  }

  // Health check
  async healthCheck() {
    try {
      const response = await api.get('/health');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Health check failed'
      };
    }
  }

  // Check milestone 2 status
  async getMilestone2Status() {
    try {
      const response = await api.get('/health/milestone2');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch milestone status'
      };
    }
  }

  // Save request images with metadata
  async saveRequestImages(requestId, imageData) {
    try {
      console.log('💾 Saving image metadata for request:', requestId);
      console.log('📸 Image data being sent:', imageData);
      console.log('📦 Full request payload:', { images: imageData });
      
      const response = await api.post(`/ewaste-requests/${requestId}/images`, {
        images: imageData
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('❌ Error saving image metadata:', error);
      console.error('📡 Response status:', error.response?.status);
      console.error('📡 Response data:', error.response?.data);
      console.error('📡 Response headers:', error.response?.headers);
      
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to save image metadata',
        details: error.response?.data
      };
    }
  }
}

export default new EWasteService();