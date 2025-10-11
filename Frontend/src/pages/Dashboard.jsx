import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eWasteRequestService from '../services/ewasteService';
import userService from '../services/userService';
import { 
  Plus, 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle,
  Calendar,
  User,
  Recycle,
  Trash2,
  Eye,
  Award,
  Download
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import CertificateGenerator from '../components/CertificateGenerator';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState([]);
  const [showCertificate, setShowCertificate] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Add a small delay to ensure authentication is fully set up
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Fetch user summary data which includes stats and recent requests
      const summaryResult = await eWasteRequestService.getUserSummary();

      if (summaryResult.success) {
        const data = summaryResult.data;
        setDashboardData(data);
        
        // Set stats from summary data
        const statusCounts = data.statusCounts || {};
        setStats([
          {
            title: 'Total Requests',
            value: statusCounts.total?.toString() || '0',
            icon: Package,
            color: 'bg-primary-700'
          },
          {
            title: 'Pending',
            value: statusCounts.pending?.toString() || '0',
            icon: Clock,
            color: 'bg-yellow-600'
          },
          {
            title: 'Completed',
            value: statusCounts.completed?.toString() || '0',
            icon: CheckCircle,
            color: 'bg-green-600'
          },
          {
            title: 'Rejected',
            value: statusCounts.rejected?.toString() || '0',
            icon: XCircle,
            color: 'bg-red-600'
          }
        ]);

        // Set recent requests from summary
        setRequests(data.recentRequests || []);
      } else {
        // Fallback to individual API calls if summary fails
        // Make calls sequential to avoid race conditions
        const statsResult = await eWasteRequestService.getUserStats();
        
        if (statsResult.success) {
          const data = statsResult.data;
          setStats([
            {
              title: 'Total Requests',
              value: data.totalRequests?.toString() || '0',
              icon: Package,
              color: 'bg-primary-700'
            },
            {
              title: 'Pending',
              value: data.pendingRequests?.toString() || '0',
              icon: Clock,
              color: 'bg-yellow-600'
            },
            {
              title: 'Completed',
              value: data.completedRequests?.toString() || '0',
              icon: CheckCircle,
              color: 'bg-green-600'
            },
            {
              title: 'Rejected',
              value: data.rejectedRequests?.toString() || '0',
              icon: XCircle,
              color: 'bg-red-600'
            }
          ]);
        }

        const requestsResult = await eWasteRequestService.getUserRequests(0, 5);
        if (requestsResult.success) {
          setRequests(requestsResult.data || []);
        }
      }
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to delete this request?')) {
      return;
    }

    try {
      const result = await eWasteRequestService.deleteRequest(requestId);
      if (result.success) {
        toast.success('Request deleted successfully');
        fetchDashboardData(); // Refresh data
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to delete request');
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

  // Recent requests are now loaded from API in the requests state

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-primary-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-neutral-600 mt-1 sm:mt-2 text-sm sm:text-base">
            Manage your e-waste requests and track their progress
          </p>
        </div>



        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {stats.map((stat, index) => (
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

        {/* Certificate Generation Section */}
        {(() => {
          const completedCount = parseInt(stats.find(s => s.title === 'Completed')?.value || '0');
          return completedCount >= 5 ? (
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl shadow-sm border border-green-200 mb-6 sm:mb-8">
              <div className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                    <div className="p-3 bg-green-600 rounded-full">
                      <Award className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-green-800">🎉 Achievement Unlocked!</h3>
                      <p className="text-green-700">
                        You've completed <span className="font-bold">{completedCount}</span> e-waste requests successfully!
                      </p>
                      <p className="text-sm text-green-600 mt-1">
                        Generate your Environmental Achievement Certificate
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowCertificate(true)}
                    className="flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    <Download className="h-5 w-5" />
                    <span>Generate Certificate</span>
                  </button>
                </div>
              </div>
            </div>
          ) : completedCount >= 3 ? (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl shadow-sm border border-yellow-200 mb-6 sm:mb-8">
              <div className="p-4 sm:p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-yellow-500 rounded-full">
                    <Award className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-yellow-800">Almost There! 🌟</h3>
                    <p className="text-yellow-700">
                      You've completed <span className="font-bold">{completedCount}</span> out of 5 requests.
                    </p>
                    <p className="text-sm text-yellow-600 mt-1">
                      Complete {5 - completedCount} more to unlock your Environmental Achievement Certificate!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null;
        })()}

        {/* Recent Requests */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
          <div className="p-4 sm:p-6 border-b border-neutral-200">
            <h2 className="text-base sm:text-lg font-semibold text-primary-900">Recent Requests</h2>
          </div>
          <div className="p-4 sm:p-6">
            {requests.length > 0 ? (
              <div className="space-y-4">
                {requests.map((request) => (
                  <div
                    key={request.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 bg-neutral-50 rounded-lg hover:bg-neutral-100 transition-colors space-y-3 sm:space-y-0"
                  >
                    <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1">
                      <div className="p-2 bg-primary-100 rounded-lg flex-shrink-0">
                        <Recycle className="h-4 w-4 sm:h-5 sm:w-5 text-primary-700" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-primary-900 text-sm sm:text-base truncate">
                          {request.brand} {request.model ? request.model : request.deviceType}
                        </h3>
                        <p className="text-xs sm:text-sm text-neutral-500">
                          Requested on {new Date(request.createdAt || request.submittedAt).toLocaleDateString()}
                        </p>
                        {request.description && (
                          <p className="text-xs sm:text-sm text-neutral-400 mt-1 truncate">
                            {request.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end space-x-3 sm:space-x-4">
                      <span className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusColor(request.status)} flex-shrink-0`}>
                        {request.status?.replace('_', ' ').toUpperCase()}
                      </span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => navigate(`/request/${request.id}`)}
                          className="p-1 text-neutral-600 hover:text-primary-700 transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRequest(request.id)}
                          className="p-1 text-red-600 hover:text-red-800 transition-colors"
                          title="Delete Request"
                        >
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 sm:py-12">
                <Recycle className="h-10 w-10 sm:h-12 sm:w-12 text-neutral-400 mx-auto mb-4" />
                <h3 className="text-base sm:text-lg font-medium text-primary-900 mb-2">
                  No requests yet
                </h3>
                <p className="text-sm sm:text-base text-neutral-500 mb-4 sm:mb-6 px-4 sm:px-0">
                  Start by creating your first e-waste pickup request
                </p>
                <Link
                  to="/request-pickup"
                  className="btn-primary inline-flex items-center text-sm sm:text-base"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Request
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {showCertificate && (
        <CertificateGenerator
          completedRequests={parseInt(stats.find(s => s.title === 'Completed')?.value || '0')}
          onClose={() => setShowCertificate(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;