package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/init")
public class InitController {
    
    @Autowired
    private UserService userService;
    
    @PostMapping("/create-first-admin")
    public ResponseEntity<?> createFirstAdmin() {
        try {
            // Create the first admin user with default credentials
            User admin = userService.createAdminUser(
                "System Administrator",
                "ahsk321@gmail.com",
                "admin123"
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "First admin user created successfully!");
            response.put("credentials", Map.of(
                "email", "ahsk321@gmail.com",
                "password", "admin123"
            ));
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @GetMapping("/check-admin-exists")
    public ResponseEntity<?> checkAdminExists() {
        try {
            // Check for both admin emails
            boolean adminExists = userService.findByEmail("admin@ewaste.com").isPresent() || 
                                 userService.findByEmail("ahsk321@gmail.com").isPresent();
            
            Map<String, Object> response = new HashMap<>();
            response.put("adminExists", adminExists);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
