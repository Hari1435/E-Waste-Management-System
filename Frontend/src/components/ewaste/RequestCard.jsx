import React from 'react';
import { 
  Calendar, 
  MapPin, 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Trash2,
  Eye
} from 'lucide-react';

const RequestCard = ({ request, onDelete, onView, showActions = true }) => {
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
        return <Clock className="h-4 w-4" />;
      case 'approved':
      case 'scheduled':
        return <CheckCircle className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'rejected':
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatStatus = (status) => {
    if (!status) return 'Unknown';
    return status.replace('_', ' ').toUpperCase();
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-lg p-4 sm:p-6 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 space-y-3 sm:space-y-0">
        <div className="flex items-center space-x-3 min-w-0 flex-1">
          <div className="p-2 bg-primary-100 rounded-lg flex-shrink-0">
            <Package className="h-4 w-4 sm:h-5 sm:w-5 text-primary-700" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-primary-900 text-sm sm:text-base truncate">
              {request.brand} {request.model || request.deviceType}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500">
              Qty: {request.quantity} • {request.condition}
            </p>
          </div>
        </div>
        
        <div className={`flex items-center space-x-1 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium border flex-shrink-0 ${getStatusColor(request.status)}`}>
          {getStatusIcon(request.status)}
          <span className="hidden sm:inline">{formatStatus(request.status)}</span>
          <span className="sm:hidden">{formatStatus(request.status).split(' ')[0]}</span>
        </div>
      </div>

      {request.description && (
        <p className="text-xs sm:text-sm text-neutral-600 mb-4 line-clamp-2">
          {request.description}
        </p>
      )}

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-xs sm:text-sm text-neutral-500">
          <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
          <span className="truncate">Requested: {formatDate(request.createdAt)}</span>
        </div>
        
        {request.preferredDate && (
          <div className="flex items-center text-xs sm:text-sm text-neutral-500">
            <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-2 flex-shrink-0" />
            <span className="truncate">Preferred: {formatDate(request.preferredDate)}</span>
          </div>
        )}
        
        {request.pickupAddress && (
          <div className="flex items-start text-xs sm:text-sm text-neutral-500">
            <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-2 mt-0.5 flex-shrink-0" />
            <span className="line-clamp-2 min-w-0">{request.pickupAddress}</span>
          </div>
        )}
      </div>

      {request.imageUrls && request.imageUrls.length > 0 && (
        <div className="mb-4">
          <p className="text-xs sm:text-sm text-neutral-500 mb-2">
            {request.imageUrls.length} image(s) attached
          </p>
          <div className="flex space-x-2">
            {request.imageUrls.slice(0, 3).map((url, index) => (
              <img
                key={index}
                src={url}
                alt={`Device ${index + 1}`}
                className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded border border-neutral-200"
              />
            ))}
            {request.imageUrls.length > 3 && (
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-neutral-100 rounded border border-neutral-200 flex items-center justify-center text-xs text-neutral-500">
                +{request.imageUrls.length - 3}
              </div>
            )}
          </div>
        </div>
      )}

      {showActions && (
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center pt-4 border-t border-neutral-100 space-y-2 sm:space-y-0">
          <div className="text-xs text-neutral-400 truncate">
            ID: {request.id}
          </div>
          
          <div className="flex space-x-1 sm:space-x-2 justify-end">
            {onView && (
              <button
                onClick={() => onView(request)}
                className="p-1.5 sm:p-2 text-neutral-600 hover:text-primary-700 hover:bg-primary-50 rounded transition-colors"
                title="View Details"
              >
                <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
              </button>
            )}
            
            {onDelete && request.status === 'PENDING' && (
              <button
                onClick={() => onDelete(request.id)}
                className="p-1.5 sm:p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                title="Delete Request"
              >
                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {request.rejectionReason && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-xs sm:text-sm text-red-700">
            <strong>Rejection Reason:</strong> {request.rejectionReason}
          </p>
        </div>
      )}

      {request.adminNotes && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs sm:text-sm text-blue-700">
            <strong>Admin Notes:</strong> {request.adminNotes}
          </p>
        </div>
      )}
    </div>
  );
};

export default RequestCard;