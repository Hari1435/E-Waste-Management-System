package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.PickupOTPRequestDto;
import com.example.E_Waste.Management.dto.PickupOTPVerificationDto;
import com.example.E_Waste.Management.service.PickupOTPService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/pickup-otp")
@CrossOrigin(origins = "*")
public class PickupOTPController {

    @Autowired
    private PickupOTPService pickupOTPService;

    /**
     * Generate and send OTP for pickup verification
     */
    @PostMapping("/generate")
    @PreAuthorize("hasRole('PICKUP_PERSON')")
    public ResponseEntity<Map<String, Object>> generateOTP(@RequestBody PickupOTPRequestDto request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String otpCode = pickupOTPService.generatePickupOTP(request.getRequestId(), request.getPickupPersonId());
            
            response.put("success", true);
            response.put("message", "OTP has been sent to the customer's email");
            response.put("requestId", request.getRequestId());
            // Don't return the actual OTP code for security reasons
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to generate OTP: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Verify OTP for pickup confirmation
     */
    @PostMapping("/verify")
    @PreAuthorize("hasRole('PICKUP_PERSON')")
    public ResponseEntity<Map<String, Object>> verifyOTP(@RequestBody PickupOTPVerificationDto request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            boolean isValid = pickupOTPService.verifyPickupOTP(
                request.getRequestId(), 
                request.getOtpCode(), 
                request.getPickupPersonId()
            );
            
            if (isValid) {
                response.put("success", true);
                response.put("message", "OTP verified successfully");
                response.put("verified", true);
            } else {
                response.put("success", false);
                response.put("message", "Invalid or expired OTP");
                response.put("verified", false);
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to verify OTP: " + e.getMessage());
            response.put("verified", false);
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Check if OTP is required for status update
     */
    @GetMapping("/check-required")
    @PreAuthorize("hasRole('PICKUP_PERSON')")
    public ResponseEntity<Map<String, Object>> checkOTPRequired(
            @RequestParam String currentStatus,
            @RequestParam String newStatus) {
        
        Map<String, Object> response = new HashMap<>();
        
        boolean required = pickupOTPService.isOTPRequired(currentStatus, newStatus);
        
        response.put("success", true);
        response.put("otpRequired", required);
        response.put("message", required ? "OTP verification is required for this status update" : "No OTP required");
        
        return ResponseEntity.ok(response);
    }

    /**
     * Get active OTP status for a request
     */
    @GetMapping("/status")
    @PreAuthorize("hasRole('PICKUP_PERSON')")
    public ResponseEntity<Map<String, Object>> getOTPStatus(
            @RequestParam Long requestId,
            @RequestParam Long pickupPersonId) {
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            var activeOTP = pickupOTPService.getActiveOTP(requestId, pickupPersonId);
            
            response.put("success", true);
            response.put("hasActiveOTP", activeOTP.isPresent());
            
            if (activeOTP.isPresent()) {
                response.put("otpCreatedAt", activeOTP.get().getCreatedAt());
                response.put("otpExpiresAt", activeOTP.get().getExpiresAt());
                response.put("isExpired", !activeOTP.get().isValid());
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to get OTP status: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
