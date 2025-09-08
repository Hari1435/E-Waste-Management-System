import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eWasteRequestService from '../services/ewasteService';
import RequestCard from '../components/ewaste/RequestCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  Plus, 
  Search, 
  Filter, 
  Package,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const MyRequests = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
    size: 10
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, searchTerm, statusFilter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const result = await eWasteRequestService.getUserRequests(0, 0); // Get all requests
      
      if (result.success) {
        setRequests(result.data || []);
        setPagination({
          currentPage: result.currentPage || 0,
          totalPages: result.totalPages || 1,
          totalElements: result.totalElements || result.data?.length || 0,
          size: result.size || 10
        });
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = [...requests];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(request =>
        request.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.deviceType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => 
        request.status?.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    setFilteredRequests(filtered);
  };

  const handleDeleteRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to delete this request?')) {
      return;
    }

    try {
      const result = await eWasteRequestService.deleteRequest(requestId);
      if (result.success) {
        toast.success('Request deleted successfully');
        fetchRequests(); // Refresh the list
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to delete request');
    }
  };

  const handleViewRequest = (request) => {
    navigate(`/request/${request.id}`);
  };

  const getStatusOptions = () => {
    const statuses = [...new Set(requests.map(r => r.status))];
    return statuses.map(status => ({
      value: status.toLowerCase(),
      label: status.replace('_', ' ').toUpperCase()
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-primary-900">My Requests</h1>
              <p className="text-neutral-600 mt-1 sm:mt-2 text-sm sm:text-base">
                Track and manage your e-waste pickup requests
              </p>
            </div>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              <button
                onClick={fetchRequests}
                className="flex items-center justify-center px-4 py-2 bg-neutral-100 text-neutral-700 rounded-lg hover:bg-neutral-200 transition-colors text-sm sm:text-base"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
              <Link
                to="/request-pickup"
                className="flex items-center justify-center px-4 sm:px-6 py-2 bg-primary-700 text-white rounded-lg hover:bg-primary-800 transition-colors text-sm sm:text-base"
              >
                <Plus className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">New Request</span>
                <span className="sm:hidden">New</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4 sm:p-6 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 sm:space-x-4">
            {/* Search */}
            <div className="relative flex-1 sm:max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-400" />
              </div>
              <input
                type="text"
                placeholder="Search requests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-9 sm:pl-10 pr-3 py-2 text-sm sm:text-base border border-neutral-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-400 flex-shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex-1 sm:flex-none border border-neutral-300 rounded-lg px-3 py-2 text-sm sm:text-base focus:ring-primary-500 focus:border-primary-500 min-w-0"
              >
                <option value="all">All Status</option>
                {getStatusOptions().map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Summary */}
          <div className="mt-4 text-xs sm:text-sm text-neutral-500">
            Showing {filteredRequests.length} of {requests.length} requests
          </div>
        </div>

        {/* Requests Grid */}
        {filteredRequests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {filteredRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                onDelete={handleDeleteRequest}
                onView={handleViewRequest}
                showActions={true}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 sm:p-8 lg:p-12 text-center">
            <Package className="h-12 w-12 sm:h-16 sm:w-16 text-neutral-400 mx-auto mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-primary-900 mb-2">
              {requests.length === 0 ? 'No requests yet' : 'No matching requests'}
            </h3>
            <p className="text-sm sm:text-base text-neutral-500 mb-4 sm:mb-6 max-w-md mx-auto">
              {requests.length === 0 
                ? 'Start by creating your first e-waste pickup request'
                : 'Try adjusting your search or filter criteria'
              }
            </p>
            {requests.length === 0 && (
              <Link
                to="/request-pickup"
                className="inline-flex items-center px-4 sm:px-6 py-2 bg-primary-700 text-white rounded-lg hover:bg-primary-800 transition-colors text-sm sm:text-base"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Request
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRequests;