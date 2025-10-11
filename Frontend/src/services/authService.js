import api from './api';

class AuthService {
  async login(email, password) {
    try {
      const response = await api.post('/auth/signin', { email, password });
      
      // Debug: Log the actual response
      console.log('Login response:', response.data);
      console.log('Has success:', response.data.success);
      console.log('Has token:', !!response.data.token);
      console.log('Token value:', response.data.token);
      
      if (response.data.success && response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        console.log('Token stored in localStorage:', localStorage.getItem('token'));
        return response.data;
      } else {
        console.error('Login failed - missing success or token:', response.data);
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      console.error('Response data:', error.response?.data);
      console.error('Response status:', error.response?.status);
      
      // Check if user is blocked
      if (error.response?.status === 403 || error.response?.data?.message?.includes('blocked')) {
        const message = 'Your account is blocked. Please contact ahsk321@gmail.com for assistance.';
        return { success: false, message, isBlocked: true };
      }
      
      const message = error.response?.data?.message || 'Login failed. Please try again.';
      return { success: false, message };
    }
  }

  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      return { success: false, message };
    }
  }

  // OTP Verification Methods
  async sendRegistrationOtp(email, name) {
    try {
      const response = await api.post('/auth/send-registration-otp', { email, name });
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send OTP. Please try again.';
      return { success: false, message };
    }
  }

  async verifyRegistrationOtp(email, otpCode) {
    try {
      const response = await api.post('/auth/verify-registration-otp', { email, otpCode });
      
      if (response.data.success) {
        return { success: true, message: response.data.message, verified: response.data.verified };
      } else {
        return { success: false, message: response.data.message, verified: false };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to verify OTP. Please try again.';
      return { success: false, message, verified: false };
    }
  }

  async resendRegistrationOtp(email, name) {
    try {
      const response = await api.post('/auth/resend-registration-otp', { email, name });
      
      if (response.data.success) {
        return { success: true, message: response.data.message };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend OTP. Please try again.';
      return { success: false, message };
    }
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  getToken() {
    return localStorage.getItem('token');
  }

  isAuthenticated() {
    const token = this.getToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  isAdmin() {
    const user = this.getCurrentUser();
    return user?.role === 'ADMIN' || user?.role === 'ROLE_ADMIN';
  }

  isPickupPerson() {
    const user = this.getCurrentUser();
    // Check role field and also check if user has pickup person specific fields
    const hasPickupPersonRole = user?.role === 'PICKUP_PERSON' || user?.role === 'ROLE_PICKUP_PERSON';
    const hasPickupPersonFields = user?.employeeId !== undefined || user?.availability !== undefined;
    
    return hasPickupPersonRole || hasPickupPersonFields;
  }
}

export default new AuthService();