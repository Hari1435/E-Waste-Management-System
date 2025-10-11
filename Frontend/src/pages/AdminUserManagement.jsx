import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Edit, Trash2, Eye, EyeOff, Shield, ShieldOff, Users, Ban, CheckCircle } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import userService from '../services/userService';
import toast from 'react-hot-toast';

const AdminUserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('ALL');

  // Load real user data from backend
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const result = await userService.getAllUsers();
      
      if (result.success) {
        const data = result.data;
        console.log('Users data received:', data);
        
        // Extract users from the response structure
        if (data.success && data.users) {
          // Map the response to match the expected format and filter out admin users
          const mappedUsers = data.users
            .filter(user => user.role !== 'ADMIN') // Exclude admin users from display
            .map(user => ({
              id: user.id,
              firstName: user.name ? user.name.split(' ')[0] : '',
              lastName: user.name ? user.name.split(' ').slice(1).join(' ') : '',
              email: user.email,
              role: user.role,
              active: user.active !== undefined ? user.active : true,
              lastLogin: null, // This field is not available in the current response
              emailVerified: user.emailVerified,
              createdAt: user.createdAt
            }));
          setUsers(mappedUsers);
        } else {
          // Filter out admin users from any other response format
          const allUsers = data.users || data || [];
          const filteredUsers = allUsers.filter(user => user.role !== 'ADMIN');
          setUsers(filteredUsers);
        }
      } else {
        console.error('Failed to fetch users:', result.message);
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Network error');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) ||
                         (user.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const userRole = user.role || 'USER';
    const matchesRole = filterRole === 'ALL' || userRole === filterRole;
    return matchesSearch && matchesRole;
  });

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      const result = await userService.updateUserStatus(userId, !currentStatus);
      
      if (result.success) {
        toast.success(currentStatus ? 'User blocked successfully' : 'User unblocked successfully');
        fetchUsers(); // Refresh the list
      } else {
        console.error('Failed to update user status:', result.message);
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error('Network error');
    }
  };

  const handlePromoteUser = (userId) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, role: user.role === 'USER' ? 'ADMIN' : 'USER' } : user
    ));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-primary-900">User Management</h1>
          <p className="text-sm sm:text-base text-neutral-600 mt-2">View and manage registered users ({users.length} total users)</p>
        </div>


        <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
          {/* Header with Search and Filters */}
          <div className="p-4 sm:p-6 border-b border-neutral-200">
            <div className="flex flex-col gap-4">
              {/* Search Bar */}
              <div className="w-full">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              {/* Filters and Stats */}
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="w-full sm:w-auto px-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="ALL">All Users</option>
                  <option value="USER">Regular Users</option>
                  <option value="PICKUP_PERSON">Pickup Persons</option>
                </select>
                
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-lg">
                  <Users className="h-4 w-4" />
                  <span className="font-medium text-sm">{filteredUsers.length} of {users.length} Users</span>
                </div>
              </div>
            </div>
          </div>

          {/* Users Display - Responsive Design */}
          {loading ? (
            <div className="p-8">
              <LoadingSpinner size="default" text="Loading users..." />
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral-200">
                  <thead className="bg-neutral-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        Last Login
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-neutral-200">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-neutral-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="text-sm font-medium text-neutral-900">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-sm text-neutral-500">{user.email}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            user.role === 'ADMIN' 
                              ? 'bg-purple-100 text-purple-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            user.active 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {user.active ? 'Active' : 'Blocked'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                          {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleToggleUserStatus(user.id, user.active)}
                            className={`flex items-center gap-2 px-3 py-1 rounded text-xs font-medium transition-colors ${
                              user.active 
                                ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                            }`}
                            title={user.active ? 'Block User' : 'Unblock User'}
                          >
                            {user.active ? (
                              <><Ban className="h-4 w-4" /> Block</>
                            ) : (
                              <><CheckCircle className="h-4 w-4" /> Unblock</>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="lg:hidden">
                <div className="space-y-4 p-4">
                  {filteredUsers.map((user) => (
                    <div key={user.id} className="bg-white border border-neutral-200 rounded-lg p-4 shadow-sm">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-medium text-neutral-900 truncate">
                            {user.firstName} {user.lastName}
                          </h3>
                          <p className="text-sm text-neutral-500 truncate">{user.email}</p>
                        </div>
                        <div className="flex items-center gap-2 ml-3">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            user.role === 'ADMIN' 
                              ? 'bg-purple-100 text-purple-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {user.role}
                          </span>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            user.active 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {user.active ? 'Active' : 'Blocked'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-neutral-500">
                          Last login: {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
                        </div>
                        <button
                          onClick={() => handleToggleUserStatus(user.id, user.active)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                            user.active 
                              ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {user.active ? (
                            <><Ban className="h-3 w-3" /> Block</>
                          ) : (
                            <><CheckCircle className="h-3 w-3" /> Unblock</>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {filteredUsers.length === 0 && !loading && (
            <div className="p-8 text-center">
              <p className="text-neutral-500">No users found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUserManagement;
