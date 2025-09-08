import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import eWasteRequestService from '../services/ewasteService';
import {
  Users,
  Package,
  Calendar,
  Settings,
  BarChart3,
  Shield,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Edit
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [adminStats, setAdminStats] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, [selectedStatus]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      
      // Fetch admin statistics and requests
      const [statsResult, requestsResult] = await Promise.all([
        eWasteRequestService.getAdminStats(),
        eWasteRequestService.getAllRequests(0, 10, selectedStatus || null)
      ]);

      if (statsResult.success) {
        const stats = statsResult.data;
        setAdminStats([
          {
            title: 'Total Users',
            value: stats.totalUsers?.toString() || '0',
            icon: Users,
            color: 'bg-primary-700'
          },
          {
            title: 'Pending Requests',
            value: stats.pendingRequests?.toString() || '0',
            icon: Clock,
            color: 'bg-secondary-600'
          },
          {
            title: 'Completed Requests',
            value: stats.completedRequests?.toString() || '0',
            icon: CheckCircle,
            color: 'bg-primary-800'
          },
          {
            title: 'Total Requests',
            value: stats.totalRequests?.toString() || '0',
            icon: Package,
            color: 'bg-secondary-700'
          }
        ]);
      }

      if (requestsResult.success) {
        setRequests(requestsResult.data || []);
      }
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus, adminNotes = '') => {
    try {
      const result = await eWasteRequestService.updateRequestStatus(requestId, {
        status: newStatus,
        adminNotes
      });
      
      if (result.success) {
        toast.success('Request status updated successfully');
        fetchAdminData(); // Refresh data
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to update request status');
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'approved':
        return 'text-blue-600 bg-blue-100';
      case 'in_progress':
        return 'text-purple-600 bg-purple-100';
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary-700" />
            <h1 className="text-2xl sm:text-3xl font-bold text-primary-900">Admin Dashboard</h1>
          </div>
          <p className="text-neutral-600 text-sm sm:text-base">
            Welcome back, {user?.name}! Manage e-waste requests and system operations.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {adminStats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center">
                <div className={`p-2 sm:p-3 rounded-lg ${stat.color} mb-3 sm:mb-0 self-start`}>
                  <stat.icon className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
                </div>
                <div className="sm:ml-4 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-neutral-600 truncate">{stat.title}</p>
                  <p className="text-lg sm:text-2xl font-bold text-primary-900">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Requests Management */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 mb-6 sm:mb-8">
          <div className="p-4 sm:p-6 border-b border-neutral-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
              <h2 className="text-lg sm:text-xl font-semibold text-primary-900">Recent Requests</h2>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm sm:text-base"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
          <div className="p-4 sm:p-6">
            {requests.length > 0 ? (
              <div className="space-y-4">
                {requests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg hover:bg-neutral-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <Package className="h-5 w-5 text-primary-700" />
                      </div>
                      <div>
                        <h3 className="font-medium text-primary-900">
                          {request.brand} {request.deviceType}
                        </h3>
                        <p className="text-sm text-neutral-500">
                          User: {request.user?.name || 'Unknown'} • {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                        {request.description && (
                          <p className="text-sm text-neutral-400 mt-1 truncate max-w-md">
                            {request.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
                        {request.status?.replace('_', ' ').toUpperCase()}
                      </span>
                      <div className="flex space-x-2">
                        {request.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(request.id, 'approved')}
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(request.id, 'rejected')}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {request.status === 'approved' && (
                          <button
                            onClick={() => handleStatusUpdate(request.id, 'in_progress')}
                            className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                          >
                            Start Processing
                          </button>
                        )}
                        {request.status === 'in_progress' && (
                          <button
                            onClick={() => handleStatusUpdate(request.id, 'completed')}
                            className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-primary-900 mb-2">
                  No requests found
                </h3>
                <p className="text-neutral-500">
                  {selectedStatus ? `No ${selectedStatus} requests at the moment` : 'No requests have been submitted yet'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Coming Soon Section */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-8 text-center">
          <div className="p-4 bg-primary-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Settings className="h-8 w-8 text-primary-700" />
          </div>
          <h2 className="text-2xl font-bold text-primary-900 mb-4">
            Admin Features Coming Soon
          </h2>
          <p className="text-neutral-600 mb-6 max-w-2xl mx-auto">
            The complete admin dashboard will be implemented in Milestone 3, including:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto text-left">
            <div className="space-y-2">
              <h3 className="font-semibold text-primary-900">Request Management</h3>
              <ul className="text-neutral-600 space-y-1">
                <li>• View all e-waste requests</li>
                <li>• Approve/reject requests</li>
                <li>• Schedule pickup dates</li>
                <li>• Assign pickup personnel</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-primary-900">System Management</h3>
              <ul className="text-neutral-600 space-y-1">
                <li>• User management</li>
                <li>• Email notifications</li>
                <li>• Analytics and reports</li>
                <li>• System settings</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;