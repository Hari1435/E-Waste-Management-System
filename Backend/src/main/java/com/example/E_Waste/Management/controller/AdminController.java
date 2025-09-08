package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.UserRegistrationDto;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
public class AdminController {
    
    @Autowired
    private UserService userService;
    
    @PostMapping("/create-admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createAdmin(@Valid @RequestBody UserRegistrationDto adminRequest) {
        try {
            User admin = userService.createAdminUser(
                adminRequest.getName(),
                adminRequest.getEmail(),
                adminRequest.getPassword()
            );
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Admin user created successfully!");
            response.put("adminId", admin.getId().toString());
            response.put("email", admin.getEmail());
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> adminDashboard() {
        Map<String, String> response = new HashMap<>();
        response.put("message", "Welcome to Admin Dashboard!");
        response.put("access", "Admin access granted");
        
        return ResponseEntity.ok(response);
    }
}