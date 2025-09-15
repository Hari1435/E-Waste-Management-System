package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.*;
import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.service.AdminRequestService;
import com.example.E_Waste.Management.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
public class AdminController {
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private AdminRequestService adminRequestService;
    
    @PostMapping("/create-admin")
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
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Welcome to Admin Dashboard!");
        response.put("access", "Admin access granted");
        
        // Add dashboard statistics
        response.put("pendingRequests", adminRequestService.getRequestCountByStatus(EWasteRequest.RequestStatus.PENDING));
        response.put("approvedRequests", adminRequestService.getRequestCountByStatus(EWasteRequest.RequestStatus.APPROVED));
        response.put("scheduledRequests", adminRequestService.getRequestCountByStatus(EWasteRequest.RequestStatus.SCHEDULED));
        response.put("completedRequests", adminRequestService.getRequestCountByStatus(EWasteRequest.RequestStatus.COMPLETED));
        
        return ResponseEntity.ok(response);
    }
    
    // Request Management Endpoints
    
    @GetMapping("/requests")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<AdminRequestResponseDto>> getAllRequests(
            @RequestParam(required = false) EWasteRequest.RequestStatus status,
            @RequestParam(required = false) String deviceType,
            @RequestParam(required = false) String fromDate,
            @RequestParam(required = false) String toDate,
            @RequestParam(required = false) String userEmail,
            @RequestParam(required = false) String pickupPersonnel,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDirection) {
        
        AdminRequestFilterDto filterDto = new AdminRequestFilterDto();
        filterDto.setStatus(status);
        filterDto.setDeviceType(deviceType);
        filterDto.setUserEmail(userEmail);
        filterDto.setPickupPersonnel(pickupPersonnel);
        filterDto.setPage(page);
        filterDto.setSize(size);
        filterDto.setSortBy(sortBy);
        filterDto.setSortDirection(sortDirection);
        
        // Parse dates if provided
        if (fromDate != null && !fromDate.isEmpty()) {
            filterDto.setFromDate(java.time.LocalDate.parse(fromDate));
        }
        if (toDate != null && !toDate.isEmpty()) {
            filterDto.setToDate(java.time.LocalDate.parse(toDate));
        }
        
        Page<AdminRequestResponseDto> requests = adminRequestService.getAllRequests(filterDto);
        return ResponseEntity.ok(requests);
    }
    
    @GetMapping("/requests/{requestId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminRequestResponseDto> getRequestById(@PathVariable Long requestId) {
        AdminRequestResponseDto request = adminRequestService.getRequestById(requestId);
        return ResponseEntity.ok(request);
    }
    
    @GetMapping("/requests/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AdminRequestResponseDto>> getRequestsByStatus(@PathVariable EWasteRequest.RequestStatus status) {
        List<AdminRequestResponseDto> requests = adminRequestService.getRequestsByStatus(status);
        return ResponseEntity.ok(requests);
    }
    
    @PutMapping("/requests/update-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminRequestResponseDto> updateRequestStatus(@Valid @RequestBody AdminRequestUpdateDto updateDto) {
        AdminRequestResponseDto updatedRequest = adminRequestService.updateRequestStatus(updateDto);
        return ResponseEntity.ok(updatedRequest);
    }
    
    @PostMapping("/requests/approve/{requestId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminRequestResponseDto> approveRequest(
            @PathVariable Long requestId,
            @RequestBody(required = false) Map<String, String> notes) {
        
        AdminRequestUpdateDto updateDto = new AdminRequestUpdateDto();
        updateDto.setRequestId(requestId);
        updateDto.setStatus(EWasteRequest.RequestStatus.APPROVED);
        if (notes != null && notes.containsKey("adminNotes")) {
            updateDto.setAdminNotes(notes.get("adminNotes"));
        }
        
        AdminRequestResponseDto updatedRequest = adminRequestService.updateRequestStatus(updateDto);
        return ResponseEntity.ok(updatedRequest);
    }
    
    @PostMapping("/requests/reject/{requestId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminRequestResponseDto> rejectRequest(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> rejectionData) {
        
        AdminRequestUpdateDto updateDto = new AdminRequestUpdateDto();
        updateDto.setRequestId(requestId);
        updateDto.setStatus(EWasteRequest.RequestStatus.REJECTED);
        updateDto.setRejectionReason(rejectionData.get("rejectionReason"));
        if (rejectionData.containsKey("adminNotes")) {
            updateDto.setAdminNotes(rejectionData.get("adminNotes"));
        }
        
        AdminRequestResponseDto updatedRequest = adminRequestService.updateRequestStatus(updateDto);
        return ResponseEntity.ok(updatedRequest);
    }
    
    @PostMapping("/requests/schedule")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminRequestResponseDto> schedulePickup(@Valid @RequestBody PickupScheduleDto scheduleDto) {
        AdminRequestResponseDto scheduledRequest = adminRequestService.schedulePickup(scheduleDto);
        return ResponseEntity.ok(scheduledRequest);
    }
    
    @PostMapping("/requests/start-pickup/{requestId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminRequestResponseDto> startPickup(
            @PathVariable Long requestId,
            @RequestBody(required = false) Map<String, String> notes) {
        
        AdminRequestUpdateDto updateDto = new AdminRequestUpdateDto();
        updateDto.setRequestId(requestId);
        updateDto.setStatus(EWasteRequest.RequestStatus.STARTED_TO_USER);
        if (notes != null && notes.containsKey("adminNotes")) {
            updateDto.setAdminNotes(notes.get("adminNotes"));
        }
        
        AdminRequestResponseDto updatedRequest = adminRequestService.updateRequestStatus(updateDto);
        return ResponseEntity.ok(updatedRequest);
    }
    
    @PostMapping("/requests/complete/{requestId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminRequestResponseDto> completePickup(
            @PathVariable Long requestId,
            @RequestBody(required = false) Map<String, String> notes) {
        
        AdminRequestUpdateDto updateDto = new AdminRequestUpdateDto();
        updateDto.setRequestId(requestId);
        updateDto.setStatus(EWasteRequest.RequestStatus.COMPLETED);
        if (notes != null && notes.containsKey("adminNotes")) {
            updateDto.setAdminNotes(notes.get("adminNotes"));
        }
        
        AdminRequestResponseDto updatedRequest = adminRequestService.updateRequestStatus(updateDto);
        return ResponseEntity.ok(updatedRequest);
    }
}