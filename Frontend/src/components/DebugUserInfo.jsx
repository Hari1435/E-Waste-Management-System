import React from 'react';
import { useAuth } from '../context/AuthContext';

const DebugUserInfo = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  
  // Get raw data from localStorage
  const rawUser = localStorage.getItem('user');
  const rawToken = localStorage.getItem('token');
  
  return (
    <div className="fixed bottom-4 right-4 bg-black bg-opacity-80 text-white p-4 rounded-lg text-xs max-w-sm z-50">
      <h4 className="font-bold mb-2">Debug Info</h4>
      <div className="space-y-1">
        <div>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
        <div>Is Admin: {isAdmin ? 'Yes' : 'No'}</div>
        <div>User Role: {user?.role || 'None'}</div>
        <div>User Name: {user?.name || 'None'}</div>
        <div>User Email: {user?.email || 'None'}</div>
        <div>Has Token: {rawToken ? 'Yes' : 'No'}</div>
        <div className="mt-2 text-yellow-300">
          Raw User Data: {rawUser ? rawUser.substring(0, 100) + '...' : 'None'}
        </div>
      </div>
    </div>
  );
};

export default DebugUserInfo;
