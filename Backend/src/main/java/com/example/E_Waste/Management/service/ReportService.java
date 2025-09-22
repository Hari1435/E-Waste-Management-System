package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.dto.ReportDto;
import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.repository.EWasteRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {
    
    @Autowired
    private EWasteRequestRepository eWasteRequestRepository;
    
    /**
     * Generate weekly report for the current week
     */
    public ReportDto.ReportSummary generateWeeklyReport() {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(6); // Last 7 days
        return generateReport("WEEKLY", startDate, endDate);
    }
    
    /**
     * Generate monthly report for the current month
     */
    public ReportDto.ReportSummary generateMonthlyReport() {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.withDayOfMonth(1); // First day of current month
        return generateReport("MONTHLY", startDate, endDate);
    }
    
    /**
     * Generate yearly report for the current year
     */
    public ReportDto.ReportSummary generateYearlyReport() {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.withDayOfYear(1); // First day of current year
        return generateReport("YEARLY", startDate, endDate);
    }
    
    /**
     * Generate custom report for specified date range
     */
    public ReportDto.ReportSummary generateCustomReport(LocalDate startDate, LocalDate endDate) {
        return generateReport("CUSTOM", startDate, endDate);
    }
    
    /**
     * Core method to generate report for any date range
     */
    private ReportDto.ReportSummary generateReport(String reportType, LocalDate startDate, LocalDate endDate) {
        System.out.println("📊 Generating " + reportType + " report from " + startDate + " to " + endDate);
        
        // Convert LocalDate to LocalDateTime for database queries
        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59);
        
        // Fetch all requests in the date range
        List<EWasteRequest> requests = eWasteRequestRepository.findByCreatedAtBetween(startDateTime, endDateTime);
        
        ReportDto.ReportSummary report = new ReportDto.ReportSummary(reportType, startDate, endDate);
        
        // Calculate basic statistics
        report.setTotalRequests(requests.size());
        report.setStatusBreakdown(calculateStatusBreakdown(requests));
        report.setDeviceTypeBreakdown(calculateDeviceTypeBreakdown(requests));
        report.setDailyStats(calculateDailyStats(requests, startDate, endDate));
        report.setTopUsers(calculateTopUsers(requests));
        report.setRequestDetails(calculateRequestDetails(requests));
        report.setCompletionRate(calculateCompletionRate(requests));
        report.setAverageProcessingDays(calculateAverageProcessingDays(requests));
        
        System.out.println("✅ Report generated successfully with " + requests.size() + " requests");
        return report;
    }
    
    /**
     * Calculate status breakdown
     */
    private Map<String, Integer> calculateStatusBreakdown(List<EWasteRequest> requests) {
        Map<String, Integer> statusBreakdown = new HashMap<>();
        
        // Initialize all possible statuses
        statusBreakdown.put("PENDING", 0);
        statusBreakdown.put("APPROVED", 0);
        statusBreakdown.put("REJECTED", 0);
        statusBreakdown.put("SCHEDULED", 0);
        statusBreakdown.put("IN_PROGRESS", 0);
        statusBreakdown.put("COMPLETED", 0);
        
        // Count requests by status
        for (EWasteRequest request : requests) {
            String status = request.getStatus() != null ? request.getStatus().toString() : "PENDING";
            statusBreakdown.put(status, statusBreakdown.getOrDefault(status, 0) + 1);
        }
        
        return statusBreakdown;
    }
    
    /**
     * Calculate device type breakdown
     */
    private Map<String, Integer> calculateDeviceTypeBreakdown(List<EWasteRequest> requests) {
        Map<String, Integer> deviceTypeBreakdown = new HashMap<>();
        
        for (EWasteRequest request : requests) {
            String deviceType = request.getDeviceType() != null ? request.getDeviceType() : "UNKNOWN";
            deviceTypeBreakdown.put(deviceType, deviceTypeBreakdown.getOrDefault(deviceType, 0) + 1);
        }
        
        return deviceTypeBreakdown;
    }
    
    /**
     * Calculate daily statistics
     */
    private List<ReportDto.DailyStats> calculateDailyStats(List<EWasteRequest> requests, LocalDate startDate, LocalDate endDate) {
        List<ReportDto.DailyStats> dailyStats = new ArrayList<>();
        
        // Create a map for quick lookup
        Map<LocalDate, List<EWasteRequest>> requestsByDate = requests.stream()
            .collect(Collectors.groupingBy(request -> request.getCreatedAt().toLocalDate()));
        
        // Generate stats for each day in the range
        LocalDate currentDate = startDate;
        while (!currentDate.isAfter(endDate)) {
            List<EWasteRequest> dayRequests = requestsByDate.getOrDefault(currentDate, new ArrayList<>());
            
            int requestsCreated = dayRequests.size();
            int requestsCompleted = (int) dayRequests.stream()
                .filter(r -> r.getStatus() == EWasteRequest.RequestStatus.COMPLETED)
                .count();
            int requestsApproved = (int) dayRequests.stream()
                .filter(r -> r.getStatus() == EWasteRequest.RequestStatus.APPROVED)
                .count();
            int requestsRejected = (int) dayRequests.stream()
                .filter(r -> r.getStatus() == EWasteRequest.RequestStatus.REJECTED)
                .count();
            
            dailyStats.add(new ReportDto.DailyStats(currentDate, requestsCreated, requestsCompleted, requestsApproved, requestsRejected));
            currentDate = currentDate.plusDays(1);
        }
        
        return dailyStats;
    }
    
    /**
     * Calculate detailed request information
     */
    private List<ReportDto.RequestDetail> calculateRequestDetails(List<EWasteRequest> requests) {
        return requests.stream()
            .limit(50) // Limit to 50 requests for PDF space optimization
            .map(request -> {
                String requestId = "REQ" + String.format("%03d", request.getId());
                String requestDate = request.getCreatedAt().toLocalDate().toString();
                String userName = request.getUser() != null ? request.getUser().getName() : "N/A";
                String userEmail = request.getUser() != null ? request.getUser().getEmail() : "N/A";
                String deviceType = request.getDeviceType() != null ? request.getDeviceType() : "N/A";
                String deviceCondition = request.getCondition() != null ? request.getCondition() : "N/A";
                String status = request.getStatus() != null ? request.getStatus().toString() : "PENDING";
                String scheduledDate = request.getScheduledDate() != null ? request.getScheduledDate().toString() : "TBD";
                String pickupPersonnel = request.getPickupPersonEmail() != null ? request.getPickupPersonEmail() : "Not Assigned";
                String address = request.getPickupAddress() != null ? 
                    (request.getPickupAddress().length() > 30 ? request.getPickupAddress().substring(0, 27) + "..." : request.getPickupAddress()) 
                    : "N/A";
                
                return new ReportDto.RequestDetail(
                    requestId, requestDate, userName, userEmail, deviceType, 
                    deviceCondition, status, scheduledDate, pickupPersonnel, address
                );
            })
            .collect(Collectors.toList());
    }
    
    /**
     * Calculate top users by request count
     */
    private List<ReportDto.TopUser> calculateTopUsers(List<EWasteRequest> requests) {
        Map<String, List<EWasteRequest>> requestsByUser = requests.stream()
            .filter(r -> r.getUser() != null)
            .collect(Collectors.groupingBy(r -> r.getUser().getEmail()));
        
        return requestsByUser.entrySet().stream()
            .map(entry -> {
                List<EWasteRequest> userRequests = entry.getValue();
                EWasteRequest firstRequest = userRequests.get(0);
                String userName = firstRequest.getUser().getName();
                String userEmail = entry.getKey();
                int totalRequests = userRequests.size();
                int completedRequests = (int) userRequests.stream()
                    .filter(r -> r.getStatus() == EWasteRequest.RequestStatus.COMPLETED)
                    .count();
                
                return new ReportDto.TopUser(userName, userEmail, totalRequests, completedRequests);
            })
            .sorted((a, b) -> Integer.compare(b.getTotalRequests(), a.getTotalRequests()))
            .limit(10) // Top 10 users
            .collect(Collectors.toList());
    }
    
    /**
     * Calculate completion rate
     */
    private double calculateCompletionRate(List<EWasteRequest> requests) {
        if (requests.isEmpty()) return 0.0;
        
        long completedRequests = requests.stream()
            .filter(r -> r.getStatus() == EWasteRequest.RequestStatus.COMPLETED)
            .count();
        
        return (double) completedRequests / requests.size() * 100;
    }
    
    /**
     * Calculate average processing days
     */
    private int calculateAverageProcessingDays(List<EWasteRequest> requests) {
        List<EWasteRequest> completedRequests = requests.stream()
            .filter(r -> r.getStatus() == EWasteRequest.RequestStatus.COMPLETED && r.getUpdatedAt() != null)
            .collect(Collectors.toList());
        
        if (completedRequests.isEmpty()) return 0;
        
        double averageDays = completedRequests.stream()
            .mapToLong(r -> ChronoUnit.DAYS.between(r.getCreatedAt(), r.getUpdatedAt()))
            .average()
            .orElse(0.0);
        
        return (int) Math.round(averageDays);
    }
    
    /**
     * Get report statistics for dashboard
     */
    public Map<String, Object> getReportStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        // Get current period reports
        ReportDto.ReportSummary weeklyReport = generateWeeklyReport();
        ReportDto.ReportSummary monthlyReport = generateMonthlyReport();
        ReportDto.ReportSummary yearlyReport = generateYearlyReport();
        
        stats.put("weekly", Map.of(
            "totalRequests", weeklyReport.getTotalRequests(),
            "completionRate", weeklyReport.getCompletionRate(),
            "statusBreakdown", weeklyReport.getStatusBreakdown()
        ));
        
        stats.put("monthly", Map.of(
            "totalRequests", monthlyReport.getTotalRequests(),
            "completionRate", monthlyReport.getCompletionRate(),
            "statusBreakdown", monthlyReport.getStatusBreakdown()
        ));
        
        stats.put("yearly", Map.of(
            "totalRequests", yearlyReport.getTotalRequests(),
            "completionRate", yearlyReport.getCompletionRate(),
            "statusBreakdown", yearlyReport.getStatusBreakdown()
        ));
        
        return stats;
    }
}
