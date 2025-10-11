package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.LoginRequest;
import com.example.E_Waste.Management.dto.SignupRequest;
import com.example.E_Waste.Management.dto.JwtResponse;
import com.example.E_Waste.Management.dto.MessageResponse;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.entity.PickupPerson;
import com.example.E_Waste.Management.security.JwtUtils;
import com.example.E_Waste.Management.security.UserPrincipal;
import com.example.E_Waste.Management.service.UserService;
import com.example.E_Waste.Management.service.OtpService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestMethod;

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

    @PostMapping({"/login", "/signin"})
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest, HttpServletRequest request) {
        try {
            System.out.println("🌐 Request from: " + request.getRemoteAddr());
            System.out.println("🌐 Origin: " + request.getHeader("Origin"));
            System.out.println("🌐 Content-Type: " + request.getHeader("Content-Type"));
            System.out.println("📦 Login request: email=" + loginRequest.getEmail() + ", password provided=" + (loginRequest.getPassword() != null && !loginRequest.getPassword().isEmpty()));
            
            String email = loginRequest.getEmail();
            String password = loginRequest.getPassword();
            
            System.out.println("🔐 Extracted email: " + email);
            System.out.println("🔐 Password provided: " + (password != null && !password.isEmpty() ? "Yes" : "No"));
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            email,
                            password));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            Object principal = authentication.getPrincipal();
            String role = authentication.getAuthorities().iterator().next().getAuthority();
            
            Long userId;
            String userName;
            String userEmail;
            
            if (principal instanceof UserPrincipal) {
                // Regular User
                UserPrincipal userDetails = (UserPrincipal) principal;
                userId = userDetails.getId();
                userName = userDetails.getName();
                userEmail = userDetails.getEmail();
            } else if (principal instanceof PickupPerson) {
                // PickupPerson
                PickupPerson pickupPerson = (PickupPerson) principal;
                userId = pickupPerson.getId();
                userName = pickupPerson.getFullName();
                userEmail = pickupPerson.getEmail();
            } else {
                throw new RuntimeException("Unknown principal type: " + principal.getClass());
            }
            
            // Create a consistent response format with success field
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login successful");
            response.put("token", jwt);
            response.put("user", Map.of(
                "id", userId,
                "name", userName,
                "email", userEmail,
                "role", role
            ));
            
            System.out.println("🔐 Login successful response:");
            System.out.println("🔐 Success: " + response.get("success"));
            System.out.println("🔐 Token generated: " + (jwt != null && !jwt.isEmpty()));
            System.out.println("🔐 Token length: " + (jwt != null ? jwt.length() : 0));
            System.out.println("🔐 User: " + response.get("user"));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        try {
            if (userService.existsByEmail(signUpRequest.getEmail())) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Error: Email is already in use!"));
            }

            // Create new user's account
            User user = userService.createUser(signUpRequest);

            return ResponseEntity.ok(new MessageResponse("User registered successfully!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/send-registration-otp")
    public ResponseEntity<?> sendRegistrationOtp(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            
            if (userService.existsByEmail(email)) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Email is already registered");
                return ResponseEntity.badRequest().body(response);
            }

            boolean sent = otpService.generateAndSendRegistrationOtp(email, "User");
            
            Map<String, Object> response = new HashMap<>();
            if (sent) {
                response.put("success", true);
                response.put("message", "OTP sent successfully to " + email);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send OTP");
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/verify-registration-otp")
    public ResponseEntity<?> verifyRegistrationOtp(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String otp = request.get("otp");
            
            boolean isValid = otpService.verifyRegistrationOtp(email, otp);
            
            Map<String, Object> response = new HashMap<>();
            if (isValid) {
                response.put("success", true);
                response.put("message", "OTP verified successfully");
            } else {
                response.put("success", false);
                response.put("message", "Invalid or expired OTP");
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/resend-registration-otp")
    public ResponseEntity<?> resendRegistrationOtp(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            
            boolean sent = otpService.resendRegistrationOtp(email, "User");
            
            Map<String, Object> response = new HashMap<>();
            if (sent) {
                response.put("success", true);
                response.put("message", "OTP resent successfully to " + email);
            } else {
                response.put("success", false);
                response.put("message", "Failed to resend OTP");
            }
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PostMapping("/create-test-user")
    public ResponseEntity<?> createTestUser() {
        try {
            // Check if test user already exists
            if (userService.existsByEmail("test@example.com")) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Test user already exists");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Create test user
            SignupRequest testUser = new SignupRequest();
            testUser.setName("Test User");
            testUser.setEmail("test@example.com");
            testUser.setPassword("password123");
            testUser.setPhone("1234567890");
            testUser.setPickupAddress("Test Address");
            
            User user = userService.createUser(testUser);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Test user created successfully");
            response.put("credentials", Map.of(
                "email", "test@example.com",
                "password", "password123"
            ));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PostMapping("/create-admin")
    public ResponseEntity<?> createAdmin() {
        try {
            // Check if admin already exists
            if (userService.existsByEmail("ahsk321@gmail.com")) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Admin user already exists");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Create admin user
            SignupRequest adminUser = new SignupRequest();
            adminUser.setName("System Administrator");
            adminUser.setEmail("ahsk321@gmail.com");
            adminUser.setPassword("Hari@1435");
            adminUser.setPhone("1234567890");
            adminUser.setPickupAddress("Admin Address");
            
            User user = userService.createAdminDirectly(adminUser);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Admin user created successfully");
            response.put("credentials", Map.of(
                "email", "ahsk321@gmail.com",
                "password", "Hari@1435"
            ));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @GetMapping("/test")
    public ResponseEntity<?> testEndpoint() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Auth controller is working!");
        response.put("timestamp", java.time.LocalDateTime.now().toString());
        return ResponseEntity.ok(response);
    }
    
    @RequestMapping(value = {"/login", "/signin"}, method = RequestMethod.OPTIONS)
    public ResponseEntity<?> handleLoginOptions() {
        return ResponseEntity.ok().build();
    }
    
    @RequestMapping(value = "/register", method = RequestMethod.OPTIONS)
    public ResponseEntity<?> handleRegisterOptions() {
        return ResponseEntity.ok().build();
    }
}
