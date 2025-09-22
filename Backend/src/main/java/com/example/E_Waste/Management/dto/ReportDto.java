package com.example.E_Waste.Management.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class ReportDto {
    
    public static class ReportSummary {
        private String reportType; // WEEKLY, MONTHLY, YEARLY
        private LocalDate startDate;
        private LocalDate endDate;
        private int totalRequests;
        private Map<String, Integer> statusBreakdown;
        private Map<String, Integer> deviceTypeBreakdown;
        private List<DailyStats> dailyStats;
        private List<TopUser> topUsers;
        private List<RequestDetail> requestDetails;
        private double completionRate;
        private int averageProcessingDays;
        
        // Constructors
        public ReportSummary() {}
        
        public ReportSummary(String reportType, LocalDate startDate, LocalDate endDate) {
            this.reportType = reportType;
            this.startDate = startDate;
            this.endDate = endDate;
        }
        
        // Getters and Setters
        public String getReportType() { return reportType; }
        public void setReportType(String reportType) { this.reportType = reportType; }
        
        public LocalDate getStartDate() { return startDate; }
        public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
        
        public LocalDate getEndDate() { return endDate; }
        public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
        
        public int getTotalRequests() { return totalRequests; }
        public void setTotalRequests(int totalRequests) { this.totalRequests = totalRequests; }
        
        public Map<String, Integer> getStatusBreakdown() { return statusBreakdown; }
        public void setStatusBreakdown(Map<String, Integer> statusBreakdown) { this.statusBreakdown = statusBreakdown; }
        
        public Map<String, Integer> getDeviceTypeBreakdown() { return deviceTypeBreakdown; }
        public void setDeviceTypeBreakdown(Map<String, Integer> deviceTypeBreakdown) { this.deviceTypeBreakdown = deviceTypeBreakdown; }
        
        public List<DailyStats> getDailyStats() { return dailyStats; }
        public void setDailyStats(List<DailyStats> dailyStats) { this.dailyStats = dailyStats; }
        
        public List<TopUser> getTopUsers() { return topUsers; }
        public void setTopUsers(List<TopUser> topUsers) { this.topUsers = topUsers; }
        
        public List<RequestDetail> getRequestDetails() { return requestDetails; }
        public void setRequestDetails(List<RequestDetail> requestDetails) { this.requestDetails = requestDetails; }
        
        public double getCompletionRate() { return completionRate; }
        public void setCompletionRate(double completionRate) { this.completionRate = completionRate; }
        
        public int getAverageProcessingDays() { return averageProcessingDays; }
        public void setAverageProcessingDays(int averageProcessingDays) { this.averageProcessingDays = averageProcessingDays; }
    }
    
    public static class DailyStats {
        private LocalDate date;
        private int requestsCreated;
        private int requestsCompleted;
        private int requestsApproved;
        private int requestsRejected;
        
        // Constructors
        public DailyStats() {}
        
        public DailyStats(LocalDate date, int requestsCreated, int requestsCompleted, int requestsApproved, int requestsRejected) {
            this.date = date;
            this.requestsCreated = requestsCreated;
            this.requestsCompleted = requestsCompleted;
            this.requestsApproved = requestsApproved;
            this.requestsRejected = requestsRejected;
        }
        
        // Getters and Setters
        public LocalDate getDate() { return date; }
        public void setDate(LocalDate date) { this.date = date; }
        
        public int getRequestsCreated() { return requestsCreated; }
        public void setRequestsCreated(int requestsCreated) { this.requestsCreated = requestsCreated; }
        
        public int getRequestsCompleted() { return requestsCompleted; }
        public void setRequestsCompleted(int requestsCompleted) { this.requestsCompleted = requestsCompleted; }
        
        public int getRequestsApproved() { return requestsApproved; }
        public void setRequestsApproved(int requestsApproved) { this.requestsApproved = requestsApproved; }
        
        public int getRequestsRejected() { return requestsRejected; }
        public void setRequestsRejected(int requestsRejected) { this.requestsRejected = requestsRejected; }
    }
    
    public static class TopUser {
        private String userName;
        private String userEmail;
        private int totalRequests;
        private int completedRequests;
        private double completionRate;
        
        // Constructors
        public TopUser() {}
        
        public TopUser(String userName, String userEmail, int totalRequests, int completedRequests) {
            this.userName = userName;
            this.userEmail = userEmail;
            this.totalRequests = totalRequests;
            this.completedRequests = completedRequests;
            this.completionRate = totalRequests > 0 ? (double) completedRequests / totalRequests * 100 : 0;
        }
        
        // Getters and Setters
        public String getUserName() { return userName; }
        public void setUserName(String userName) { this.userName = userName; }
        
        public String getUserEmail() { return userEmail; }
        public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
        
        public int getTotalRequests() { return totalRequests; }
        public void setTotalRequests(int totalRequests) { this.totalRequests = totalRequests; }
        
        public int getCompletedRequests() { return completedRequests; }
        public void setCompletedRequests(int completedRequests) { this.completedRequests = completedRequests; }
        
        public double getCompletionRate() { return completionRate; }
        public void setCompletionRate(double completionRate) { this.completionRate = completionRate; }
    }
    
    public static class RequestDetail {
        private String requestId;
        private String requestDate;
        private String userName;
        private String userEmail;
        private String deviceType;
        private String deviceCondition;
        private String status;
        private String scheduledDate;
        private String pickupPersonnel;
        private String address;
        
        // Constructors
        public RequestDetail() {}
        
        public RequestDetail(String requestId, String requestDate, String userName, String userEmail,
                           String deviceType, String deviceCondition, String status, String scheduledDate,
                           String pickupPersonnel, String address) {
            this.requestId = requestId;
            this.requestDate = requestDate;
            this.userName = userName;
            this.userEmail = userEmail;
            this.deviceType = deviceType;
            this.deviceCondition = deviceCondition;
            this.status = status;
            this.scheduledDate = scheduledDate;
            this.pickupPersonnel = pickupPersonnel;
            this.address = address;
        }
        
        // Getters and Setters
        public String getRequestId() { return requestId; }
        public void setRequestId(String requestId) { this.requestId = requestId; }
        
        public String getRequestDate() { return requestDate; }
        public void setRequestDate(String requestDate) { this.requestDate = requestDate; }
        
        public String getUserName() { return userName; }
        public void setUserName(String userName) { this.userName = userName; }
        
        public String getUserEmail() { return userEmail; }
        public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
        
        public String getDeviceType() { return deviceType; }
        public void setDeviceType(String deviceType) { this.deviceType = deviceType; }
        
        public String getDeviceCondition() { return deviceCondition; }
        public void setDeviceCondition(String deviceCondition) { this.deviceCondition = deviceCondition; }
        
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        
        public String getScheduledDate() { return scheduledDate; }
        public void setScheduledDate(String scheduledDate) { this.scheduledDate = scheduledDate; }
        
        public String getPickupPersonnel() { return pickupPersonnel; }
        public void setPickupPersonnel(String pickupPersonnel) { this.pickupPersonnel = pickupPersonnel; }
        
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
    }
    
    public static class ReportFilter {
        private String reportType; // WEEKLY, MONTHLY, YEARLY
        private LocalDate startDate;
        private LocalDate endDate;
        private String status;
        private String deviceType;
        
        // Constructors
        public ReportFilter() {}
        
        // Getters and Setters
        public String getReportType() { return reportType; }
        public void setReportType(String reportType) { this.reportType = reportType; }
        
        public LocalDate getStartDate() { return startDate; }
        public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
        
        public LocalDate getEndDate() { return endDate; }
        public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
        
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        
        public String getDeviceType() { return deviceType; }
        public void setDeviceType(String deviceType) { this.deviceType = deviceType; }
    }
}
