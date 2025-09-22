import jsPDF from 'jspdf';
import 'jspdf-autotable';

const pdfReportService = {
  /**
   * Generate comprehensive PDF report optimized for A4 size
   */
  generatePDFReport: (reportData, reportType) => {
    const doc = new jsPDF('portrait', 'mm', 'a4'); // Explicitly set A4 size
    const pageWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    let yPosition = 25;

    // Helper function to add new page if needed
    const checkPageBreak = (requiredSpace) => {
      if (yPosition + requiredSpace > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
        return true;
      }
      return false;
    };

    // Helper function to add centered text
    const addCenteredText = (text, fontSize, color = '#000000', yPos = null) => {
      doc.setFontSize(fontSize);
      doc.setTextColor(color);
      const textWidth = doc.getStringUnitWidth(text) * fontSize / doc.internal.scaleFactor;
      const x = (pageWidth - textWidth) / 2;
      const currentY = yPos || yPosition;
      doc.text(text, x, currentY);
      if (!yPos) yPosition += fontSize * 0.6;
    };

    // Helper function to add left-aligned text
    const addLeftText = (text, fontSize, color = '#000000', x = margin) => {
      doc.setFontSize(fontSize);
      doc.setTextColor(color);
      doc.text(text, x, yPosition);
      yPosition += fontSize * 0.6;
    };

    // A4 Optimized Header Section
    doc.setFillColor(34, 197, 94); // Professional green
    doc.rect(0, 0, pageWidth, 45, 'F');
    
    // Company Logo/Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('EcoWaste Management Portal', margin, 20);
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Comprehensive E-Waste Analytics Report', margin, 30);
    
    // Date and time in header
    doc.setFontSize(9);
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, 38);

    yPosition = 65;

    // Report Title Section - A4 Optimized
    doc.setTextColor(31, 41, 55);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    addCenteredText(`${reportType.toUpperCase()} ANALYTICS REPORT`, 18);
    
    yPosition += 5;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(107, 114, 128);
    addCenteredText(`Report Period: ${reportData.startDate} to ${reportData.endDate}`, 11);

    yPosition += 15;

    // Executive Summary Section - A4 Optimized
    checkPageBreak(50);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(31, 41, 55);
    addLeftText('Executive Summary', 14);
    yPosition += 5;

    // A4 Optimized Summary Table
    const summaryData = [
      ['Total E-Waste Requests', reportData.totalRequests.toString()],
      ['Completion Rate', `${reportData.completionRate.toFixed(1)}%`],
      ['Average Processing Time', `${reportData.averageProcessingDays} days`],
      ['Most Common Device', Object.entries(reportData.deviceTypeBreakdown || {})
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A']
    ];

    // Create A4-optimized summary table
    doc.autoTable({
      startY: yPosition,
      head: [['Key Performance Indicator', 'Value']],
      body: summaryData,
      theme: 'striped',
      headStyles: { 
        fillColor: [34, 197, 94],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 11,
        halign: 'center'
      },
      bodyStyles: { 
        fillColor: [248, 250, 252],
        textColor: [31, 41, 55],
        fontSize: 10
      },
      alternateRowStyles: { 
        fillColor: [255, 255, 255] 
      },
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: contentWidth * 0.65 },
        1: { cellWidth: contentWidth * 0.35, halign: 'center', fontStyle: 'bold' }
      }
    });

    yPosition = doc.lastAutoTable.finalY + 20;

    // Status Breakdown Section - A4 Optimized
    checkPageBreak(70);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(31, 41, 55);
    addLeftText('Request Status Analysis', 14);
    yPosition += 5;

    const statusData = Object.entries(reportData.statusBreakdown || {}).map(([status, count]) => [
      status.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
      count.toString(),
      `${reportData.totalRequests > 0 ? ((count / reportData.totalRequests) * 100).toFixed(1) : 0}%`
    ]);

    doc.autoTable({
      startY: yPosition,
      head: [['Request Status', 'Count', 'Percentage']],
      body: statusData,
      theme: 'striped',
      headStyles: { 
        fillColor: [59, 130, 246],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 11,
        halign: 'center'
      },
      bodyStyles: { 
        textColor: [31, 41, 55],
        fontSize: 10
      },
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: contentWidth * 0.5 },
        1: { halign: 'center', cellWidth: contentWidth * 0.25 },
        2: { halign: 'center', fontStyle: 'bold', cellWidth: contentWidth * 0.25 }
      }
    });

    yPosition = doc.lastAutoTable.finalY + 20;

    // Device Type Analysis Section - A4 Optimized
    checkPageBreak(70);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(31, 41, 55);
    addLeftText('Device Type Distribution', 14);
    yPosition += 5;

    const deviceData = Object.entries(reportData.deviceTypeBreakdown || {}).map(([device, count]) => [
      device.charAt(0).toUpperCase() + device.slice(1).toLowerCase(),
      count.toString(),
      `${reportData.totalRequests > 0 ? ((count / reportData.totalRequests) * 100).toFixed(1) : 0}%`
    ]);

    doc.autoTable({
      startY: yPosition,
      head: [['Device Category', 'Requests', 'Share']],
      body: deviceData,
      theme: 'striped',
      headStyles: { 
        fillColor: [139, 92, 246],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 11,
        halign: 'center'
      },
      bodyStyles: { 
        textColor: [31, 41, 55],
        fontSize: 10
      },
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: contentWidth * 0.5 },
        1: { halign: 'center', cellWidth: contentWidth * 0.25 },
        2: { halign: 'center', fontStyle: 'bold', cellWidth: contentWidth * 0.25 }
      }
    });

    yPosition = doc.lastAutoTable.finalY + 20;

    // Top Users Section - A4 Optimized
    if (reportData.topUsers && reportData.topUsers.length > 0) {
      checkPageBreak(90);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(31, 41, 55);
      addLeftText('Top Active Users', 14);
      yPosition += 5;

      const userData = reportData.topUsers.slice(0, 8).map((user, index) => [
        (index + 1).toString(),
        user.userName || 'N/A',
        user.userEmail.length > 25 ? user.userEmail.substring(0, 22) + '...' : user.userEmail,
        user.totalRequests.toString(),
        user.completedRequests.toString(),
        `${user.completionRate.toFixed(1)}%`
      ]);

      doc.autoTable({
        startY: yPosition,
        head: [['#', 'User Name', 'Email', 'Total', 'Done', 'Rate']],
        body: userData,
        theme: 'striped',
        headStyles: { 
          fillColor: [16, 185, 129],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 10,
          halign: 'center'
        },
        bodyStyles: { 
          textColor: [31, 41, 55],
          fontSize: 9
        },
        margin: { left: margin, right: margin },
        tableWidth: contentWidth,
        columnStyles: {
          0: { cellWidth: contentWidth * 0.08, halign: 'center', fontStyle: 'bold' },
          1: { cellWidth: contentWidth * 0.25, fontStyle: 'bold' },
          2: { cellWidth: contentWidth * 0.35, fontSize: 8 },
          3: { cellWidth: contentWidth * 0.12, halign: 'center' },
          4: { cellWidth: contentWidth * 0.12, halign: 'center' },
          5: { cellWidth: contentWidth * 0.08, halign: 'center', fontStyle: 'bold' }
        }
      });

      yPosition = doc.lastAutoTable.finalY + 15;
    }

    // Daily Activity Trends - A4 Optimized (if available)
    if (reportData.dailyStats && reportData.dailyStats.length > 0) {
      checkPageBreak(90);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(31, 41, 55);
      addLeftText('Daily Activity Overview', 14);
      yPosition += 5;

      // Limit to recent 10 days for A4 space optimization
      const recentStats = reportData.dailyStats.slice(-10);
      const dailyData = recentStats.map(stat => [
        new Date(stat.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        stat.requestsCreated.toString(),
        stat.requestsCompleted.toString(),
        stat.requestsApproved.toString(),
        stat.requestsRejected.toString()
      ]);

      doc.autoTable({
        startY: yPosition,
        head: [['Date', 'New', 'Done', 'Approved', 'Rejected']],
        body: dailyData,
        theme: 'striped',
        headStyles: { 
          fillColor: [245, 158, 11],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 10,
          halign: 'center'
        },
        bodyStyles: { 
          textColor: [31, 41, 55],
          fontSize: 9
        },
        margin: { left: margin, right: margin },
        tableWidth: contentWidth,
        columnStyles: {
          0: { cellWidth: contentWidth * 0.25, fontStyle: 'bold' },
          1: { cellWidth: contentWidth * 0.1875, halign: 'center' },
          2: { cellWidth: contentWidth * 0.1875, halign: 'center' },
          3: { cellWidth: contentWidth * 0.1875, halign: 'center' },
          4: { cellWidth: contentWidth * 0.1875, halign: 'center' }
        }
      });

      yPosition = doc.lastAutoTable.finalY + 15;
    }

    // Request Details Table Section - A4 Optimized
    checkPageBreak(80);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(31, 41, 55);
    addLeftText('Request Details Summary', 14);
    yPosition += 5;

    // Request Details Table - Use real data if available
    let requestTableData = [];
    
    if (reportData.requestDetails && reportData.requestDetails.length > 0) {
      // Add note about data scope
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(107, 114, 128);
      doc.text(`Showing ${Math.min(reportData.requestDetails.length, 15)} most recent requests with full details from the report period.`, margin, yPosition);
      yPosition += 12;

      // Convert real data to table format (limit to 15 for A4 space with more columns)
      requestTableData = reportData.requestDetails.slice(0, 15).map(req => [
        req.requestId,
        new Date(req.requestDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        req.userName || 'N/A',
        req.userEmail || 'N/A',
        req.deviceType || 'N/A',
        req.deviceCondition || 'N/A',
        req.status || 'PENDING'
      ]);
    } else {
      // Fallback to sample data if no real data available
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(107, 114, 128);
      doc.text('Note: No detailed request data available for this report period.', margin, yPosition);
      yPosition += 12;

      // Sample data as fallback
      requestTableData = [
        ['REQ001', 'Sep 15', 'Sample User', 'sample@email.com', 'Mobile', 'Working', 'Completed'],
        ['REQ002', 'Sep 16', 'Test User', 'test@email.com', 'Laptop', 'Not Working', 'In Progress'],
        ['REQ003', 'Sep 17', 'Demo User', 'demo@email.com', 'Tablet', 'Partially Working', 'Scheduled']
      ];
    }

    // Create A4-optimized request details table with email and full details
    doc.autoTable({
      startY: yPosition,
      head: [['ID', 'Date', 'User Name', 'Email', 'Device', 'Condition', 'Status']],
      body: requestTableData,
      theme: 'striped',
      headStyles: { 
        fillColor: [220, 38, 127], // Pink/magenta color for request details
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
        halign: 'center'
      },
      bodyStyles: { 
        textColor: [31, 41, 55],
        fontSize: 7,
        cellPadding: 2
      },
      alternateRowStyles: {
        fillColor: [252, 231, 243] // Light pink alternate rows
      },
      margin: { left: margin, right: margin },
      tableWidth: contentWidth,
      columnStyles: {
        0: { cellWidth: contentWidth * 0.10, halign: 'center', fontStyle: 'bold' }, // ID
        1: { cellWidth: contentWidth * 0.12, halign: 'center' }, // Date
        2: { cellWidth: contentWidth * 0.18, fontStyle: 'bold' }, // User Name
        3: { cellWidth: contentWidth * 0.25, fontSize: 6 }, // Email
        4: { cellWidth: contentWidth * 0.15 }, // Device
        5: { cellWidth: contentWidth * 0.12 }, // Condition
        6: { cellWidth: contentWidth * 0.08, halign: 'center', fontStyle: 'bold' } // Status
      },
      // Enable text wrapping for better display of full content
      styles: {
        overflow: 'linebreak',
        cellWidth: 'wrap'
      }
    });

    yPosition = doc.lastAutoTable.finalY + 20;

    

    // A4 Optimized Footer
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      // Footer line
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, pageHeight - 25, pageWidth - margin, pageHeight - 25);
      
      // Footer text
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 20, pageHeight - 15);
      doc.text('EcoWaste Management Portal - Confidential Report', margin, pageHeight - 15);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, pageHeight - 8);
    }

    // Save the PDF
    const fileName = `ewaste-report-${reportType.toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);

    return fileName;
  },

  /**
   * Generate insights based on report data
   */
  generateInsights: (reportData) => {
    const insights = [];
    
    // Completion rate insights
    if (reportData.completionRate > 80) {
      insights.push('Excellent completion rate indicates efficient processing workflow.');
    } else if (reportData.completionRate > 60) {
      insights.push('Good completion rate with room for improvement in processing efficiency.');
    } else {
      insights.push('Low completion rate suggests need for process optimization and bottleneck analysis.');
    }

    // Processing time insights
    if (reportData.averageProcessingDays <= 2) {
      insights.push('Fast processing times demonstrate excellent operational efficiency.');
    } else if (reportData.averageProcessingDays <= 5) {
      insights.push('Moderate processing times are acceptable but could be optimized further.');
    } else {
      insights.push('Extended processing times indicate potential workflow bottlenecks requiring attention.');
    }

    // Status distribution insights
    const statusBreakdown = reportData.statusBreakdown || {};
    const pendingCount = statusBreakdown.PENDING || 0;
    const totalRequests = reportData.totalRequests;
    
    if (pendingCount / totalRequests > 0.3) {
      insights.push('High number of pending requests suggests need for increased processing capacity.');
    }

    // Device type insights
    const deviceBreakdown = reportData.deviceTypeBreakdown || {};
    const topDevice = Object.entries(deviceBreakdown).sort(([,a], [,b]) => b - a)[0];
    if (topDevice) {
      insights.push(`${topDevice[0]} is the most common device type, representing ${((topDevice[1] / totalRequests) * 100).toFixed(1)}% of requests.`);
    }

    // User engagement insights
    if (reportData.topUsers && reportData.topUsers.length > 0) {
      const avgUserRequests = reportData.topUsers.reduce((sum, user) => sum + user.totalRequests, 0) / reportData.topUsers.length;
      if (avgUserRequests > 5) {
        insights.push('High user engagement indicates strong adoption of the e-waste management system.');
      }
    }

    // Seasonal/trend insights
    if (reportData.dailyStats && reportData.dailyStats.length > 7) {
      const recentActivity = reportData.dailyStats.slice(-7).reduce((sum, day) => sum + day.requestsCreated, 0);
      const earlierActivity = reportData.dailyStats.slice(0, 7).reduce((sum, day) => sum + day.requestsCreated, 0);
      
      if (recentActivity > earlierActivity * 1.2) {
        insights.push('Recent upward trend in request volume indicates growing environmental awareness.');
      } else if (recentActivity < earlierActivity * 0.8) {
        insights.push('Recent decline in request volume may require promotional campaigns or process improvements.');
      }
    }

    return insights;
  },

};

export default pdfReportService;
