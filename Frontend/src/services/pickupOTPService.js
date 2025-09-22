const API_BASE_URL = 'http://localhost:8080/api/pickup-otp';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const pickupOTPService = {
  // Generate OTP for pickup verification
  generateOTP: async (requestId, pickupPersonId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/generate`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          requestId,
          pickupPersonId
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to generate OTP');
      }

      return data;
    } catch (error) {
      console.error('Generate OTP error:', error);
      throw error;
    }
  },

  // Verify OTP
  verifyOTP: async (requestId, otpCode, pickupPersonId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/verify`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          requestId,
          otpCode,
          pickupPersonId
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to verify OTP');
      }

      return data;
    } catch (error) {
      console.error('Verify OTP error:', error);
      throw error;
    }
  },

  // Check if OTP is required for status update
  checkOTPRequired: async (currentStatus, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/check-required?currentStatus=${currentStatus}&newStatus=${newStatus}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to check OTP requirement');
      }

      return data;
    } catch (error) {
      console.error('Check OTP required error:', error);
      throw error;
    }
  },

  // Get OTP status for a request
  getOTPStatus: async (requestId, pickupPersonId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/status?requestId=${requestId}&pickupPersonId=${pickupPersonId}`, {
        method: 'GET',
        headers: getAuthHeaders()
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to get OTP status');
      }

      return data;
    } catch (error) {
      console.error('Get OTP status error:', error);
      throw error;
    }
  }
};
