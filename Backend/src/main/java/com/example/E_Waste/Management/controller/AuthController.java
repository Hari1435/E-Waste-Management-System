package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.ApiResponse;
import com.example.E_Waste.Management.dto.JwtResponse;
import com.example.E_Waste.Management.dto.LoginDto;
import com.example.E_Waste.Management.dto.UserRegistrationDto;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.security.JwtUtils;
import com.example.E_Waste.Management.security.UserPrincipal;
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
    JwtUtils jwtUtils;
    
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginDto loginRequest) {
        return performAuthentication(loginRequest);
    }
    
    @PostMapping("/signin")
    public ResponseEntity<?> signInUser(@Valid @RequestBody LoginDto loginRequest) {
        return performAuthentication(loginRequest);
    }
    
    private ResponseEntity<?> performAuthentication(LoginDto loginRequest) {
        try {
            System.out.println("🔐 Attempting authentication for: " + loginRequest.getEmail());
            System.out.println("🔑 Password length: " + (loginRequest.getPassword() != null ? loginRequest.getPassword().length() : "null"));
            
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );
            
            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);
            
            UserPrincipal userDetails = (UserPrincipal) authentication.getPrincipal();
            String role = userDetails.getAuthorities().iterator().next().getAuthority();
            
            System.out.println("✅ Authentication successful for: " + loginRequest.getEmail());
            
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
        } catch (Exception e) {
            System.err.println("❌ Authentication failed for: " + loginRequest.getEmail() + ", Error: " + e.getMessage());
            System.err.println("🔍 Exception type: " + e.getClass().getSimpleName());
            if (e.getCause() != null) {
                System.err.println("🔍 Cause: " + e.getCause().getMessage());
            }
            
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", "Invalid email or password");
            return ResponseEntity.badRequest().body(error);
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
}