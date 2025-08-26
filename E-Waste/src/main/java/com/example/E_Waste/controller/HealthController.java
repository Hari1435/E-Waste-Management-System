package com.example.E_Waste.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {
    
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getHealthStatus() {
        return ResponseEntity.ok(Map.of(
            "status", "UP",
            "message", "E-Waste API is running successfully",
            "timestamp", LocalDateTime.now(),
            "version", "1.0.0"
        ));
    }
    
    @GetMapping("/public")
    public ResponseEntity<Map<String, String>> getPublicHealth() {
        return ResponseEntity.ok(Map.of(
            "message", "Public endpoint is working",
            "status", "accessible"
        ));
    }
}