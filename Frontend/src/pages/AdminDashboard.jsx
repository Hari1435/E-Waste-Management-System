import React, { useState, useEffect } from 'react';
import { Shield, Package, Users, CheckCircle, Clock, Settings, XCircle, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import adminService from '../services/adminService';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [adminStats, setAdminStats] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, [selectedStatus]);

  const fetchAdminData = async (retryCount = 0) => {
    try {
      setLoading(true);
      
      // Ensure we have authentication data
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      if (!token || !user) {
        console.log('No authentication data found, cannot fetch admin data');
        return;
      }
      
      // Add a delay to ensure authentication is fully set up, longer on first try
      const delay = retryCount === 0 ? 300 : 100;
      await new Promise(resolve => setTimeout(resolve, delay));
      
      console.log(`🔄 Fetching admin data (attempt ${retryCount + 1})`);
      
      // Fetch admin dashboard data first
      const dashboardResponse = await adminService.getDashboard();
      
      console.log('✅ Dashboard data fetched successfully:', dashboardResponse);
      
      // Extract data from response
      const dashboardData = dashboardResponse.success ? dashboardResponse.data : dashboardResponse;
      
      // Set admin stats from dashboard data
      setAdminStats([
        {
          title: 'Pending Requests',
          value: dashboardData.pendingRequests?.toString() || '0',
          icon: Clock,
          color: 'bg-yellow-600'
        },
        {
          title: 'Approved Requests',
          value: dashboardData.approvedRequests?.toString() || '0',
          icon: CheckCircle,
          color: 'bg-blue-600'
        },
        {
          title: 'Scheduled Requests',
          value: dashboardData.scheduledRequests?.toString() || '0',
          icon: Calendar,
          color: 'bg-purple-600'
        },
        {
          title: 'Completed Requests',
          value: dashboardData.completedRequests?.toString() || '0',
          icon: Package,
          color: 'bg-green-600'
        }
      ]);

      // Then fetch requests data
      const requestsResponse = await adminService.getAllRequests({ 
        status: selectedStatus || undefined,
        page: 0,
        size: 10
      });

      console.log('✅ Requests data fetched successfully:', requestsResponse);

      // Set requests data - handle both response formats
      if (requestsResponse.success) {
        setRequests(requestsResponse.data || []);
      } else if (requestsResponse.content) {
        setRequests(requestsResponse.content);
      } else {
        setRequests(requestsResponse || []);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      
      // Check if it's an authentication error and we haven't retried too many times
      if (error.response?.status === 401 && retryCount < 2) {
        console.log(`🔄 Authentication error, retrying... (attempt ${retryCount + 1})`);
        
        // Wait a bit longer and retry
        setTimeout(() => {
          fetchAdminData(retryCount + 1);
        }, 1000 * (retryCount + 1)); // Exponential backoff
        
        return; // Don't set loading to false yet
      } else if (error.response?.status === 401) {
        console.log('❌ Authentication failed after retries, user needs to re-login');
        // The API interceptor will handle the redirect
      } else {
        console.error('❌ Non-auth error:', error);
        toast.error('Failed to load admin data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus, adminNotes = '') => {
    try {
      let result;
      
      if (newStatus === 'APPROVED') {
        result = await adminService.approveRequest(requestId, adminNotes);
      } else if (newStatus === 'REJECTED') {
        const rejectionReason = prompt('Please provide a reason for rejection:');
        if (!rejectionReason) return;
        result = await adminService.rejectRequest(requestId, rejectionReason, adminNotes);
      } else if (newStatus === 'IN_PROGRESS') {
        result = await adminService.startPickup(requestId, adminNotes);
      } else if (newStatus === 'COMPLETED') {
        result = await adminService.completePickup(requestId, adminNotes);
      } else {
        result = await adminService.updateRequestStatus({
          requestId,
          status: newStatus,
          adminNotes
        });
      }
      
      toast.success('Request status updated successfully');
      fetchAdminData(); // Refresh data
    } catch (error) {
      console.error('Error updating request status:', error);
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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 mb-2">
            <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary-600" />
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          </div>
          <p className="text-sm sm:text-base text-gray-600">
            Welcome back, System Administrator! Manage e-waste requests and system operations.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          {adminStats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center">
                <div className={`flex-shrink-0 p-2 sm:p-3 rounded-lg ${stat.color} mb-2 sm:mb-0 self-start`}>
                  <stat.icon className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
                </div>
                <div className="sm:ml-4">
                  <p className="text-xs sm:text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-lg sm:text-2xl font-bold text-gray-900">{stat.value}</p>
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
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 bg-neutral-50 rounded-lg hover:bg-neutral-100 transition-colors space-y-3 sm:space-y-0"
                  >
                    <div className="flex items-start sm:items-center space-x-3 sm:space-x-4 flex-1">
                      <div className="p-2 bg-primary-100 rounded-lg flex-shrink-0">
                        <Package className="h-4 w-4 sm:h-5 sm:w-5 text-primary-700" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-primary-900 text-sm sm:text-base">
                          {request.brand} {request.deviceType}
                        </h3>
                        <p className="text-xs sm:text-sm text-neutral-500">
                          User: {request.userName || request.userEmail || 'Unknown'} • {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                        {request.description && (
                          <p className="text-xs sm:text-sm text-neutral-400 mt-1 truncate">
                            {request.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end space-x-2 sm:space-x-4">
                      <span className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusColor(request.status)}`}>
                        {request.status?.replace('_', ' ').toUpperCase()}
                      </span>
                      <div className="flex flex-wrap gap-1 sm:gap-2">
                        {request.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(request.id, 'APPROVED')}
                              className="px-2 sm:px-3 py-1 bg-green-600 text-white text-xs sm:text-sm rounded hover:bg-green-700 transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(request.id, 'REJECTED')}
                              className="px-2 sm:px-3 py-1 bg-red-600 text-white text-xs sm:text-sm rounded hover:bg-red-700 transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {request.status === 'APPROVED' && (
                          <button
                            onClick={() => handleStatusUpdate(request.id, 'SCHEDULED')}
                            className="px-2 sm:px-3 py-1 bg-purple-600 text-white text-xs sm:text-sm rounded hover:bg-purple-700 transition-colors"
                          >
                            Schedule
                          </button>
                        )}
                        {request.status === 'IN_PROGRESS' && (
                          <button
                            onClick={() => handleStatusUpdate(request.id, 'COMPLETED')}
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
      </div>
    </div>
  );
};

export default AdminDashboard;