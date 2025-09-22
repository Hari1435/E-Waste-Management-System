package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.LoginDto;
import com.example.E_Waste.Management.dto.PickupPersonResponseDto;
import com.example.E_Waste.Management.dto.PickupPersonProfileUpdateDto;
import com.example.E_Waste.Management.entity.PickupPerson;
import com.example.E_Waste.Management.security.JwtUtils;
import com.example.E_Waste.Management.service.PickupPersonService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/pickup-person/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class PickupPersonAuthController {
    
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final PickupPersonService pickupPersonService;
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginDto loginDto) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginDto.getEmail(), loginDto.getPassword())
            );
            
            PickupPerson pickupPerson = (PickupPerson) authentication.getPrincipal();
            
            // Check if the authenticated user is actually a pickup person
            if (!pickupPerson.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_PICKUP_PERSON"))) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid credentials"));
            }
            
            // Update last login
            pickupPersonService.updateLastLogin(pickupPerson.getEmail());
            
            String jwt = jwtUtils.generateJwtToken(authentication);
            PickupPersonResponseDto userResponse = PickupPersonResponseDto.fromEntity(pickupPerson);
            
            return ResponseEntity.ok(Map.of(
                    "token", jwt,
                    "user", userResponse,
                    "role", "PICKUP_PERSON"
            ));
            
        } catch (AuthenticationException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid credentials"));
        }
    }
    
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        // JWT tokens are stateless, so logout is handled on the client side
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }
    
    @GetMapping("/me")
    public ResponseEntity<PickupPersonResponseDto> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        
        String email = authentication.getName();
        return pickupPersonService.getPickupPersonByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@Valid @RequestBody PickupPersonProfileUpdateDto profileDto, 
                                         Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }
        
        try {
            String email = authentication.getName();
            PickupPersonResponseDto updatedProfile = pickupPersonService.updateProfile(email, profileDto);
            return ResponseEntity.ok(updatedProfile);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
