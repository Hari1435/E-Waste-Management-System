import api from './api';
import pdfReportService from './pdfReportService';

const reportService = {
  // Generate weekly report
  generateWeeklyReport: async () => {
    try {
      const response = await api.get('/admin/reports/weekly');
      return response.data;
    } catch (error) {
      console.error('Error generating weekly report:', error);
      throw error;
    }
  },

  // Generate monthly report
  generateMonthlyReport: async () => {
    try {
      const response = await api.get('/admin/reports/monthly');
      return response.data;
    } catch (error) {
      console.error('Error generating monthly report:', error);
      throw error;
    }
  },

  // Generate yearly report
  generateYearlyReport: async () => {
    try {
      const response = await api.get('/admin/reports/yearly');
      return response.data;
    } catch (error) {
      console.error('Error generating yearly report:', error);
      throw error;
    }
  },

  // Generate custom report
  generateCustomReport: async (startDate, endDate) => {
    try {
      const response = await api.get('/admin/reports/custom', {
        params: {
          startDate: startDate,
          endDate: endDate
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error generating custom report:', error);
      throw error;
    }
  },

  // Get report statistics
  getReportStatistics: async () => {
    try {
      const response = await api.get('/admin/reports/statistics');
      return response.data;
    } catch (error) {
      console.error('Error getting report statistics:', error);
      throw error;
    }
  },

  // Get available report types
  getReportTypes: async () => {
    try {
      const response = await api.get('/admin/reports/types');
      return response.data;
    } catch (error) {
      console.error('Error getting report types:', error);
      throw error;
    }
  },

  // Helper function to format report data for charts
  formatChartData: (reportData) => {
    if (!reportData) return null;

    return {
      // Status breakdown for pie chart
      statusChart: {
        labels: Object.keys(reportData.statusBreakdown || {}),
        data: Object.values(reportData.statusBreakdown || {}),
        colors: {
          'PENDING': '#f59e0b',
          'APPROVED': '#3b82f6', 
          'REJECTED': '#ef4444',
          'SCHEDULED': '#8b5cf6',
          'IN_PROGRESS': '#f97316',
          'COMPLETED': '#10b981'
        }
      },

      // Device type breakdown for doughnut chart
      deviceChart: {
        labels: Object.keys(reportData.deviceTypeBreakdown || {}),
        data: Object.values(reportData.deviceTypeBreakdown || {}),
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
      },

      // Daily stats for line chart
      dailyChart: {
        labels: (reportData.dailyStats || []).map(stat => 
          new Date(stat.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        ),
        datasets: [
          {
            label: 'Requests Created',
            data: (reportData.dailyStats || []).map(stat => stat.requestsCreated),
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.4
          },
          {
            label: 'Requests Completed',
            data: (reportData.dailyStats || []).map(stat => stat.requestsCompleted),
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            tension: 0.4
          }
        ]
      }
    };
  },


  // Get report summary for dashboard cards
  getReportSummary: (reportData) => {
    if (!reportData) return null;

    const totalCompleted = reportData.statusBreakdown?.COMPLETED || 0;
    const totalPending = reportData.statusBreakdown?.PENDING || 0;
    const totalRejected = reportData.statusBreakdown?.REJECTED || 0;

    return {
      totalRequests: reportData.totalRequests,
      completionRate: reportData.completionRate,
      averageProcessingDays: reportData.averageProcessingDays,
      totalCompleted,
      totalPending,
      totalRejected,
      mostCommonDevice: Object.entries(reportData.deviceTypeBreakdown || {})
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A',
      topUser: reportData.topUsers?.[0]?.userName || 'N/A'
    };
  },


  // Generate PDF report
  generatePDFReport: (reportData, reportType) => {
    if (!reportData) {
      throw new Error('No report data available for PDF generation');
    }
    
    return pdfReportService.generatePDFReport(reportData, reportType);
  },

};

export default reportService;
