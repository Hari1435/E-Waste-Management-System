import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { Calendar, Clock, MapPin, Package, CheckCircle, AlertCircle, Truck, User, Eye } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import DetailedRequestView from '../components/DetailedRequestView';
import { pickupOTPService } from '../services/pickupOTPService';
import OTPModal from '../components/OTPModal';
import toast from 'react-hot-toast';

const PickupPersonDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  
  // Debug: Log user data to see available fields
  console.log('Pickup Person User Data:', user);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailView, setShowDetailView] = useState(false);
  const [stats, setStats] = useState({
    totalAssigned: 0,
    completed: 0,
    pending: 0,
    inProgress: 0
  });
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otpRequestData, setOtpRequestData] = useState(null);

  useEffect(() => {
    fetchPickups();
  }, []);

  const fetchPickups = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/pickup-persons/${user.id}/scheduled-pickups`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log(`Fetched ${data.length} pickups for pickup person ID: ${user.id}`, data);
        setPickups(data);
        
        // Calculate stats
        const totalAssigned = data.length;
        const completed = data.filter(p => p.status === 'COMPLETED').length;
        const pending = data.filter(p => p.status === 'SCHEDULED').length;
        const inProgress = data.filter(p => 
          ['STARTED', 'PICKED_UP'].includes(p.status)
        ).length;
        
        setStats({ totalAssigned, completed, pending, inProgress });
        console.log('Pickup stats:', { totalAssigned, completed, pending, inProgress });
      } else {
        console.error('Failed to fetch pickups. Response status:', response.status);
        const errorData = await response.text();
        console.error('Error response:', errorData);
        toast.error('Failed to fetch pickups');
      }
    } catch (error) {
      console.error('Error fetching pickups:', error);
      toast.error('Network error');
    } finally {
      setLoading(false);
    }
  };

  const updatePickupStatus = async (pickupId, newStatus) => {
    // Find the pickup request
    const pickup = pickups.find(p => p.id === pickupId);
    if (!pickup) {
      toast.error('Pickup request not found');
      return;
    }

    // Check if OTP verification is required
    try {
      console.log('Checking OTP requirement for:', pickup.status, '->', newStatus);
      const otpCheck = await pickupOTPService.checkOTPRequired(pickup.status, newStatus);
      console.log('OTP check result:', otpCheck);
      
      if (otpCheck.otpRequired) {
        console.log('OTP required - generating OTP and showing modal');
        // Generate OTP first
        try {
          const otpResult = await pickupOTPService.generateOTP(pickupId, user.id);
          console.log('OTP generated successfully:', otpResult);
          
          // Show OTP modal for verification
          setOtpRequestData({
            pickupId,
            newStatus,
            pickup
          });
          setShowOTPModal(true);
          toast.success('OTP sent to customer email');
          return;
        } catch (otpError) {
          console.error('Error generating OTP:', otpError);
          toast.error('Failed to generate OTP. Please try again.');
          return;
        }
      }
    } catch (error) {
      console.error('Error checking OTP requirement:', error);
      toast.error('Error checking OTP requirement');
      return;
    }

    // Proceed with normal status update
    await performStatusUpdate(pickupId, newStatus);
  };

  const performStatusUpdate = async (pickupId, newStatus) => {
    setUpdatingStatus(pickupId);
    try {
      const token = localStorage.getItem('token');
      console.log('Updating pickup status:', { pickupId, newStatus });
      
      const response = await fetch(`http://localhost:8080/api/pickup-persons/pickup/${pickupId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      console.log('Status update response:', response.status, response.statusText);

      if (response.ok) {
        toast.success(`Pickup status updated to ${newStatus.replace('_', ' ')}`);
        fetchPickups(); // Refresh the list
      } else {
        const errorText = await response.text();
        console.error('Status update error response:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = { message: errorText };
        }
        
        toast.error(errorData.message || errorData.error || 'Failed to update pickup status');
      }
    } catch (error) {
      console.error('Error updating pickup status:', error);
      toast.error('Failed to update pickup status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleOTPVerification = async (verified) => {
    if (verified && otpRequestData) {
      setShowOTPModal(false);
      await performStatusUpdate(otpRequestData.pickupId, otpRequestData.newStatus);
      setOtpRequestData(null);
    }
  };


  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED':
        return 'bg-blue-100 text-blue-800';
      case 'SCHEDULED':
        return 'bg-purple-100 text-purple-800';
      case 'STARTED':
        return 'bg-indigo-100 text-indigo-800';
      case 'PICKED_UP':
        return 'bg-emerald-100 text-emerald-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not scheduled';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeSlot) => {
    switch (timeSlot) {
      case 'MORNING':
        return '9:00 AM - 12:00 PM';
      case 'AFTERNOON':
        return '1:00 PM - 5:00 PM';
      case 'EVENING':
        return '6:00 PM - 8:00 PM';
      default:
        return timeSlot;
    }
  };

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      'SCHEDULED': { status: 'STARTED', label: 'Start', fullLabel: 'Start Pickup' },
      'STARTED': { status: 'PICKED_UP', label: 'Pick Up', fullLabel: 'Mark as Picked Up' },
      'PICKED_UP': { status: 'COMPLETED', label: 'Complete', fullLabel: 'Mark as Completed' }
    };
    
    return statusFlow[currentStatus] || null;
  };

  const formatStatusDisplay = (status) => {
    switch (status) {
      case 'SCHEDULED':
        return 'Scheduled';
      case 'STARTED':
        return 'Started';
      case 'PICKED_UP':
        return 'Picked Up';
      case 'COMPLETED':
        return 'Completed';
      default:
        return status.replace('_', ' ');
    }
  };

  const viewRequestDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailView(true);
  };

  // Determine current view based on route
  const getCurrentView = () => {
    switch (location.pathname) {
      case '/pickup-requests':
        return 'requests';
      default:
        return 'dashboard';
    }
  };

  const currentView = getCurrentView();

  if (loading) {
    return <LoadingSpinner />;
  }


  // Requests View Component with separated active and completed sections
  const RequestsView = () => {
    const activePickups = pickups.filter(p => p.status !== 'COMPLETED');
    const completedPickups = pickups.filter(p => p.status === 'COMPLETED');

    return (
      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">My Pickup Requests</h1>
          <p className="text-neutral-600 mt-2 text-sm sm:text-base">Manage all your assigned pickup tasks ({pickups.length} total)</p>
        </div>

        {/* Active Pickups Section */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 mb-6">
          <div className="p-4 sm:p-6 border-b border-neutral-200">
            <h2 className="text-base sm:text-lg font-semibold text-neutral-900">Active Pickups</h2>
            <p className="text-neutral-600 mt-1 text-sm">Pickup requests currently in progress or scheduled</p>
          </div>

          <div className="p-4 sm:p-6">
            {activePickups.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                <p className="text-neutral-500 text-sm sm:text-base">No active pickups.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activePickups.map((pickup) => (
                  <div key={pickup.id} className="border border-neutral-200 rounded-lg p-4 sm:p-6 hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4">
                      <div className="flex-1 mb-4 sm:mb-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-3">
                          <h3 className="text-base sm:text-lg font-semibold text-neutral-900">
                            Request #{pickup.id}
                          </h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium w-fit ${getStatusColor(pickup.status)}`}>
                            {formatStatusDisplay(pickup.status)}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm text-neutral-600">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{pickup.userName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 flex-shrink-0" />
                            <span>{formatDate(pickup.scheduledDate || pickup.preferredDate)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 flex-shrink-0" />
                            <span>{formatTime(pickup.timeSlot)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{pickup.deviceType}</span>
                          </div>
                        </div>

                        {pickup.pickupAddress && (
                          <div className="flex items-start gap-2 mt-3 text-sm text-neutral-600">
                            <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <span className="break-words">{pickup.pickupAddress}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 sm:ml-4 w-full sm:w-auto">
                        <button
                          onClick={() => viewRequestDetails(pickup)}
                          className="inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors w-full sm:w-auto"
                        >
                          <Eye className="h-4 w-4" />
                          <span className="sm:hidden">View</span>
                          <span className="hidden sm:inline">View Details</span>
                        </button>
                        
                        {getNextStatus(pickup.status) && (
                          <button
                            onClick={() => updatePickupStatus(pickup.id, getNextStatus(pickup.status).status)}
                            disabled={updatingStatus === pickup.id}
                            className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-white rounded-lg transition-colors w-full sm:w-auto ${
                              updatingStatus === pickup.id 
                                ? 'bg-gray-400 cursor-not-allowed' 
                                : pickup.status === 'SCHEDULED' ? 'bg-blue-600 hover:bg-blue-700' :
                                  pickup.status === 'STARTED' ? 'bg-indigo-600 hover:bg-indigo-700' :
                                  pickup.status === 'PICKED_UP' ? 'bg-emerald-600 hover:bg-emerald-700' :
                                  'bg-gray-600 hover:bg-gray-700'
                            }`}
                          >
                            {updatingStatus === pickup.id ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span className="hidden sm:inline">Processing...</span>
                                <span className="sm:hidden">Loading...</span>
                              </>
                            ) : (
                              <>
                                {pickup.status === 'SCHEDULED' && <Truck className="h-4 w-4" />}
                                {pickup.status === 'STARTED' && <Package className="h-4 w-4" />}
                                {pickup.status === 'PICKED_UP' && <CheckCircle className="h-4 w-4" />}
                                <span className="hidden sm:inline">{getNextStatus(pickup.status).fullLabel}</span>
                                <span className="sm:hidden">{getNextStatus(pickup.status).label}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Completed Pickups Section */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
          <div className="p-4 sm:p-6 border-b border-neutral-200">
            <h2 className="text-base sm:text-lg font-semibold text-neutral-900">Completed Pickups</h2>
            <p className="text-neutral-600 mt-1 text-sm">Successfully completed pickup requests</p>
          </div>

          <div className="p-4 sm:p-6">
            {completedPickups.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                <p className="text-neutral-500 text-sm sm:text-base">No completed pickups yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {completedPickups.map((pickup) => (
                  <div key={pickup.id} className="border border-neutral-200 rounded-lg p-4 sm:p-6 bg-green-50 hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4">
                      <div className="flex-1 mb-4 sm:mb-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-3">
                          <h3 className="text-base sm:text-lg font-semibold text-neutral-900">
                            Request #{pickup.id}
                          </h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium w-fit ${getStatusColor(pickup.status)}`}>
                            {formatStatusDisplay(pickup.status)}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm text-neutral-600">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{pickup.userName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 flex-shrink-0" />
                            <span>{formatDate(pickup.scheduledDate || pickup.preferredDate)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 flex-shrink-0" />
                            <span>{formatTime(pickup.timeSlot)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{pickup.deviceType}</span>
                          </div>
                        </div>

                        {pickup.pickupAddress && (
                          <div className="flex items-start gap-2 mt-3 text-sm text-neutral-600">
                            <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <span className="break-words">{pickup.pickupAddress}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 sm:ml-4 w-full sm:w-auto">
                        <button
                          onClick={() => viewRequestDetails(pickup)}
                          className="inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors w-full sm:w-auto"
                        >
                          <Eye className="h-4 w-4" />
                          <span className="sm:hidden">View</span>
                          <span className="hidden sm:inline">View Details</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      
      {/* OTP Modal (Portal) - ensure it's available on requests page */}
      <OTPModal
        isOpen={showOTPModal}
        onClose={() => {
          setShowOTPModal(false);
          setOtpRequestData(null);
        }}
        onVerify={handleOTPVerification}
        otpRequestData={otpRequestData}
        user={user}
        pickupOTPService={pickupOTPService}
        toast={toast}
      />

      {/* Detailed Request View Modal - Add to RequestsView */}
      {showDetailView && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-primary-900">Request Details</h2>
                <button
                  onClick={() => setShowDetailView(false)}
                  className="text-neutral-400 hover:text-neutral-600"
                >
                  ✕
                </button>
              </div>
              <DetailedRequestView 
                request={selectedRequest} 
                pickupPerson={user}
              />
            </div>
          </div>
        </div>
      )}
      </div>
    );
  };

  // Render based on current view
  if (currentView === 'requests') {
    return <RequestsView />;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="h-10 w-10 sm:h-12 sm:w-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Truck className="h-5 w-5 sm:h-6 sm:w-6 text-primary-600" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-2xl font-bold text-neutral-900 truncate">
                  Welcome, {user?.name || user?.fullName || `${user?.firstName} ${user?.lastName}` || 'Pickup Person'}
                </h1>
                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-neutral-600 text-sm sm:text-base">
                  <p>Pickup Person Dashboard</p>
                  {(user?.employeeId || user?.id) && (
                    <p className="flex items-center space-x-1">
                      <User className="h-4 w-4" />
                      <span>Employee ID: EWPP{user?.employeeId || user?.id}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-xs sm:text-sm text-neutral-600 bg-primary-50 px-3 py-2 rounded-lg w-fit border border-primary-200">
              <User className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 text-primary-600" />
              <span className="font-medium">ID: EWPP{user?.employeeId || user?.id || '0'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg border border-neutral-200 p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-neutral-600 truncate">Total Assigned</p>
                <p className="text-lg sm:text-2xl font-bold text-neutral-900">{stats.totalAssigned}</p>
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-blue-100 flex-shrink-0">
                <Package className="h-4 w-4 sm:h-6 sm:w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-neutral-200 p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-neutral-600 truncate">Completed</p>
                <p className="text-lg sm:text-2xl font-bold text-neutral-900">{stats.completed}</p>
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-green-100 flex-shrink-0">
                <CheckCircle className="h-4 w-4 sm:h-6 sm:w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-neutral-200 p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-neutral-600 truncate">Pending</p>
                <p className="text-lg sm:text-2xl font-bold text-neutral-900">{stats.pending}</p>
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-yellow-100 flex-shrink-0">
                <Clock className="h-4 w-4 sm:h-6 sm:w-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-neutral-200 p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-neutral-600 truncate">In Progress</p>
                <p className="text-lg sm:text-2xl font-bold text-neutral-900">{stats.inProgress}</p>
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-orange-100 flex-shrink-0">
                <AlertCircle className="h-4 w-4 sm:h-6 sm:w-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Active Pickups List */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
          <div className="p-4 sm:p-6 border-b border-neutral-200">
            <h2 className="text-base sm:text-lg font-semibold text-neutral-900">Your Active Pickups</h2>
            <p className="text-neutral-600 mt-1 text-sm">Manage your assigned pickup tasks</p>
          </div>

          <div className="p-4 sm:p-6">
            {pickups.filter(p => p.status !== 'COMPLETED').length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                <p className="text-neutral-500 text-sm sm:text-base">No active pickups.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pickups.filter(p => p.status !== 'COMPLETED').map((pickup) => (
                  <div key={pickup.id} className="border border-neutral-200 rounded-lg p-4 sm:p-6 hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4">
                      <div className="flex-1 mb-4 sm:mb-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-3">
                          <h3 className="text-base sm:text-lg font-semibold text-neutral-900">
                            Request #{pickup.id}
                          </h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium w-fit ${getStatusColor(pickup.status)}`}>
                            {formatStatusDisplay(pickup.status)}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm text-neutral-600">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{pickup.userName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 flex-shrink-0" />
                            <span>{formatDate(pickup.scheduledDate || pickup.preferredDate)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 flex-shrink-0" />
                            <span>{formatTime(pickup.timeSlot)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 flex-shrink-0" />
                            <span className="truncate">{pickup.deviceType} (Qty: {pickup.quantity})</span>
                          </div>
                        </div>
                        
                        {pickup.pickupAddress && (
                          <div className="mt-3 flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-neutral-400 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-neutral-600 break-words">{pickup.pickupAddress}</span>
                          </div>
                        )}
                        
                        {pickup.adminNotes && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm text-blue-800">
                              <strong>Admin Notes:</strong> {pickup.adminNotes}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-2 sm:ml-4 w-full sm:w-auto">
                        <button
                          onClick={() => viewRequestDetails(pickup)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2 bg-primary-600 text-white text-sm rounded hover:bg-primary-700 transition-colors w-full sm:w-auto"
                        >
                          <Eye className="h-3 w-3" />
                          <span className="sm:hidden">View</span>
                          <span className="hidden sm:inline">View Details</span>
                        </button>
                        {getNextStatus(pickup.status) && (
                          <button
                            onClick={() => updatePickupStatus(pickup.id, getNextStatus(pickup.status).status)}
                            disabled={updatingStatus === pickup.id}
                            className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-white rounded-lg transition-colors w-full sm:w-auto ${
                              updatingStatus === pickup.id 
                                ? 'bg-gray-400 cursor-not-allowed' 
                                : pickup.status === 'SCHEDULED' ? 'bg-blue-600 hover:bg-blue-700' :
                                  pickup.status === 'STARTED' ? 'bg-indigo-600 hover:bg-indigo-700' :
                                  pickup.status === 'PICKED_UP' ? 'bg-emerald-600 hover:bg-emerald-700' :
                                  'bg-gray-600 hover:bg-gray-700'
                            }`}
                          >
                            {updatingStatus === pickup.id ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span className="hidden sm:inline">Processing...</span>
                                <span className="sm:hidden">Loading...</span>
                              </>
                            ) : (
                              <>
                                {pickup.status === 'SCHEDULED' && <Truck className="h-4 w-4" />}
                                {pickup.status === 'STARTED' && <Package className="h-4 w-4" />}
                                {pickup.status === 'PICKED_UP' && <CheckCircle className="h-4 w-4" />}
                                <span className="hidden sm:inline">{getNextStatus(pickup.status).fullLabel}</span>
                                <span className="sm:hidden">{getNextStatus(pickup.status).label}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detailed Request View Modal */}
      {showDetailView && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-primary-900">Request Details</h2>
                <button
                  onClick={() => setShowDetailView(false)}
                  className="text-neutral-400 hover:text-neutral-600"
                >
                  ✕
                </button>
              </div>
              <DetailedRequestView 
                request={selectedRequest} 
                pickupPerson={user}
              />
            </div>
          </div>
        </div>
      )}

      {/* OTP Modal for Dashboard View */}
      <OTPModal
        isOpen={showOTPModal}
        onClose={() => {
          setShowOTPModal(false);
          setOtpRequestData(null);
        }}
        onVerify={handleOTPVerification}
        otpRequestData={otpRequestData}
        user={user}
        pickupOTPService={pickupOTPService}
        toast={toast}
      />
    </div>
  );
};

export default PickupPersonDashboard;
