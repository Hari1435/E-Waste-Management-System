import React, { useState } from 'react';
import { Calendar, Clock, User, MapPin, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';

const PickupScheduler = ({ request, onSchedule, onCancel }) => {
  const [scheduleData, setScheduleData] = useState({
    scheduledDate: '',
    scheduledTime: '',
    pickupPersonnel: '',
    pickupPersonEmail: '',
    adminNotes: ''
  });

  const [loading, setLoading] = useState(false);

  const timeSlots = [
    '09:00 - 11:00',
    '11:00 - 13:00',
    '13:00 - 15:00',
    '15:00 - 17:00',
    '17:00 - 19:00'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!scheduleData.scheduledDate || !scheduleData.scheduledTime || !scheduleData.pickupPersonnel || !scheduleData.pickupPersonEmail) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await onSchedule(request.id, {
        scheduledDate: scheduleData.scheduledDate,
        scheduledTime: scheduleData.scheduledTime,
        pickupPersonnel: scheduleData.pickupPersonnel,
        pickupPersonEmail: scheduleData.pickupPersonEmail,
        adminNotes: scheduleData.adminNotes
      });
      toast.success('Pickup scheduled successfully');
    } catch (error) {
      toast.error('Failed to schedule pickup');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setScheduleData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Get minimum date (tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  // Get maximum date (30 days from now)
  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    return maxDate.toISOString().split('T')[0];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-primary-900 flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Schedule Pickup - Request #{request.id}
            </h3>
            <button
              onClick={onCancel}
              className="text-neutral-400 hover:text-neutral-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Request Summary */}
          <div className="bg-neutral-50 p-4 rounded-lg">
            <h4 className="font-medium text-neutral-900 mb-2">Request Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-neutral-500">Device:</span>
                <span className="ml-2 text-neutral-900">{request.brand} {request.deviceType}</span>
              </div>
              <div>
                <span className="text-neutral-500">User:</span>
                <span className="ml-2 text-neutral-900">{request.userName || request.userEmail}</span>
              </div>
              <div className="col-span-2">
                <span className="text-neutral-500">Address:</span>
                <span className="ml-2 text-neutral-900">{request.address}</span>
              </div>
            </div>
          </div>

          {/* Schedule Date */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Pickup Date *
            </label>
            <input
              type="date"
              value={scheduleData.scheduledDate}
              onChange={(e) => handleInputChange('scheduledDate', e.target.value)}
              min={getMinDate()}
              max={getMaxDate()}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
            <p className="text-xs text-neutral-500 mt-1">
              Select a date between tomorrow and 30 days from now
            </p>
          </div>

          {/* Time Slot */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              <Clock className="h-4 w-4 inline mr-1" />
              Time Slot *
            </label>
            <select
              value={scheduleData.scheduledTime}
              onChange={(e) => handleInputChange('scheduledTime', e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="">Select a time slot</option>
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </div>

          {/* Pickup Personnel */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              <User className="h-4 w-4 inline mr-1" />
              Pickup Personnel *
            </label>
            <input
              type="text"
              value={scheduleData.pickupPersonnel}
              onChange={(e) => handleInputChange('pickupPersonnel', e.target.value)}
              placeholder="Enter the name of the pickup personnel"
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          {/* Pickup Personnel Email */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              <User className="h-4 w-4 inline mr-1" />
              Pickup Personnel Email *
            </label>
            <input
              type="email"
              value={scheduleData.pickupPersonEmail}
              onChange={(e) => handleInputChange('pickupPersonEmail', e.target.value)}
              placeholder="Enter the email of the pickup personnel"
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          {/* Admin Notes */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Admin Notes (Optional)
            </label>
            <textarea
              value={scheduleData.adminNotes}
              onChange={(e) => handleInputChange('adminNotes', e.target.value)}
              placeholder="Add any special instructions or notes for the pickup..."
              rows={3}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Pickup Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h5 className="font-medium text-blue-900 mb-2">Pickup Instructions</h5>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Ensure the pickup personnel arrives within the scheduled time slot</li>
              <li>• Verify the request ID and user identity before collection</li>
              <li>• Provide a receipt or confirmation to the user</li>
              <li>• Handle all items according to safety and environmental protocols</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {loading ? 'Scheduling...' : 'Schedule Pickup'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PickupScheduler;
