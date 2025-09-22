import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { X, AlertTriangle } from 'lucide-react';
import adminService from '../services/adminService';
import { toast } from 'react-hot-toast';

const AdminRejectRequest = () => {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setSubmitting(true);
    try {
      await adminService.rejectRequest(requestId, rejectionReason.trim());
      toast.success('Request rejected successfully');
      navigate('/admin/requests');
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast.error('Failed to reject request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/requests');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Simple Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">Reject E-Waste Request</h1>
                  <p className="text-sm text-gray-600">Request ID: #{requestId}</p>
                </div>
              </div>
              <button
                onClick={handleCancel}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Simple Rejection Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Rejection Details</h2>
            <p className="text-sm text-gray-600 mt-1">
              Please provide a clear reason for rejecting this e-waste request. This will be sent to the user via email.
            </p>
          </div>

          <div className="px-6 py-6">
            <div className="space-y-4">
              <div>
                <label htmlFor="rejectionReason" className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason *
                </label>
                <textarea
                  id="rejectionReason"
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                  placeholder="Enter the reason for rejecting this e-waste request..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  maxLength={500}
                />
                <div className="flex justify-between items-center mt-2">
                  <p className="text-xs text-gray-500">
                    Provide specific details about why this request cannot be processed.
                  </p>
                  <span className="text-xs text-gray-400">
                    {rejectionReason.length}/500
                  </span>
                </div>
              </div>

              {/* Common Rejection Reasons */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Common Reasons (Click to use):</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Device not accepted for e-waste disposal',
                    'Incomplete or unclear device information',
                    'Device condition not suitable for pickup',
                    'Location not serviceable',
                    'Duplicate request detected'
                  ].map((reason, index) => (
                    <button
                      key={index}
                      onClick={() => setRejectionReason(reason)}
                      className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                    >
                      {reason}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="px-6 py-4 bg-gray-50 rounded-b-lg flex justify-end space-x-3">
            <button
              onClick={handleCancel}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-gray-500 focus:border-gray-500 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleReject}
              disabled={submitting || !rejectionReason.trim()}
              className="px-6 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {submitting && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              )}
              <span>{submitting ? 'Rejecting...' : 'Reject Request'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRejectRequest;
