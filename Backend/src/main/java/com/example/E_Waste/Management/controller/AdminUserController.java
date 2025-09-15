package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "*")
public class AdminUserController {

    @Autowired
    private UserService userService;

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        try {
            List<User> users = userService.getAllUsers();
            // Filter out admin users - only show regular users
            List<User> regularUsers = users.stream()
                .filter(user -> user.getRole() != User.Role.ADMIN)
                .toList();
            return ResponseEntity.ok(regularUsers);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/users/{userId}/status")
    public ResponseEntity<Map<String, Object>> updateUserStatus(
            @PathVariable Long userId,
            @RequestBody Map<String, Boolean> statusUpdate) {
        try {
            boolean isActive = statusUpdate.get("isActive");
            User updatedUser = userService.updateUserStatus(userId, isActive);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", isActive ? "User unblocked successfully" : "User blocked successfully",
                "user", updatedUser
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of(
                "success", false,
                "message", "Failed to update user status"
            ));
        }
    }

    @GetMapping("/users/stats")
    public ResponseEntity<Map<String, Object>> getUserStats() {
        try {
            List<User> users = userService.getAllUsers();
            // Filter out admin users for stats - only count regular users
            List<User> regularUsers = users.stream()
                .filter(user -> user.getRole() != User.Role.ADMIN)
                .toList();
            
            long totalUsers = regularUsers.size();
            long activeUsers = regularUsers.stream().filter(user -> user.getActive()).count();
            long blockedUsers = totalUsers - activeUsers;
            
            return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "activeUsers", activeUsers,
                "blockedUsers", blockedUsers
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
