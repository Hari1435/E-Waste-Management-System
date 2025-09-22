import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Calendar, 
  RefreshCw,
  Users,
  Package,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  FileBarChart
} from 'lucide-react';
import toast from 'react-hot-toast';
import reportService from '../services/reportService';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AdminReports = () => {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [reportType, setReportType] = useState('weekly');
  const [customDateRange, setCustomDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    loadReport(reportType);
  }, []);

  const loadReport = async (type) => {
    setLoading(true);
    try {
      let response;
      
      switch (type) {
        case 'weekly':
          response = await reportService.generateWeeklyReport();
          break;
        case 'monthly':
          response = await reportService.generateMonthlyReport();
          break;
        case 'yearly':
          response = await reportService.generateYearlyReport();
          break;
        case 'custom':
          if (!customDateRange.startDate || !customDateRange.endDate) {
            toast.error('Please select both start and end dates for custom report');
            return;
          }
          response = await reportService.generateCustomReport(
            customDateRange.startDate,
            customDateRange.endDate
          );
          break;
        default:
          throw new Error('Invalid report type');
      }

      if (response.success) {
        setReportData(response.data);
        setChartData(reportService.formatChartData(response.data));
        toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} report generated successfully`);
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      console.error('Error loading report:', error);
      toast.error('Failed to generate report: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleReportTypeChange = (type) => {
    setReportType(type);
    loadReport(type);
  };

  const handleCustomDateSubmit = () => {
    if (!customDateRange.startDate || !customDateRange.endDate) {
      toast.error('Please select both start and end dates');
      return;
    }
    
    if (new Date(customDateRange.startDate) > new Date(customDateRange.endDate)) {
      toast.error('Start date cannot be after end date');
      return;
    }
    
    loadReport('custom');
  };

  const handleGeneratePDFReport = () => {
    if (!reportData) {
      toast.error('No report data to generate PDF');
      return;
    }
    
    try {
      const fileName = reportService.generatePDFReport(reportData, reportType);
      toast.success(`Comprehensive PDF report generated: ${fileName}`);
    } catch (error) {
      console.error('Error generating PDF report:', error);
      toast.error('Failed to generate PDF report: ' + error.message);
    }
  };


  const getStatusColor = (status) => {
    const colors = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'APPROVED': 'bg-blue-100 text-blue-800',
      'REJECTED': 'bg-red-100 text-red-800',
      'SCHEDULED': 'bg-purple-100 text-purple-800',
      'IN_PROGRESS': 'bg-orange-100 text-orange-800',
      'COMPLETED': 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'PENDING': <Clock className="h-4 w-4" />,
      'APPROVED': <CheckCircle className="h-4 w-4" />,
      'REJECTED': <AlertCircle className="h-4 w-4" />,
      'SCHEDULED': <Calendar className="h-4 w-4" />,
      'IN_PROGRESS': <RefreshCw className="h-4 w-4" />,
      'COMPLETED': <CheckCircle className="h-4 w-4" />
    };
    return icons[status] || <FileText className="h-4 w-4" />;
  };

  if (loading && !reportData) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <LoadingSpinner size="large" text="Generating report..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-primary-900">📊 E-Waste Reports</h1>
              <p className="mt-2 text-neutral-600">
                Comprehensive analytics and insights for e-waste management
              </p>
            </div>
            
            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              <button
                onClick={() => loadReport(reportType)}
                disabled={loading}
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              
              <button
                onClick={handleGeneratePDFReport}
                disabled={!reportData}
                className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                <FileBarChart className="h-4 w-4 mr-2" />
                Generate Report PDF
              </button>
            </div>
          </div>
        </div>

        {/* Report Type Selector */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-neutral-900 mb-4">Report Period</h2>
          
          <div className="flex flex-wrap gap-3 mb-4">
            {[
              { key: 'weekly', label: 'Weekly', desc: 'Last 7 days' },
              { key: 'monthly', label: 'Monthly', desc: 'Current month' },
              { key: 'yearly', label: 'Yearly', desc: 'Current year' },
              { key: 'custom', label: 'Custom', desc: 'Date range' }
            ].map((type) => (
              <button
                key={type.key}
                onClick={() => handleReportTypeChange(type.key)}
                className={`px-4 py-3 rounded-lg border-2 transition-all ${
                  reportType === type.key
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                }`}
              >
                <div className="font-medium">{type.label}</div>
                <div className="text-xs text-neutral-500">{type.desc}</div>
              </button>
            ))}
          </div>

          {/* Custom Date Range */}
          {reportType === 'custom' && (
            <div className="flex flex-col sm:flex-row gap-4 p-4 bg-neutral-50 rounded-lg">
              <div className="flex-1">
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={customDateRange.startDate}
                  onChange={(e) => setCustomDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              
              <div className="flex-1">
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={customDateRange.endDate}
                  onChange={(e) => setCustomDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={handleCustomDateSubmit}
                  disabled={loading}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                >
                  Generate
                </button>
              </div>
            </div>
          )}
        </div>

        {reportData && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Package className="h-6 w-6 text-blue-700" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-neutral-600">Total Requests</p>
                    <p className="text-2xl font-bold text-neutral-900">{reportData.totalRequests}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-green-700" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-neutral-600">Completion Rate</p>
                    <p className="text-2xl font-bold text-neutral-900">{reportData.completionRate.toFixed(1)}%</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Clock className="h-6 w-6 text-purple-700" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-neutral-600">Avg Processing</p>
                    <p className="text-2xl font-bold text-neutral-900">{reportData.averageProcessingDays} days</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Users className="h-6 w-6 text-orange-700" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-neutral-600">Active Users</p>
                    <p className="text-2xl font-bold text-neutral-900">{reportData.topUsers?.length || 0}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Status Breakdown */}
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-neutral-900">Status Breakdown</h3>
                  <PieChart className="h-5 w-5 text-neutral-500" />
                </div>
                
                <div className="space-y-4">
                  {Object.entries(reportData.statusBreakdown || {}).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center">
                        {getStatusIcon(status)}
                        <span className="ml-2 text-sm font-medium text-neutral-700">
                          {status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-sm font-bold text-neutral-900 mr-3">{count}</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(status)}`}>
                          {reportData.totalRequests > 0 ? ((count / reportData.totalRequests) * 100).toFixed(1) : 0}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Device Type Breakdown */}
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-neutral-900">Device Types</h3>
                  <BarChart3 className="h-5 w-5 text-neutral-500" />
                </div>
                
                <div className="space-y-4">
                  {Object.entries(reportData.deviceTypeBreakdown || {}).map(([device, count]) => (
                    <div key={device} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-neutral-700">{device}</span>
                      <div className="flex items-center">
                        <div className="w-24 bg-neutral-200 rounded-full h-2 mr-3">
                          <div 
                            className="bg-primary-600 h-2 rounded-full" 
                            style={{ 
                              width: `${reportData.totalRequests > 0 ? (count / reportData.totalRequests) * 100 : 0}%` 
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-bold text-neutral-900 w-8">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Daily Stats Chart */}
            {reportData.dailyStats && reportData.dailyStats.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-neutral-900">Daily Activity</h3>
                  <TrendingUp className="h-5 w-5 text-neutral-500" />
                </div>
                
                <div className="h-64 flex items-end justify-between space-x-2">
                  {reportData.dailyStats.map((stat, index) => {
                    const maxRequests = Math.max(...reportData.dailyStats.map(s => s.requestsCreated));
                    const height = maxRequests > 0 ? (stat.requestsCreated / maxRequests) * 100 : 0;
                    
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center">
                        <div className="w-full bg-neutral-200 rounded-t relative" style={{ height: '200px' }}>
                          <div 
                            className="bg-primary-600 rounded-t absolute bottom-0 w-full transition-all duration-500"
                            style={{ height: `${height}%` }}
                          ></div>
                          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium text-neutral-600">
                            {stat.requestsCreated}
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-neutral-500 text-center">
                          {new Date(stat.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Top Users */}
            {reportData.topUsers && reportData.topUsers.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-neutral-900">Top Users</h3>
                  <Users className="h-5 w-5 text-neutral-500" />
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b border-neutral-200">
                        <th className="text-left py-3 px-4 font-medium text-neutral-700">User</th>
                        <th className="text-left py-3 px-4 font-medium text-neutral-700">Total Requests</th>
                        <th className="text-left py-3 px-4 font-medium text-neutral-700">Completed</th>
                        <th className="text-left py-3 px-4 font-medium text-neutral-700">Completion Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.topUsers.map((user, index) => (
                        <tr key={index} className="border-b border-neutral-100 hover:bg-neutral-50">
                          <td className="py-3 px-4">
                            <div>
                              <div className="font-medium text-neutral-900">{user.userName}</div>
                              <div className="text-sm text-neutral-500">{user.userEmail}</div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-neutral-900">{user.totalRequests}</td>
                          <td className="py-3 px-4 text-neutral-900">{user.completedRequests}</td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              {user.completionRate.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {!reportData && !loading && (
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-12 text-center">
            <FileText className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No Report Data</h3>
            <p className="text-neutral-600">Select a report period to generate analytics</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReports;
