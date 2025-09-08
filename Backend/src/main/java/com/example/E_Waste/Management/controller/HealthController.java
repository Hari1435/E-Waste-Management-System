package com.example.E_Waste.Management.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
@CrossOrigin(origins = "http://localhost:5173")
public class HealthController {
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("timestamp", LocalDateTime.now());
        response.put("service", "E-Waste Management API");
        response.put("version", "1.0.0");
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/milestone2")
    public ResponseEntity<Map<String, Object>> milestone2Status() {
        Map<String, Object> response = new HashMap<>();
        response.put("milestone", "Milestone 2: E-Waste Request Submission Module");
        response.put("status", "COMPLETED");
        response.put("features", new String[]{
            "E-Waste Submission Form with all required fields",
            "Multiple image upload support",
            "Request status tracking (PENDING, APPROVED, REJECTED, SCHEDULED)",
            "User dashboard with request history",
            "Device types, conditions, and time slots endpoints",
            "Request validation and summary endpoints",
            "Comprehensive backend processing and storage"
        });
        response.put("endpoints", new String[]{
            "POST /api/ewaste-requests - Create new request",
            "POST /api/ewaste-requests/{id}/images - Upload images",
            "GET /api/ewaste-requests/my-requests - Get user requests",
            "GET /api/ewaste-requests/{id} - Get specific request",
            "GET /api/ewaste-requests/stats - Get user statistics",
            "GET /api/ewaste-requests/summary - Get user summary",
            "GET /api/device-types - Get device types",
            "GET /api/device-types/conditions - Get device conditions",
            "GET /api/device-types/time-slots - Get time slots"
        });
        
        return ResponseEntity.ok(response);
    }
}