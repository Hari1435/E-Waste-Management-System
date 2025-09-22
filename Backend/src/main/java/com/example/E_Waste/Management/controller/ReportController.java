package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.ReportDto;
import com.example.E_Waste.Management.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/reports")
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "*")
public class ReportController {
    
    @Autowired
    private ReportService reportService;
    
    /**
     * Generate weekly report
     */
    @GetMapping("/weekly")
    public ResponseEntity<?> generateWeeklyReport() {
        try {
            System.out.println("📊 Admin requesting weekly report");
            ReportDto.ReportSummary report = reportService.generateWeeklyReport();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Weekly report generated successfully");
            response.put("data", report);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("❌ Error generating weekly report: " + e.getMessage());
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to generate weekly report: " + e.getMessage());
            
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    /**
     * Generate monthly report
     */
    @GetMapping("/monthly")
    public ResponseEntity<?> generateMonthlyReport() {
        try {
            System.out.println("📊 Admin requesting monthly report");
            ReportDto.ReportSummary report = reportService.generateMonthlyReport();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Monthly report generated successfully");
            response.put("data", report);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("❌ Error generating monthly report: " + e.getMessage());
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to generate monthly report: " + e.getMessage());
            
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    /**
     * Generate yearly report
     */
    @GetMapping("/yearly")
    public ResponseEntity<?> generateYearlyReport() {
        try {
            System.out.println("📊 Admin requesting yearly report");
            ReportDto.ReportSummary report = reportService.generateYearlyReport();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Yearly report generated successfully");
            response.put("data", report);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("❌ Error generating yearly report: " + e.getMessage());
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to generate yearly report: " + e.getMessage());
            
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    /**
     * Generate custom report for date range
     */
    @GetMapping("/custom")
    public ResponseEntity<?> generateCustomReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            System.out.println("📊 Admin requesting custom report from " + startDate + " to " + endDate);
            
            // Validate date range
            if (startDate.isAfter(endDate)) {
                Map<String, Object> error = new HashMap<>();
                error.put("success", false);
                error.put("message", "Start date cannot be after end date");
                return ResponseEntity.badRequest().body(error);
            }
            
            ReportDto.ReportSummary report = reportService.generateCustomReport(startDate, endDate);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Custom report generated successfully");
            response.put("data", report);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("❌ Error generating custom report: " + e.getMessage());
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to generate custom report: " + e.getMessage());
            
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    /**
     * Get report statistics for dashboard
     */
    @GetMapping("/statistics")
    public ResponseEntity<?> getReportStatistics() {
        try {
            System.out.println("📊 Admin requesting report statistics");
            Map<String, Object> statistics = reportService.getReportStatistics();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Report statistics retrieved successfully");
            response.put("data", statistics);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("❌ Error getting report statistics: " + e.getMessage());
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to get report statistics: " + e.getMessage());
            
            return ResponseEntity.internalServerError().body(error);
        }
    }
    
    /**
     * Get available report types
     */
    @GetMapping("/types")
    public ResponseEntity<?> getReportTypes() {
        try {
            Map<String, Object> reportTypes = new HashMap<>();
            reportTypes.put("WEEKLY", Map.of(
                "name", "Weekly Report",
                "description", "Last 7 days report",
                "endpoint", "/api/admin/reports/weekly"
            ));
            reportTypes.put("MONTHLY", Map.of(
                "name", "Monthly Report", 
                "description", "Current month report",
                "endpoint", "/api/admin/reports/monthly"
            ));
            reportTypes.put("YEARLY", Map.of(
                "name", "Yearly Report",
                "description", "Current year report", 
                "endpoint", "/api/admin/reports/yearly"
            ));
            reportTypes.put("CUSTOM", Map.of(
                "name", "Custom Report",
                "description", "Custom date range report",
                "endpoint", "/api/admin/reports/custom"
            ));
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Report types retrieved successfully");
            response.put("data", reportTypes);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("❌ Error getting report types: " + e.getMessage());
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to get report types: " + e.getMessage());
            
            return ResponseEntity.internalServerError().body(error);
        }
    }
}
