package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.ApiResponse;
import com.example.E_Waste.Management.dto.JwtResponse;
import com.example.E_Waste.Management.dto.LoginDto;
import com.example.E_Waste.Management.dto.OtpRequestDto;
import com.example.E_Waste.Management.dto.OtpVerificationDto;
import com.example.E_Waste.Management.dto.UserRegistrationDto;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.security.JwtUtils;
import com.example.E_Waste.Management.security.UserPrincipal;
import com.example.E_Waste.Management.service.OtpService;
import com.example.E_Waste.Management.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    AuthenticationManager authenticationManager;
    
    @Autowired
    UserService userService;
    
    @Autowired
    OtpService otpService;
    
    @Autowired
    JwtUtils jwtUtils;
    
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginDto loginRequest) {
        return performUnifiedAuthentication(loginRequest);
    }
    
    @PostMapping("/signin")
    public ResponseEntity<?> signInUser(@RequestBody Map<String, Object> requestBody) {
        try {
            System.out.println("📥 Raw signin request: " + requestBody);
            
            Object emailObj = requestBody.get("email");
            Object passwordObj = requestBody.get("password");
            
            // Handle nested object structure
            if (emailObj instanceof Map) {
                Map<String, Object> nestedData = (Map<String, Object>) emailObj;
                emailObj = nestedData.get("email");
                passwordObj = nestedData.get("password");
                System.out.println("📥 Extracted from nested structure - email: " + emailObj + ", password: " + (passwordObj != null ? "[PRESENT]" : "[MISSING]"));
            }
            
            if (emailObj == null || passwordObj == null) {
                System.out.println("❌ Missing credentials - email: " + emailObj + ", password: " + passwordObj);
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Email and password are required");
                return ResponseEntity.badRequest().body(response);
            }
            
            String email = emailObj.toString();
            String password = passwordObj.toString();
            
            LoginDto loginRequest = new LoginDto();
            loginRequest.setEmail(email);
            loginRequest.setPassword(password);
            
            System.out.println("📥 Processed signin request for: " + email);
            return performUnifiedAuthentication(loginRequest);
            
        } catch (Exception e) {
            System.err.println("❌ Error processing signin request: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Invalid request format");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    private ResponseEntity<?> performUnifiedAuthentication(LoginDto loginRequest) {
        try {
            System.out.println("🔐 Attempting unified authentication for: " + loginRequest.getEmail());
            
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );
            
            Object principal = authentication.getPrincipal();
            String jwt = jwtUtils.generateJwtToken(authentication);
            
            // Handle different user types
            if (principal instanceof UserPrincipal) {
                UserPrincipal userDetails = (UserPrincipal) principal;
                
                // Check if user is blocked
                User user = userService.findByEmail(loginRequest.getEmail()).orElse(null);
                if (user != null && !user.getActive()) {
                    System.out.println("❌ User is blocked: " + loginRequest.getEmail());
                    Map<String, Object> response = new HashMap<>();
                    response.put("success", false);
                    response.put("message", "Your account is blocked. Please contact ahsk321@gmail.com for assistance.");
                    return ResponseEntity.status(403).body(response);
                }
                
                String role = userDetails.getAuthorities().iterator().next().getAuthority();
                if (role.startsWith("ROLE_")) {
                    role = role.substring(5);
                }
                
                System.out.println("✅ User authentication successful for: " + loginRequest.getEmail() + " with role: " + role);
                
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("token", jwt);
                response.put("user", Map.of(
                    "id", userDetails.getId(),
                    "name", userDetails.getName(),
                    "email", userDetails.getEmail(),
                    "role", role
                ));
                
                return ResponseEntity.ok(response);
                
            } else if (principal instanceof com.example.E_Waste.Management.entity.PickupPerson) {
                com.example.E_Waste.Management.entity.PickupPerson pickupPerson = 
                    (com.example.E_Waste.Management.entity.PickupPerson) principal;
                
                // Get role from authorities and strip ROLE_ prefix for consistency
                String role = pickupPerson.getAuthorities().iterator().next().getAuthority();
                if (role.startsWith("ROLE_")) {
                    role = role.substring(5);
                }
                
                System.out.println("✅ Pickup person authentication successful for: " + loginRequest.getEmail() + " with role: " + role);
                
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("token", jwt);
                response.put("user", Map.of(
                    "id", pickupPerson.getId(),
                    "name", pickupPerson.getFullName(),
                    "email", pickupPerson.getEmail(),
                    "role", role
                ));
                
                return ResponseEntity.ok(response);
            }
            
            // Unknown principal type
            System.err.println("❌ Unknown principal type for: " + loginRequest.getEmail());
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Authentication error");
            return ResponseEntity.status(500).body(response);
            
        } catch (org.springframework.security.core.AuthenticationException e) {
            System.err.println("❌ Authentication failed for: " + loginRequest.getEmail() + ", Error: " + e.getMessage());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return ResponseEntity.status(401).body(response);
        } catch (Exception e) {
            System.err.println("❌ Unexpected error during authentication for: " + loginRequest.getEmail() + ", Error: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Authentication service error");
            return ResponseEntity.status(500).body(response);
        }
    }
    
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody UserRegistrationDto signUpRequest) {
        return performRegistration(signUpRequest);
    }
    
    @PostMapping("/signup")
    public ResponseEntity<?> signUpUser(@Valid @RequestBody UserRegistrationDto signUpRequest) {
        return performRegistration(signUpRequest);
    }
    
    private ResponseEntity<?> performRegistration(UserRegistrationDto signUpRequest) {
        try {
            System.out.println("🔏 Attempting registration for: " + signUpRequest.getEmail());
            
            User user = userService.registerUser(signUpRequest);
            
            System.out.println("✅ Registration successful for: " + signUpRequest.getEmail());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "User registered successfully!");
            response.put("userId", user.getId().toString());
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            System.err.println("❌ Registration failed for: " + signUpRequest.getEmail() + ", Error: " + e.getMessage());
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    @PostMapping("/signout")
    public ResponseEntity<?> logoutUser() {
        SecurityContextHolder.clearContext();
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "You've been signed out!");
        
        return ResponseEntity.ok(response);
    }
    
    // ==================== OTP VERIFICATION ENDPOINTS ====================
    
    /**
     * Send OTP for registration verification
     */
    @PostMapping("/send-registration-otp")
    public ResponseEntity<?> sendRegistrationOtp(@Valid @RequestBody OtpRequestDto otpRequest) {
        try {
            System.out.println("📧 Sending registration OTP to: " + otpRequest.getEmail());
            
            // Check if email is already registered
            if (userService.findByEmail(otpRequest.getEmail()).isPresent()) {
                Map<String, Object> error = new HashMap<>();
                error.put("success", false);
                error.put("message", "Email is already registered. Please use a different email or try logging in.");
                return ResponseEntity.badRequest().body(error);
            }
            
            boolean otpSent = otpService.generateAndSendRegistrationOtp(otpRequest.getEmail(), otpRequest.getName());
            
            Map<String, Object> response = new HashMap<>();
            if (otpSent) {
                response.put("success", true);
                response.put("message", "OTP sent successfully! Please check your email.");
                response.put("email", otpRequest.getEmail());
                System.out.println("✅ Registration OTP sent successfully to: " + otpRequest.getEmail());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send OTP. Please try again.");
                return ResponseEntity.badRequest().body(response);
            }
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send registration OTP: " + e.getMessage());
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to send OTP. Please try again.");
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    /**
     * Verify OTP for registration
     */
    @PostMapping("/verify-registration-otp")
    public ResponseEntity<?> verifyRegistrationOtp(@Valid @RequestBody OtpVerificationDto otpVerification) {
        try {
            System.out.println("🔍 Verifying registration OTP for: " + otpVerification.getEmail());
            
            boolean isValid = otpService.verifyRegistrationOtp(otpVerification.getEmail(), otpVerification.getOtpCode());
            
            Map<String, Object> response = new HashMap<>();
            if (isValid) {
                response.put("success", true);
                response.put("message", "OTP verified successfully! You can now complete your registration.");
                response.put("verified", true);
                System.out.println("✅ Registration OTP verified successfully for: " + otpVerification.getEmail());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Invalid or expired OTP. Please try again.");
                response.put("verified", false);
                return ResponseEntity.badRequest().body(response);
            }
            
        } catch (Exception e) {
            System.err.println("❌ Failed to verify registration OTP: " + e.getMessage());
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to verify OTP. Please try again.");
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    /**
     * Resend registration OTP
     */
    @PostMapping("/resend-registration-otp")
    public ResponseEntity<?> resendRegistrationOtp(@Valid @RequestBody OtpRequestDto otpRequest) {
        try {
            System.out.println("🔄 Resending registration OTP to: " + otpRequest.getEmail());
            
            boolean otpSent = otpService.resendRegistrationOtp(otpRequest.getEmail(), otpRequest.getName());
            
            Map<String, Object> response = new HashMap<>();
            if (otpSent) {
                response.put("success", true);
                response.put("message", "OTP resent successfully! Please check your email.");
                response.put("email", otpRequest.getEmail());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to resend OTP. Please try again.");
                return ResponseEntity.badRequest().body(response);
            }
            
        } catch (Exception e) {
            System.err.println("❌ Failed to resend registration OTP: " + e.getMessage());
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Failed to resend OTP. Please try again.");
            return ResponseEntity.badRequest().body(error);
        }
    }
}