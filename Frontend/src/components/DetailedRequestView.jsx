import React from 'react';
import { MapPin, Calendar, Package, Info, User, Phone, Mail, Clock, Truck } from 'lucide-react';
import LoadingSpinner from './common/LoadingSpinner';

const DetailedRequestView = ({ request, pickupPerson, loading = false }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
        <LoadingSpinner size="default" text="Loading request details..." />
      </div>
    );
  }
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-blue-100 text-blue-800';
      case 'SCHEDULED': return 'bg-purple-100 text-purple-800';
      case 'IN_PROGRESS': return 'bg-orange-100 text-orange-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-primary-900">E-Waste Pickup Details</h2>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
          {request.status.replace('_', ' ')}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* User Information */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-primary-600" />
              Customer Information
            </h3>
            <div className="bg-neutral-50 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-neutral-500" />
                <span className="font-medium">{request.userName}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-neutral-500" />
                <span className="text-neutral-600">{request.userEmail}</span>
              </div>
            </div>
          </div>

          {/* Device Information */}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-primary-600" />
              Device Details
            </h3>
            <div className="bg-neutral-50 rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-neutral-500">Device Type</span>
                  <p className="font-medium">{request.deviceType}</p>
                </div>
                <div>
                  <span className="text-sm text-neutral-500">Brand</span>
                  <p className="font-medium">{request.brand}</p>
                </div>
                <div>
                  <span className="text-sm text-neutral-500">Model</span>
                  <p className="font-medium">{request.model}</p>
                </div>
                <div>
                  <span className="text-sm text-neutral-500">Condition</span>
                  <p className="font-medium">{request.condition}</p>
                </div>
                <div>
                  <span className="text-sm text-neutral-500">Quantity</span>
                  <p className="font-medium">{request.quantity}</p>
                </div>
                <div>
                  <span className="text-sm text-neutral-500">Data Wipe</span>
                  <p className="font-medium">{request.dataWipeRequired ? 'Required' : 'Not Required'}</p>
                </div>
              </div>
              
              {request.description && (
                <div>
                  <span className="text-sm text-neutral-500">Description</span>
                  <p className="text-neutral-700 mt-1">{request.description}</p>
                </div>
              )}
            </div>
          </div>

          {/* Images */}
          {request.imageUrls && request.imageUrls.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Device Images</h3>
              <div className="grid grid-cols-2 gap-4">
                {request.imageUrls.map((imageUrl, index) => (
                  <img
                    key={index}
                    src={imageUrl}
                    alt={`Device ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-neutral-200"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pickup Information */}
        <div className="space-y-6">
          {/* Location */}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary-600" />
              Pickup Location
            </h3>
            <div className="bg-neutral-50 rounded-lg p-4">
              <p className="text-neutral-700">{request.pickupAddress}</p>
            </div>
          </div>

          {/* Schedule Information */}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary-600" />
              Schedule Information
            </h3>
            <div className="bg-neutral-50 rounded-lg p-4 space-y-3">
              <div>
                <span className="text-sm text-neutral-500">Preferred Date</span>
                <p className="font-medium">{formatDate(request.preferredDate)}</p>
              </div>
              <div>
                <span className="text-sm text-neutral-500">Time Slot</span>
                <p className="font-medium">{request.timeSlot}</p>
              </div>
              {request.scheduledDate && (
                <div>
                  <span className="text-sm text-neutral-500">Scheduled Date</span>
                  <p className="font-medium text-primary-600">{formatDate(request.scheduledDate)}</p>
                </div>
              )}
            </div>
          </div>

          {/* Pickup Person Information */}
          {pickupPerson && (
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary-600" />
                Assigned Pickup Person
              </h3>
              <div className="bg-primary-50 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-primary-900">{pickupPerson.fullName}</p>
                    <p className="text-sm text-primary-600">{pickupPerson.employeeId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-primary-500" />
                  <span className="text-primary-700">{pickupPerson.phoneNumber}</span>
                </div>
                {pickupPerson.vehicleNumber && (
                  <div className="flex items-center gap-3">
                    <Truck className="h-4 w-4 text-primary-500" />
                    <span className="text-primary-700">{pickupPerson.vehicleNumber}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Admin Notes */}
          {request.adminNotes && (
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                <Info className="h-5 w-5 text-primary-600" />
                Admin Notes
              </h3>
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-blue-800">{request.adminNotes}</p>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary-600" />
              Timeline
            </h3>
            <div className="bg-neutral-50 rounded-lg p-4 space-y-3">
              <div>
                <span className="text-sm text-neutral-500">Created</span>
                <p className="font-medium">{formatDate(request.createdAt)}</p>
              </div>
              <div>
                <span className="text-sm text-neutral-500">Last Updated</span>
                <p className="font-medium">{formatDate(request.updatedAt)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailedRequestView;
