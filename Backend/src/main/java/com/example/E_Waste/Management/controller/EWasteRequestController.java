package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.EWasteRequestCreateDto;
import com.example.E_Waste.Management.dto.EWasteRequestDto;
import com.example.E_Waste.Management.dto.EWasteRequestUpdateDto;
import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.service.EWasteRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ewaste-requests")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class EWasteRequestController {
    
    private final EWasteRequestService eWasteRequestService;
    
    @PostMapping
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> createRequest(
            @Valid @RequestBody EWasteRequestCreateDto createDto,
            Authentication authentication) {
        
        try {
            EWasteRequestDto createdRequest = eWasteRequestService.createRequest(createDto, authentication.getName());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "E-waste request created successfully");
            response.put("data", createdRequest);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to create request: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @PostMapping("/{requestId}/images")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> uploadImages(
            @PathVariable Long requestId,
            @RequestParam("images") List<MultipartFile> images,
            Authentication authentication) {
        
        try {
            System.out.println("📸 Image upload request for request ID: " + requestId);
            System.out.println("📷 Number of images: " + (images != null ? images.size() : 0));
            System.out.println("👤 User: " + authentication.getName());
            
            if (images == null || images.isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "No images provided");
                return ResponseEntity.badRequest().body(response);
            }
            
            EWasteRequestDto updatedRequest = eWasteRequestService.uploadImages(requestId, images, authentication.getName());
            
            System.out.println("✅ Images uploaded successfully for request: " + requestId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Images uploaded successfully");
            response.put("data", updatedRequest);
            
            return ResponseEntity.ok(response);
        } catch (IOException e) {
            System.err.println("❌ Image upload IOException for request " + requestId + ": " + e.getMessage());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to upload images: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            System.err.println("❌ Image upload general exception for request " + requestId + ": " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to upload images: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN') or hasRole('PICKUP_PERSON')")
    public ResponseEntity<Map<String, Object>> getUserRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        
        try {
            // Check if the authenticated user is a pickup person
            boolean isPickupPerson = authentication.getAuthorities().stream()
                    .anyMatch(authority -> authority.getAuthority().equals("ROLE_PICKUP_PERSON"));
            
            if (isPickupPerson) {
                // For pickup persons, return empty requests for now
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("data", new ArrayList<>());
                response.put("totalElements", 0);
                response.put("totalPages", 0);
                response.put("currentPage", page);
                response.put("pageSize", size);
                return ResponseEntity.ok(response);
            }
            
            if (size > 0) {
                Pageable pageable = PageRequest.of(page, size);
                Page<EWasteRequestDto> requests = eWasteRequestService.getUserRequestsPaginated(authentication.getName(), pageable);
                
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("data", requests.getContent());
                response.put("totalElements", requests.getTotalElements());
                response.put("totalPages", requests.getTotalPages());
                response.put("currentPage", requests.getNumber());
                response.put("size", requests.getSize());
                
                return ResponseEntity.ok(response);
            } else {
                List<EWasteRequestDto> requests = eWasteRequestService.getUserRequests(authentication.getName());
                
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("data", requests);
                
                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to fetch requests: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/{requestId}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getRequestById(
            @PathVariable Long requestId,
            Authentication authentication) {
        
        try {
            EWasteRequestDto request = eWasteRequestService.getRequestById(requestId, authentication.getName());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", request);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to fetch request: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }
    
    @GetMapping("/stats")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN') or hasRole('PICKUP_PERSON')")
    public ResponseEntity<Map<String, Object>> getUserStats(Authentication authentication) {
        try {
            // Check if the authenticated user is a pickup person
            boolean isPickupPerson = authentication.getAuthorities().stream()
                    .anyMatch(authority -> authority.getAuthority().equals("ROLE_PICKUP_PERSON"));
            
            Map<String, Object> stats = new HashMap<>();
            
            if (isPickupPerson) {
                // For pickup persons, return pickup-specific stats (empty for now)
                stats.put("totalRequests", 0L);
                stats.put("pendingRequests", 0L);
                stats.put("approvedRequests", 0L);
                stats.put("completedRequests", 0L);
                stats.put("rejectedRequests", 0L);
            } else {
                // For regular users, get their request stats
                long totalRequests = eWasteRequestService.getUserRequestCount(authentication.getName());
                long pendingRequests = eWasteRequestService.getUserRequestCountByStatus(authentication.getName(), EWasteRequest.RequestStatus.PENDING);
                long approvedRequests = eWasteRequestService.getUserRequestCountByStatus(authentication.getName(), EWasteRequest.RequestStatus.APPROVED);
                long completedRequests = eWasteRequestService.getUserRequestCountByStatus(authentication.getName(), EWasteRequest.RequestStatus.COMPLETED);
                long rejectedRequests = eWasteRequestService.getUserRequestCountByStatus(authentication.getName(), EWasteRequest.RequestStatus.REJECTED);
                
                stats.put("totalRequests", totalRequests);
                stats.put("pendingRequests", pendingRequests);
                stats.put("approvedRequests", approvedRequests);
                stats.put("completedRequests", completedRequests);
                stats.put("rejectedRequests", rejectedRequests);
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", stats);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to fetch stats: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @DeleteMapping("/{requestId}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> deleteRequest(
            @PathVariable Long requestId,
            Authentication authentication) {
        
        try {
            eWasteRequestService.deleteRequest(requestId, authentication.getName());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Request deleted successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to delete request: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    // Admin endpoints
    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getAllRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        try {
            if (size > 0) {
                Pageable pageable = PageRequest.of(page, size);
                Page<EWasteRequestDto> requests = eWasteRequestService.getAllRequestsPaginated(pageable);
                
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("data", requests.getContent());
                response.put("totalElements", requests.getTotalElements());
                response.put("totalPages", requests.getTotalPages());
                response.put("currentPage", requests.getNumber());
                response.put("size", requests.getSize());
                
                return ResponseEntity.ok(response);
            } else {
                List<EWasteRequestDto> requests = eWasteRequestService.getAllRequests();
                
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("data", requests);
                
                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to fetch requests: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/admin/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getRequestsByStatus(@PathVariable String status) {
        try {
            EWasteRequest.RequestStatus requestStatus = EWasteRequest.RequestStatus.valueOf(status.toUpperCase());
            List<EWasteRequestDto> requests = eWasteRequestService.getRequestsByStatus(requestStatus);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", requests);
            
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Invalid status: " + status);
            
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to fetch requests: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @PutMapping("/admin/{requestId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> updateRequestStatus(
            @PathVariable Long requestId,
            @Valid @RequestBody EWasteRequestUpdateDto updateDto) {
        
        try {
            EWasteRequestDto updatedRequest = eWasteRequestService.updateRequestStatus(requestId, updateDto);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Request updated successfully");
            response.put("data", updatedRequest);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to update request: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @GetMapping("/admin/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getAdminStats() {
        try {
            long totalRequests = eWasteRequestService.getRequestCountByStatus(null);
            long pendingRequests = eWasteRequestService.getRequestCountByStatus(EWasteRequest.RequestStatus.PENDING);
            long approvedRequests = eWasteRequestService.getRequestCountByStatus(EWasteRequest.RequestStatus.APPROVED);
            long scheduledRequests = eWasteRequestService.getRequestCountByStatus(EWasteRequest.RequestStatus.SCHEDULED);
            long completedRequests = eWasteRequestService.getRequestCountByStatus(EWasteRequest.RequestStatus.COMPLETED);
            long rejectedRequests = eWasteRequestService.getRequestCountByStatus(EWasteRequest.RequestStatus.REJECTED);
            
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalRequests", totalRequests);
            stats.put("pendingRequests", pendingRequests);
            stats.put("approvedRequests", approvedRequests);
            stats.put("scheduledRequests", scheduledRequests);
            stats.put("completedRequests", completedRequests);
            stats.put("rejectedRequests", rejectedRequests);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", stats);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to fetch admin stats: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @PostMapping("/validate")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> validateRequest(
            @Valid @RequestBody EWasteRequestCreateDto createDto) {
        
        Map<String, Object> response = new HashMap<>();
        Map<String, String> errors = new HashMap<>();
        
        // Validate condition
        try {
            EWasteRequest.DeviceCondition.fromValue(createDto.getCondition());
        } catch (IllegalArgumentException e) {
            errors.put("condition", "Invalid condition value");
        }
        
        // Validate time slot
        try {
            EWasteRequest.TimeSlot.fromValue(createDto.getTimeSlot());
        } catch (IllegalArgumentException e) {
            errors.put("timeSlot", "Invalid time slot value");
        }
        
        if (!errors.isEmpty()) {
            response.put("success", false);
            response.put("message", "Validation failed");
            response.put("errors", errors);
            return ResponseEntity.badRequest().body(response);
        }
        
        response.put("success", true);
        response.put("message", "Request data is valid");
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/summary")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN') or hasRole('PICKUP_PERSON')")
    public ResponseEntity<Map<String, Object>> getRequestsSummary(Authentication authentication) {
        try {
            // Check if the authenticated user is a pickup person
            boolean isPickupPerson = authentication.getAuthorities().stream()
                    .anyMatch(authority -> authority.getAuthority().equals("ROLE_PICKUP_PERSON"));
            
            Map<String, Object> summary;
            
            if (isPickupPerson) {
                // For pickup persons, return empty summary for now
                summary = new HashMap<>();
                summary.put("recentRequests", new ArrayList<>());
                summary.put("totalCount", 0);
            } else {
                // For regular users, get their request summary
                summary = eWasteRequestService.getUserRequestsSummary(authentication.getName());
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", summary);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to fetch summary: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}