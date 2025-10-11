import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Package, 
  Calendar, 
  User, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Filter,
  Search,
  Download,
  Truck
} from 'lucide-react';
import toast from 'react-hot-toast';
import adminService from '../services/adminService';
import PickupPersonSelector from '../components/PickupPersonSelector';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ImageModal from '../components/ImageModal';
import MapView from '../components/MapView';

const AdminRequestManagement = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showPickupSelector, setShowPickupSelector] = useState(false);
  const [requestToAssign, setRequestToAssign] = useState(null);
  const [modalImage, setModalImage] = useState(null);
  
  // Loading states for individual buttons
  const [buttonLoading, setButtonLoading] = useState({});
  
  const setButtonLoadingState = (requestId, action, isLoading) => {
    setButtonLoading(prev => ({
      ...prev,
      [`${requestId}-${action}`]: isLoading
    }));
  };

  // Debug modal state
  React.useEffect(() => {
    console.log('🔍 Admin modalImage state:', modalImage);
  }, [modalImage]);
  const [filters, setFilters] = useState({
    status: '',
    deviceType: '',
    dateFrom: '',
    dateTo: '',
    userEmail: '',
    page: 0,
    size: 10,
    sortBy: 'createdAt',
    sortDir: 'desc'
  });

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'REJECTED', label: 'Rejected' },
    { value: 'SCHEDULED', label: 'Scheduled' },
    { value: 'IN_PROGRESS', label: 'In Progress' },
    { value: 'COMPLETED', label: 'Completed' }
  ];

  const deviceTypes = [
    'Smartphone', 'Laptop', 'Desktop', 'Tablet', 'Television', 
    'Refrigerator', 'Washing Machine', 'Air Conditioner', 'Other'
  ];

  useEffect(() => {
    fetchRequests();
  }, [filters]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAllRequests(filters);
      console.log('API Response:', response); // Debug log
      
      // Handle different response structures
      let requestsData = [];
      
      // Check if response has content directly (Spring Boot Page response)
      if (response?.content && Array.isArray(response.content)) {
        requestsData = response.content;
        console.log('Using response.content:', requestsData.length, 'items');
      } 
      // Check if response.data has content
      else if (response?.data?.content && Array.isArray(response.data.content)) {
        requestsData = response.data.content;
        console.log('Using response.data.content:', requestsData.length, 'items');
      } 
      // Check if response.data is an array
      else if (Array.isArray(response?.data)) {
        requestsData = response.data;
        console.log('Using response.data array:', requestsData.length, 'items');
      } 
      // Check if response is directly an array
      else if (Array.isArray(response)) {
        requestsData = response;
        console.log('Using direct response array:', requestsData.length, 'items');
      }
      
      console.log('Final requests data:', requestsData);
      setRequests(requestsData || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error('Failed to fetch requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus, additionalData = {}) => {
    const action = newStatus.toLowerCase();
    setButtonLoadingState(requestId, action, true);
    
    try {
      let response;
      
      switch (newStatus) {
        case 'APPROVED':
          response = await adminService.approveRequest(requestId);
          break;
        case 'REJECTED':
          // Navigate to rejection page instead of using prompt
          navigate(`/admin/requests/${requestId}/reject`);
          return; // Exit early since we're navigating away
        case 'SCHEDULED':
          const scheduleData = await promptScheduleData();
          if (!scheduleData) return;
          response = await adminService.schedulePickup(requestId, scheduleData);
          break;
        case 'IN_PROGRESS':
          response = await adminService.startPickup(requestId);
          break;
        case 'COMPLETED':
          response = await adminService.completePickup(requestId);
          break;
        default:
          return;
      }

      toast.success(`Request ${newStatus.toLowerCase()} successfully`);
      fetchRequests();
    } catch (error) {
      console.error('Error updating request status:', error);
      toast.error('Failed to update request status');
    } finally {
      setButtonLoadingState(requestId, action, false);
    }
  };

  const promptScheduleData = () => {
    return new Promise((resolve) => {
      const scheduledDate = prompt('Enter scheduled date (YYYY-MM-DD):');
      if (!scheduledDate) {
        resolve(null);
        return;
      }
      
      const pickupPersonnel = prompt('Enter pickup personnel name:');
      if (!pickupPersonnel) {
        resolve(null);
        return;
      }
      
      const pickupPersonEmail = prompt('Enter pickup personnel email:');
      if (!pickupPersonEmail) {
        resolve(null);
        return;
      }
      
      const adminNotes = prompt('Enter any additional notes (optional):');
      
      resolve({
        scheduledDate,
        pickupPersonnel: pickupPersonnel || '',
        pickupPersonEmail: pickupPersonEmail || '',
        adminNotes: adminNotes || ''
      });
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      SCHEDULED: 'bg-purple-100 text-purple-800',
      IN_PROGRESS: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-emerald-100 text-emerald-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      PENDING: <Clock className="h-4 w-4" />,
      APPROVED: <CheckCircle className="h-4 w-4" />,
      REJECTED: <XCircle className="h-4 w-4" />,
      SCHEDULED: <Calendar className="h-4 w-4" />,
      IN_PROGRESS: <AlertCircle className="h-4 w-4" />,
      COMPLETED: <CheckCircle className="h-4 w-4" />
    };
    return icons[status] || <Package className="h-4 w-4" />;
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 0 // Reset to first page when filtering
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      deviceType: '',
      dateFrom: '',
      dateTo: '',
      userEmail: '',
      page: 0,
      size: 10,
      sortBy: 'createdAt',
      sortDir: 'desc'
    });
  };

  const viewRequestDetails = (request) => {
    setSelectedRequest(request);
    setShowModal(true);
  };

  const openPickupAssignment = (request) => {
    setRequestToAssign(request);
    setShowPickupSelector(true);
  };

  const handlePickupAssignment = (updatedRequest) => {
    setShowPickupSelector(false);
    setRequestToAssign(null);
    fetchRequests(); // Refresh the list
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading requests..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary-900 mb-2">Request Management</h1>
          <p className="text-neutral-600">Manage and track all e-waste collection requests</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-primary-900 flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </h2>
            <button
              onClick={clearFilters}
              className="text-sm text-primary-600 hover:text-primary-800"
            >
              Clear All
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Device Type</label>
              <select
                value={filters.deviceType}
                onChange={(e) => handleFilterChange('deviceType', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">All Devices</option>
                {deviceTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">From Date</label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">To Date</label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="mt-4">
            <label className="block text-sm font-medium text-neutral-700 mb-1">Search by User Email</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="email"
                value={filters.userEmail}
                onChange={(e) => handleFilterChange('userEmail', e.target.value)}
                placeholder="Enter user email..."
                className="w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
          <div className="p-6 border-b border-neutral-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-primary-900">
                Requests ({requests.length})
              </h2>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                <p className="mt-2 text-neutral-500">Loading requests...</p>
              </div>
            ) : requests.length > 0 ? (
              <table className="w-full">
                <thead className="bg-neutral-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Request</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Device</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-neutral-200">
                  {requests.map((request) => (
                    <tr key={request.id} className="hover:bg-neutral-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-primary-900">#{request.id}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <User className="h-4 w-4 text-neutral-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">
                              {request.userName || 'Unknown'}
                            </div>
                            <div className="text-sm text-neutral-500">{request.userEmail}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Package className="h-4 w-4 text-neutral-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">
                              {request.brand} {request.deviceType}
                            </div>
                            <div className="text-sm text-neutral-500">{request.condition}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                          {getStatusIcon(request.status)}
                          <span className="ml-1">{request.status?.replace('_', ' ')}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                        {new Date(request.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => viewRequestDetails(request)}
                            className="inline-flex items-center px-2 py-1 text-xs font-medium text-primary-600 hover:text-primary-900 border border-primary-200 rounded hover:bg-primary-50 transition-colors"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </button>
                          
                          {request.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleStatusUpdate(request.id, 'APPROVED')}
                                disabled={buttonLoading[`${request.id}-approved`]}
                                className="inline-flex items-center px-3 py-1 text-xs font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
                              >
                                {buttonLoading[`${request.id}-approved`] ? (
                                  <>
                                    <LoadingSpinner size="small" />
                                    <span className="ml-1">Approving...</span>
                                  </>
                                ) : (
                                  'Approve'
                                )}
                              </button>
                              <button
                                onClick={() => handleStatusUpdate(request.id, 'REJECTED')}
                                disabled={buttonLoading[`${request.id}-rejected`]}
                                className="inline-flex items-center px-3 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
                              >
                                {buttonLoading[`${request.id}-rejected`] ? (
                                  <>
                                    <LoadingSpinner size="small" />
                                    <span className="ml-1">Rejecting...</span>
                                  </>
                                ) : (
                                  'Reject'
                                )}
                              </button>
                            </>
                          )}
                          
                          {request.status === 'APPROVED' && (
                            <button
                              onClick={() => openPickupAssignment(request)}
                              className="inline-flex items-center px-3 py-1 text-xs font-medium text-white bg-purple-600 hover:bg-purple-700 rounded transition-colors"
                            >
                              <Truck className="h-3 w-3 mr-1" />
                              Assign
                            </button>
                          )}
                          
                          {request.status === 'IN_PROGRESS' && (
                            <button
                              onClick={() => handleStatusUpdate(request.id, 'COMPLETED')}
                              disabled={buttonLoading[`${request.id}-completed`]}
                              className="inline-flex items-center px-3 py-1 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
                            >
                              {buttonLoading[`${request.id}-completed`] ? (
                                <>
                                  <LoadingSpinner size="small" />
                                  <span className="ml-1">Completing...</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Complete
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center">
                <Package className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-neutral-900 mb-2">No requests found</h3>
                <p className="text-neutral-500">No requests match your current filters.</p>
              </div>
            )}
          </div>
        </div>

        {/* Request Details Modal */}
        {showModal && selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-neutral-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-primary-900">
                    Request Details #{selectedRequest.id}
                  </h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-neutral-400 hover:text-neutral-600"
                  >
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Request Info */}
                <div>
                  <h4 className="font-medium text-neutral-900 mb-3">Request Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-neutral-500">Status:</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${getStatusColor(selectedRequest.status)}`}>
                        {selectedRequest.status?.replace('_', ' ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500">Created:</span>
                      <span className="ml-2 text-neutral-900">
                        {new Date(selectedRequest.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Device Details */}
                <div>
                  <h4 className="font-medium text-neutral-900 mb-3">Device Details</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-neutral-500">Brand:</span>
                      <span className="ml-2 text-neutral-900">{selectedRequest.brand}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">Type:</span>
                      <span className="ml-2 text-neutral-900">{selectedRequest.deviceType}</span>
                    </div>
                    {selectedRequest.model && (
                      <div>
                        <span className="text-neutral-500">Model:</span>
                        <span className="ml-2 text-neutral-900">{selectedRequest.model}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-neutral-500">Condition:</span>
                      <span className="ml-2 text-neutral-900">
                        {selectedRequest.condition?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500">Quantity:</span>
                      <span className="ml-2 text-neutral-900">{selectedRequest.quantity || 1}</span>
                    </div>
                    {selectedRequest.age && (
                      <div>
                        <span className="text-neutral-500">Age:</span>
                        <span className="ml-2 text-neutral-900">{selectedRequest.age}</span>
                      </div>
                    )}
                  </div>
                  {selectedRequest.description && (
                    <div className="mt-3">
                      <span className="text-neutral-500">Description:</span>
                      <p className="mt-1 text-neutral-900">{selectedRequest.description}</p>
                    </div>
                  )}
                </div>

                {/* User Details */}
                <div>
                  <h4 className="font-medium text-neutral-900 mb-3">User Information</h4>
                  <div className="grid grid-cols-1 gap-2 text-sm">
                    <div>
                      <span className="text-neutral-500">Name:</span>
                      <span className="ml-2 text-neutral-900">{selectedRequest.userName || 'Not provided'}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">Email:</span>
                      <span className="ml-2 text-neutral-900">{selectedRequest.userEmail}</span>
                    </div>
                  </div>
                </div>

                {/* Pickup Details */}
                <div>
                  <h4 className="font-medium text-neutral-900 mb-3">Pickup Information</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-neutral-500">Pickup Address:</span>
                      <p className="mt-1 text-neutral-900">{selectedRequest.pickupAddress || selectedRequest.address || 'Not provided'}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedRequest.preferredDate && (
                        <div>
                          <span className="text-neutral-500">Preferred Date:</span>
                          <span className="ml-2 text-neutral-900">
                            {new Date(selectedRequest.preferredDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {selectedRequest.timeSlot && (
                        <div>
                          <span className="text-neutral-500">Time Slot:</span>
                          <span className="ml-2 text-neutral-900">
                            {selectedRequest.timeSlot?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Pickup Location Map */}
                {(selectedRequest.pickupAddress || selectedRequest.address) && (
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-3">Pickup Location</h4>
                    <MapView 
                      address={selectedRequest.pickupAddress || selectedRequest.address}
                      title="E-Waste Pickup Location"
                      className="w-full"
                    />
                  </div>
                )}

                {/* Images */}
                {selectedRequest.imageUrls && selectedRequest.imageUrls.length > 0 && (
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-3">Images ({selectedRequest.imageUrls.length})</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedRequest.imageUrls.map((url, index) => (
                        <div 
                          key={index} 
                          className="relative group cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            console.log('🖼️ Admin modal image clicked:', url);
                            setModalImage({
                              url: url,
                              label: `Device Image ${index + 1}`,
                              type: `device_image_${index + 1}`
                            });
                          }}
                        >
                          <img
                            src={url}
                            alt={`Device ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg border border-neutral-200 hover:opacity-90 transition-all duration-200 hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center rounded-lg">
                            <Eye className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Admin Notes */}
                {selectedRequest.adminNotes && (
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-3">Admin Notes</h4>
                    <p className="text-sm text-neutral-700 bg-neutral-50 p-3 rounded-lg">
                      {selectedRequest.adminNotes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Pickup Person Selector Modal */}
        {showPickupSelector && requestToAssign && (
          <PickupPersonSelector
            isOpen={showPickupSelector}
            onClose={() => {
              setShowPickupSelector(false);
              setRequestToAssign(null);
            }}
            onAssign={handlePickupAssignment}
            requestId={requestToAssign.id}
            requestLocation={requestToAssign.pickupAddress || requestToAssign.address}
          />
        )}

        {/* Debug info */}
        {modalImage && (
          <div className="fixed bottom-4 right-4 bg-red-600 text-white p-2 rounded text-xs z-[70]">
            Admin Modal State: Active
          </div>
        )}

        {/* Image Modal */}
        <ImageModal
          isOpen={!!modalImage}
          onClose={() => setModalImage(null)}
          imageUrl={modalImage?.url}
          imageLabel={modalImage?.label}
          imageType={modalImage?.type}
        />
      </div>
    </div>
  );
};

export default AdminRequestManagement;
