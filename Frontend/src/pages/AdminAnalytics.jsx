import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Package, Calendar, Download } from 'lucide-react';
import AdminNavigation from '../components/AdminNavigation';

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30');

  // Load real analytics data from backend
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        // TODO: Replace with actual API call to fetch analytics data
        const emptyAnalytics = {
          overview: {
            totalRequests: 0,
            completedPickups: 0,
            activeUsers: 0,
            totalDevicesCollected: 0
          },
          requestsByStatus: {
            pending: 0,
            approved: 0,
            scheduled: 0,
            inProgress: 0,
            completed: 0,
            rejected: 0
          },
          deviceTypes: {
            LAPTOP: 0,
            SMARTPHONE: 0,
            TABLET: 0,
            DESKTOP: 0,
            OTHER: 0
          },
          monthlyTrends: [],
          topUsers: []
        };

        setAnalytics(emptyAnalytics);
        setLoading(false);
      } catch (error) {
        console.error('Error loading analytics:', error);
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [timeRange]);

  const StatCard = ({ title, value, icon: Icon, trend, color = 'primary' }) => (
    <div className="bg-white rounded-lg border border-neutral-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-600">{title}</p>
          <p className="text-2xl font-bold text-neutral-900">{value}</p>
          {trend && (
            <p className={`text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'} flex items-center gap-1 mt-1`}>
              <TrendingUp className="h-3 w-3" />
              {trend > 0 ? '+' : ''}{trend}% from last period
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-${color}-100`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-primary-900">Analytics</h1>
            <p className="text-neutral-600 mt-2">System reports and analytics</p>
          </div>
          <AdminNavigation />
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-neutral-600 mt-2">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary-900">Analytics</h1>
          <p className="text-neutral-600 mt-2">System reports and analytics</p>
        </div>

        <AdminNavigation />

        {/* Time Range Selector */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-neutral-900">Analytics Overview</h2>
            <div className="flex items-center gap-4">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="365">Last year</option>
              </select>
              <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
                <Download className="h-4 w-4" />
                Export Report
              </button>
            </div>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Requests"
            value={analytics.overview.totalRequests}
            icon={Package}
            trend={12}
            color="blue"
          />
          <StatCard
            title="Completed Pickups"
            value={analytics.overview.completedPickups}
            icon={Calendar}
            trend={8}
            color="green"
          />
          <StatCard
            title="Active Users"
            value={analytics.overview.activeUsers}
            icon={Users}
            trend={15}
            color="purple"
          />
          <StatCard
            title="Devices Collected"
            value={analytics.overview.totalDevicesCollected}
            icon={BarChart3}
            trend={22}
            color="orange"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Request Status Distribution */}
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Request Status Distribution</h3>
            <div className="space-y-3">
              {Object.entries(analytics.requestsByStatus).map(([status, count]) => {
                const total = Object.values(analytics.requestsByStatus).reduce((a, b) => a + b, 0);
                const percentage = ((count / total) * 100).toFixed(1);
                
                const getStatusColor = (status) => {
                  switch (status) {
                    case 'completed': return 'bg-green-500';
                    case 'inProgress': return 'bg-yellow-500';
                    case 'scheduled': return 'bg-blue-500';
                    case 'approved': return 'bg-purple-500';
                    case 'pending': return 'bg-orange-500';
                    case 'rejected': return 'bg-red-500';
                    default: return 'bg-gray-500';
                  }
                };

                return (
                  <div key={status} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(status)}`}></div>
                      <span className="text-sm font-medium text-neutral-700 capitalize">
                        {status.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-neutral-600">{count}</span>
                      <span className="text-xs text-neutral-500">({percentage}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Device Types */}
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Device Types Collected</h3>
            <div className="space-y-3">
              {Object.entries(analytics.deviceTypes).map(([type, count]) => {
                const total = Object.values(analytics.deviceTypes).reduce((a, b) => a + b, 0);
                const percentage = ((count / total) * 100).toFixed(1);
                
                return (
                  <div key={type} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-neutral-700">{type}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-neutral-200 rounded-full h-2">
                        <div 
                          className="bg-primary-600 h-2 rounded-full" 
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-neutral-600 w-8">{count}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Monthly Trends */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-8">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Monthly Trends</h3>
          <div className="overflow-x-auto">
            <div className="flex items-end justify-between h-64 gap-4 min-w-full">
              {analytics.monthlyTrends.map((month, index) => {
                const maxValue = Math.max(...analytics.monthlyTrends.map(m => Math.max(m.requests, m.completed)));
                const requestHeight = (month.requests / maxValue) * 200;
                const completedHeight = (month.completed / maxValue) * 200;
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <div className="flex items-end gap-1 h-52">
                      <div 
                        className="bg-primary-600 rounded-t w-6 flex items-end justify-center"
                        style={{ height: `${requestHeight}px` }}
                        title={`Requests: ${month.requests}`}
                      >
                        <span className="text-xs text-white mb-1">{month.requests}</span>
                      </div>
                      <div 
                        className="bg-green-500 rounded-t w-6 flex items-end justify-center"
                        style={{ height: `${completedHeight}px` }}
                        title={`Completed: ${month.completed}`}
                      >
                        <span className="text-xs text-white mb-1">{month.completed}</span>
                      </div>
                    </div>
                    <span className="text-xs text-neutral-600 font-medium">{month.month}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-primary-600 rounded"></div>
                <span className="text-sm text-neutral-600">Requests</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span className="text-sm text-neutral-600">Completed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Users */}
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Top Users by Requests</h3>
          <div className="space-y-3">
            {analytics.topUsers.map((user, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                <div>
                  <div className="font-medium text-neutral-900">{user.name}</div>
                  <div className="text-sm text-neutral-600">{user.email}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-primary-600">{user.requests}</div>
                  <div className="text-xs text-neutral-500">requests</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
