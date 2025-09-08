package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/debug")
@CrossOrigin(origins = "http://localhost:5173")
public class DebugController {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @PostMapping("/check-password")
    public ResponseEntity<?> checkPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String rawPassword = request.get("password");
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            User user = userRepository.findByEmail(email).orElse(null);
            
            if (user == null) {
                response.put("success", false);
                response.put("message", "User not found");
                return ResponseEntity.badRequest().body(response);
            }
            
            String storedHash = user.getPassword();
            boolean matches = passwordEncoder.matches(rawPassword, storedHash);
            
            response.put("success", true);
            response.put("email", email);
            response.put("passwordMatches", matches);
            response.put("storedHashPrefix", storedHash != null ? storedHash.substring(0, Math.min(20, storedHash.length())) + "..." : "null");
            response.put("rawPasswordLength", rawPassword != null ? rawPassword.length() : 0);
            response.put("userId", user.getId());
            response.put("userName", user.getName());
            response.put("userRole", user.getRole().name());
            
            System.out.println("🔍 Password Debug for " + email + ":");
            System.out.println("   Raw password: " + rawPassword);
            System.out.println("   Stored hash: " + storedHash);
            System.out.println("   Matches: " + matches);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/users")
    public ResponseEntity<?> listUsers() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            var users = userRepository.findAll();
            
            response.put("success", true);
            response.put("totalUsers", users.size());
            response.put("users", users.stream().map(user -> {
                Map<String, Object> userInfo = new HashMap<>();
                userInfo.put("id", user.getId());
                userInfo.put("name", user.getName());
                userInfo.put("email", user.getEmail());
                userInfo.put("role", user.getRole().name());
                userInfo.put("emailVerified", user.getEmailVerified());
                userInfo.put("createdAt", user.getCreatedAt());
                return userInfo;
            }).toList());
            
            System.out.println("📊 Database contains " + users.size() + " users:");
            users.forEach(user -> {
                System.out.println("   - " + user.getEmail() + " (" + user.getName() + ", " + user.getRole() + ")");
            });
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String newPassword = request.get("newPassword");
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            User user = userRepository.findByEmail(email).orElse(null);
            
            if (user == null) {
                response.put("success", false);
                response.put("message", "User not found");
                return ResponseEntity.badRequest().body(response);
            }
            
            String oldHash = user.getPassword();
            String newHash = passwordEncoder.encode(newPassword);
            
            user.setPassword(newHash);
            userRepository.save(user);
            
            response.put("success", true);
            response.put("message", "Password updated successfully");
            response.put("oldHashPrefix", oldHash != null ? oldHash.substring(0, Math.min(20, oldHash.length())) + "..." : "null");
            response.put("newHashPrefix", newHash.substring(0, Math.min(20, newHash.length())) + "...");
            
            System.out.println("🔄 Password Reset for " + email + ":");
            System.out.println("   Old hash: " + oldHash);
            System.out.println("   New hash: " + newHash);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}