import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eWasteRequestService from '../services/ewasteService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  ArrowLeft,
  Package,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  FileText,
  Image as ImageIcon,
  Download,
  Trash2,
  AlertCircle,
  CheckCircle,
  XCircle,
  Eye,
  Truck
} from 'lucide-react';
import toast from 'react-hot-toast';
import ImageModal from '../components/ImageModal';

const RequestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState(null);
  const [modalImage, setModalImage] = useState(null);


  useEffect(() => {
    if (id) {
      fetchRequestDetails();
    }
  }, [id]);

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      const result = await eWasteRequestService.getRequestById(id);
      
      if (result.success) {
        setRequest(result.data);
      } else {
        toast.error(result.message || 'Failed to fetch request details');
        navigate('/my-requests');
      }
    } catch (error) {
      toast.error('Failed to load request details');
      navigate('/my-requests');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRequest = async () => {
    if (!window.confirm('Are you sure you want to delete this request?')) {
      return;
    }

    try {
      const result = await eWasteRequestService.deleteRequest(id);
      if (result.success) {
        toast.success('Request deleted successfully');
        navigate('/my-requests');
      } else {
        toast.error(result.message || 'Failed to delete request');
      }
    } catch (error) {
      toast.error('Failed to delete request');
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      case 'approved':
        return 'text-blue-700 bg-blue-100 border-blue-200';
      case 'scheduled':
        return 'text-purple-700 bg-purple-100 border-purple-200';
      case 'in_progress':
        return 'text-indigo-700 bg-indigo-100 border-indigo-200';
      case 'completed':
        return 'text-green-700 bg-green-100 border-green-200';
      case 'rejected':
        return 'text-red-700 bg-red-100 border-red-200';
      case 'cancelled':
        return 'text-gray-700 bg-gray-100 border-gray-200';
      default:
        return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return <Clock className="h-5 w-5" />;
      case 'approved':
      case 'scheduled':
        return <CheckCircle className="h-5 w-5" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5" />;
      case 'rejected':
      case 'cancelled':
        return <XCircle className="h-5 w-5" />;
      default:
        return <AlertCircle className="h-5 w-5" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDateOnly = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatStatus = (status) => {
    if (!status) return 'Unknown';
    return status.replace('_', ' ').toUpperCase();
  };

  const formatTimeSlot = (timeSlot) => {
    switch (timeSlot?.toLowerCase()) {
      case 'morning':
        return 'Morning (9 AM - 12 PM)';
      case 'afternoon':
        return 'Afternoon (12 PM - 5 PM)';
      case 'evening':
        return 'Evening (5 PM - 8 PM)';
      default:
        return timeSlot || 'N/A';
    }
  };

  const formatCondition = (condition) => {
    switch (condition?.toLowerCase()) {
      case 'working':
        return 'Working';
      case 'partially_working':
        return 'Partially Working';
      case 'not_working':
        return 'Not Working';
      case 'unknown':
        return 'Unknown';
      default:
        return condition || 'N/A';
    }
  };

  const openImageModal = (imageUrl, index) => {
    setModalImage({
      url: imageUrl,
      label: `Device Image ${index + 1}`,
      type: `device_image_${index + 1}`
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 text-neutral-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-primary-900 mb-2">Request Not Found</h2>
          <p className="text-neutral-500 mb-6">The requested e-waste pickup request could not be found.</p>
          <Link
            to="/my-requests"
            className="inline-flex items-center px-4 py-2 bg-primary-700 text-white rounded-lg hover:bg-primary-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Requests
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-4 mb-4">
            <button
              onClick={() => navigate('/my-requests')}
              className="flex items-center text-neutral-600 hover:text-primary-700 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to My Requests
            </button>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-primary-900">
                Request #{request.id}
              </h1>
              <p className="text-neutral-600 mt-1">
                {request.brand} {request.model || request.deviceType}
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 px-4 py-2 rounded-full border font-medium ${getStatusColor(request.status)}`}>
                {getStatusIcon(request.status)}
                <span>{formatStatus(request.status)}</span>
              </div>
              
              {request.status === 'PENDING' && (
                <button
                  onClick={handleDeleteRequest}
                  className="flex items-center px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete Request"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Device Information */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <Package className="h-6 w-6 text-primary-700" />
                </div>
                <h2 className="text-xl font-semibold text-primary-900">Device Information</h2>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Device Type</label>
                  <p className="text-neutral-900">{request.deviceType}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Brand</label>
                  <p className="text-neutral-900">{request.brand}</p>
                </div>
                
                {request.model && (
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Model</label>
                    <p className="text-neutral-900">{request.model}</p>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Condition</label>
                  <p className="text-neutral-900">{formatCondition(request.condition)}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Quantity</label>
                  <p className="text-neutral-900">{request.quantity}</p>
                </div>
              </div>
              
              {request.description && (
                <div className="mt-6">
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Description</label>
                  <p className="text-neutral-900 p-3 bg-neutral-50 rounded-lg">{request.description}</p>
                </div>
              )}
            </div>

            {/* Pickup Information */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MapPin className="h-6 w-6 text-blue-700" />
                </div>
                <h2 className="text-xl font-semibold text-primary-900">Pickup Information</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Pickup Address</label>
                  <p className="text-neutral-900 p-3 bg-neutral-50 rounded-lg">{request.pickupAddress}</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Preferred Date</label>
                    <p className="text-neutral-900">{formatDateOnly(request.preferredDate)}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Time Slot</label>
                    <p className="text-neutral-900">{formatTimeSlot(request.timeSlot)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Images */}
            {request.imageUrls && request.imageUrls.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <ImageIcon className="h-6 w-6 text-green-700" />
                  </div>
                  <h2 className="text-xl font-semibold text-primary-900">Device Photos</h2>
                  <span className="text-sm text-neutral-500">({request.imageUrls.length} images)</span>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-4">
                  {request.imageUrls.map((imageUrl, index) => (
                    <div 
                      key={index} 
                      className="relative group cursor-pointer"
                      onClick={() => openImageModal(imageUrl, index)}
                    >
                      <img
                        src={imageUrl}
                        alt={`Device ${index + 1}`}
                        className="w-full h-20 sm:h-24 md:h-28 lg:h-32 object-cover rounded-lg border border-neutral-200 hover:opacity-90 transition-all duration-200 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center rounded-lg">
                        <Eye className="h-5 w-5 sm:h-6 sm:w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                      </div>
                      <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-white bg-opacity-80 rounded-full p-0.5 sm:p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Eye className="h-3 w-3 sm:h-4 sm:w-4 text-neutral-600" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Request Status */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
              <h3 className="text-lg font-semibold text-primary-900 mb-4">Request Status</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-600">Current Status:</span>
                  <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(request.status)}`}>
                    {getStatusIcon(request.status)}
                    <span>{formatStatus(request.status)}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-600">Created:</span>
                  <span className="text-sm text-neutral-900">{formatDate(request.createdAt)}</span>
                </div>
                
                {request.updatedAt && request.updatedAt !== request.createdAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Last Updated:</span>
                    <span className="text-sm text-neutral-900">{formatDate(request.updatedAt)}</span>
                  </div>
                )}
                
                {request.scheduledDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Scheduled:</span>
                    <span className="text-sm text-neutral-900">{formatDate(request.scheduledDate)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Information */}
            {request.userName && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <h3 className="text-lg font-semibold text-primary-900 mb-4">Contact Information</h3>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <User className="h-4 w-4 text-neutral-500" />
                    <span className="text-sm text-neutral-900">{request.userName}</span>
                  </div>
                  
                  {request.userEmail && (
                    <div className="flex items-center space-x-3">
                      <Mail className="h-4 w-4 text-neutral-500" />
                      <span className="text-sm text-neutral-900">{request.userEmail}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Assigned Pickup Person */}
            {(request.pickupPersonName || request.pickupPersonEmail || request.pickupPersonPhone || request.assignedPickupPerson) && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Truck className="h-5 w-5 text-green-700" />
                  </div>
                  <h3 className="text-lg font-semibold text-primary-900">Assigned Pickup Person</h3>
                </div>
                
                <div className="space-y-3">
                  {(request.pickupPersonName || request.assignedPickupPerson?.fullName) && (
                    <div className="flex items-center space-x-3">
                      <User className="h-4 w-4 text-neutral-500" />
                      <span className="text-sm text-neutral-900">
                        {request.pickupPersonName || request.assignedPickupPerson?.fullName}
                      </span>
                    </div>
                  )}
                  
                  {(request.pickupPersonEmail || request.assignedPickupPerson?.email) && (
                    <div className="flex items-center space-x-3">
                      <Mail className="h-4 w-4 text-neutral-500" />
                      <span className="text-sm text-neutral-900">
                        {request.pickupPersonEmail || request.assignedPickupPerson?.email}
                      </span>
                    </div>
                  )}
                  
                  {(request.pickupPersonPhone || request.assignedPickupPerson?.phoneNumber) && (
                    <div className="flex items-center space-x-3">
                      <Phone className="h-4 w-4 text-neutral-500" />
                      <span className="text-sm text-neutral-900">
                        {request.pickupPersonPhone || request.assignedPickupPerson?.phoneNumber}
                      </span>
                    </div>
                  )}
                  
                  {(request.assignedPickupPerson?.employeeId) && (
                    <div className="flex items-center space-x-3">
                      <FileText className="h-4 w-4 text-neutral-500" />
                      <span className="text-sm text-neutral-600">Employee ID:</span>
                      <span className="text-sm text-neutral-900">
                        {request.assignedPickupPerson.employeeId}
                      </span>
                    </div>
                  )}
                  
                  {request.assignedAt && (
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-4 w-4 text-neutral-500" />
                      <span className="text-sm text-neutral-600">Assigned on:</span>
                      <span className="text-sm text-neutral-900">
                        {formatDate(request.assignedAt)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Admin Notes */}
            {request.adminNotes && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-3">Admin Notes</h3>
                <p className="text-sm text-blue-800">{request.adminNotes}</p>
              </div>
            )}

            {/* Rejection Reason */}
            {request.rejectionReason && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-red-900 mb-3">Rejection Reason</h3>
                <p className="text-sm text-red-800">{request.rejectionReason}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Modal */}
      <ImageModal
        isOpen={!!modalImage}
        onClose={() => setModalImage(null)}
        imageUrl={modalImage?.url}
        imageLabel={modalImage?.label}
        imageType={modalImage?.type}
      />

    </div>
  );
};

export default RequestDetails;