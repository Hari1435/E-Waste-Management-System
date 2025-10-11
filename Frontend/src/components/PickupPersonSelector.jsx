import React, { useState, useEffect } from 'react';
import { X, Truck, Clock, MapPin, User, Phone, Award } from 'lucide-react';
import toast from 'react-hot-toast';

const PickupPersonSelector = ({ isOpen, onClose, onAssign, requestId, requestLocation }) => {
  const [availablePersons, setAvailablePersons] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [scheduledDate, setScheduledDate] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchAvailablePersons();
      // Set default scheduled date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setScheduledDate(tomorrow.toISOString().slice(0, 16));
    }
  }, [isOpen]);

  const fetchAvailablePersons = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/pickup-persons', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Filter only ACTIVE pickup persons (remove any status restrictions)
        const activePersons = data.filter(person => person.status === 'ACTIVE');
        setAvailablePersons(activePersons);
      } else {
        toast.error('Failed to fetch pickup persons');
      }
    } catch (error) {
      console.error('Error fetching pickup persons:', error);
      toast.error('Network error');
    }
  };

  const handleAssign = async () => {
    if (!selectedPerson || !scheduledDate) {
      toast.error('Please select a pickup person and schedule date');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/pickup-persons/assign-pickup', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requestId: requestId,
          pickupPersonId: selectedPerson.id,
          scheduledDate: scheduledDate,
          adminNotes: adminNotes
        }),
      });

      if (response.ok) {
        const updatedRequest = await response.json();
        toast.success('Pickup person assigned successfully');
        onAssign(updatedRequest);
        onClose();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to assign pickup person');
      }
    } catch (error) {
      console.error('Error assigning pickup person:', error);
      toast.error('Network error');
    } finally {
      setLoading(false);
    }
  };

  const getAvailabilityColor = (status) => {
    switch (status) {
      case 'AVAILABLE': return 'text-green-600 bg-green-100';
      case 'BUSY': return 'text-orange-600 bg-orange-100';
      case 'ON_BREAK': return 'text-yellow-600 bg-yellow-100';
      case 'OFF_DUTY': return 'text-red-600 bg-red-100';
      default: return 'text-green-600 bg-green-100'; // Default to available styling
    }
  };

  const formatAvailabilityStatus = (status) => {
    if (!status) return 'Available';
    return status.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-neutral-900">
            Assign Pickup Person
          </h3>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {requestLocation && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-blue-900">Pickup Location</span>
            </div>
            <p className="text-blue-800">{requestLocation}</p>
          </div>
        )}

        <div className="mb-6">
          <h4 className="text-lg font-medium text-neutral-900 mb-4">Available Pickup Persons</h4>
          
          {availablePersons.length === 0 ? (
            <div className="text-center py-8">
              <Truck className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
              <p className="text-neutral-500">No pickup persons available at the moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availablePersons.map((person) => (
                <div
                  key={person.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedPerson?.id === person.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-neutral-200 hover:border-primary-300'
                  }`}
                  onClick={() => setSelectedPerson(person)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-primary-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-neutral-900">{person.fullName}</h5>
                        <p className="text-sm text-neutral-600">{person.employeeId}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAvailabilityColor(person.availabilityStatus)}`}>
                      {formatAvailabilityStatus(person.availabilityStatus)}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-neutral-400" />
                      <span className="text-neutral-600">{person.phoneNumber}</span>
                    </div>
                    
                    {person.vehicleNumber && (
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-neutral-400" />
                        <span className="text-neutral-600">{person.vehicleNumber}</span>
                      </div>
                    )}

                    {person.workingArea && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-neutral-400" />
                        <span className="text-neutral-600">{person.workingArea}</span>
                      </div>
                    )}

                    {person.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-neutral-400" />
                        <span className="text-neutral-600">{person.address}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-neutral-400" />
                      <span className="text-neutral-600">
                        Available for unlimited assignments
                      </span>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {selectedPerson && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Scheduled Date & Time
              </label>
              <input
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Admin Notes (Optional)
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                placeholder="Add any special instructions or notes for the pickup person..."
                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-6">
          <button
            onClick={handleAssign}
            disabled={!selectedPerson || !scheduledDate || loading}
            className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Assigning...' : 'Assign Pickup Person'}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default PickupPersonSelector;
