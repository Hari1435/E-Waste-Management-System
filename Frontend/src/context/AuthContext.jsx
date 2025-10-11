import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import userService from '../services/userService';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on app start
  useEffect(() => {
    const checkAuth = () => {
      const savedUser = authService.getCurrentUser();
      const token = authService.getToken();
      
      if (savedUser && token) {
        // Set user from localStorage without API call
        // The API interceptor will handle token validation on actual requests
        setUser(savedUser);
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const result = await authService.login(email, password);
    
    if (result.success) {
      setUser(result.user);
      
      // Add a small delay to ensure the token is properly set in localStorage
      // before any subsequent API calls are made
      await new Promise(resolve => setTimeout(resolve, 50));
      
      toast.success('Login successful!');
      return { success: true, user: result.user };
    } else {
      toast.error(result.message);
      return { success: false, message: result.message };
    }
  };

  const register = async (userData) => {
    const result = await authService.register(userData);
    
    if (result.success) {
      toast.success(result.message);
      return { success: true, message: result.message };
    } else {
      toast.error(result.message);
      return { success: false, message: result.message };
    }
  };

  const logout = () => {
    setUser(null);
    authService.logout();
    toast.success('Logged out successfully');
  };

  const updateUser = (updatedUserData) => {
    const updatedUser = { ...user, ...updatedUserData };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user && authService.isAuthenticated(),
    isAdmin: !!user && authService.isAdmin(),
    isPickupPerson: !!user && authService.isPickupPerson()
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};