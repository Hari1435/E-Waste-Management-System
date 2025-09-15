import React, { useState, useEffect } from 'react';
import { Shield, User, Mail, Lock, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const AdminSetup = () => {
  const [adminExists, setAdminExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    checkAdminExists();
  }, []);

  const checkAdminExists = async () => {
    try {
      const response = await api.get('/init/check-admin-exists');
      setAdminExists(response.data.adminExists);
    } catch (error) {
      console.error('Error checking admin:', error);
    } finally {
      setLoading(false);
    }
  };

  const createFirstAdmin = async () => {
    setCreating(true);
    try {
      const response = await api.post('/init/create-first-admin');
      if (response.data.success) {
        toast.success('Admin user created successfully!');
        setAdminExists(true);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create admin user');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="p-4 bg-primary-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Shield className="h-8 w-8 text-primary-700" />
            </div>
            <h1 className="text-2xl font-bold text-primary-900 mb-2">
              Admin Setup
            </h1>
            <p className="text-neutral-600">
              Initialize the E-Waste Management System
            </p>
          </div>

          {adminExists ? (
            <div className="text-center">
              <div className="p-4 bg-green-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-700" />
              </div>
              <h2 className="text-lg font-semibold text-green-900 mb-2">
                Admin User Already Exists
              </h2>
              <p className="text-green-700 mb-6">
                The system is ready to use. You can login with admin credentials.
              </p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <h3 className="font-medium text-green-900 mb-2">Default Admin Credentials:</h3>
                <div className="text-sm text-green-800 space-y-1">
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 mr-2" />
                    <span>admin@ewaste.com</span>
                  </div>
                  <div className="flex items-center">
                    <Lock className="h-4 w-4 mr-2" />
                    <span>admin123</span>
                  </div>
                </div>
              </div>
              <a
                href="/login"
                className="w-full bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors inline-block text-center"
              >
                Go to Login
              </a>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-neutral-900 mb-2">
                  Create First Admin User
                </h2>
                <p className="text-neutral-600 text-sm">
                  No admin user exists. Click the button below to create the first admin user with default credentials.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-medium text-blue-900 mb-2">Default Admin Credentials:</h3>
                <div className="text-sm text-blue-800 space-y-1">
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    <span>System Administrator</span>
                  </div>
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 mr-2" />
                    <span>admin@ewaste.com</span>
                  </div>
                  <div className="flex items-center">
                    <Lock className="h-4 w-4 mr-2" />
                    <span>admin123</span>
                  </div>
                </div>
              </div>

              <button
                onClick={createFirstAdmin}
                disabled={creating}
                className="w-full bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {creating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating Admin...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Create Admin User
                  </>
                )}
              </button>

              <p className="text-xs text-neutral-500 mt-4 text-center">
                You can change these credentials after logging in
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSetup;
