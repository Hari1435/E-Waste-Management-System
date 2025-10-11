import api from './api';

class UserService {
  // Get user profile
  async getProfile() {
    try {
      const response = await api.get('/user/profile');
      // Handle both old and new response formats
      const profileData = response.data.data || response.data;
      return {
        success: true,
        data: profileData
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch profile'
      };
    }
  }

  // Update user profile
  async updateProfile(profileData) {
    try {
      const response = await api.put('/user/profile', profileData);
      
      // Update local storage with new user data
      if (response.data.success) {
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedUser = { ...currentUser, ...response.data.data };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile'
      };
    }
  }

  // Change password
  async changePassword(passwordData) {
    try {
      const response = await api.put('/user/change-password', passwordData);
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to change password'
      };
    }
  }

  // Get user dashboard data
  async getDashboardData() {
    try {
      // Use the ewaste stats endpoint for now since user dashboard might not exist
      const response = await api.get('/ewaste-requests/stats');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch dashboard data'
      };
    }
  }

  // Admin methods
  async getAllUsers() {
    try {
      const response = await api.get('/user/admin/all');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch users'
      };
    }
  }

  async updateUserStatus(userId, isActive) {
    try {
      const response = await api.put(`/user/admin/${userId}/status`, { isActive });
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update user status'
      };
    }
  }

  async cleanupDuplicateAdmins() {
    try {
      const response = await api.post('/user/admin/cleanup-duplicate-admins');
      return {
        success: true,
        message: response.data.message,
        removedCount: response.data.removedCount
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to cleanup duplicate admins'
      };
    }
  }
}

export default new UserService();