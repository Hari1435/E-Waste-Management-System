package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.PickupPersonRegistrationDto;
import com.example.E_Waste.Management.dto.PickupPersonResponseDto;
import com.example.E_Waste.Management.dto.AdminRequestResponseDto;
import com.example.E_Waste.Management.dto.AdminRequestUpdateDto;
import com.example.E_Waste.Management.dto.AvailablePickupPersonDto;
import com.example.E_Waste.Management.dto.PickupAssignmentDto;
import com.example.E_Waste.Management.entity.PickupPerson;
import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.repository.EWasteRequestRepository;
import com.example.E_Waste.Management.service.PickupPersonService;
import com.example.E_Waste.Management.service.AdminRequestService;
import com.example.E_Waste.Management.service.EmailService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pickup-persons")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class PickupPersonController {
    
    @Autowired
    private PickupPersonService pickupPersonService;
    
    @Autowired
    private AdminRequestService adminRequestService;
    
    @Autowired
    private EWasteRequestRepository eWasteRequestRepository;
    
    @Autowired
    private EmailService emailService;
    
    @PostMapping("/register")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> registerPickupPerson(
            @Valid @RequestBody PickupPersonRegistrationDto registrationDto,
            Authentication authentication) {
        try {
            // Get admin ID from authentication (assuming User entity has getId method)
            Long adminId = 1L; // You'll need to extract this from the authenticated user
            
            PickupPersonResponseDto response = pickupPersonService.registerPickupPerson(registrationDto, adminId);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PickupPersonResponseDto>> getAllPickupPersons() {
        List<PickupPersonResponseDto> pickupPersons = pickupPersonService.getAllPickupPersons();
        return ResponseEntity.ok(pickupPersons);
    }
    
    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PickupPersonResponseDto>> searchPickupPersons(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        
        PickupPerson.PickupPersonStatus statusEnum = null;
        if (status != null && !status.isEmpty()) {
            try {
                statusEnum = PickupPerson.PickupPersonStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().build();
            }
        }
        
        List<PickupPersonResponseDto> pickupPersons = pickupPersonService.searchPickupPersons(statusEnum, search);
        return ResponseEntity.ok(pickupPersons);
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('PICKUP_PERSON') and #id == authentication.principal.id)")
    public ResponseEntity<PickupPersonResponseDto> getPickupPersonById(@PathVariable Long id) {
        return pickupPersonService.getPickupPersonById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/profile")
    @PreAuthorize("hasRole('PICKUP_PERSON')")
    public ResponseEntity<PickupPersonResponseDto> getMyProfile(Authentication authentication) {
        String email = authentication.getName();
        return pickupPersonService.getPickupPersonByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updatePickupPersonStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusUpdate) {
        try {
            String statusStr = statusUpdate.get("status");
            PickupPerson.PickupPersonStatus status = PickupPerson.PickupPersonStatus.valueOf(statusStr.toUpperCase());
            
            PickupPersonResponseDto response = pickupPersonService.updatePickupPersonStatus(id, status);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid status"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('PICKUP_PERSON') and #id == authentication.principal.id)")
    public ResponseEntity<?> updatePickupPerson(
            @PathVariable Long id,
            @Valid @RequestBody PickupPersonRegistrationDto updateDto) {
        try {
            PickupPersonResponseDto updatedPickupPerson = pickupPersonService.updatePickupPerson(id, updateDto);
            return ResponseEntity.ok(updatedPickupPerson);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/debug/all-requests")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> debugAllRequests() {
        try {
            List<EWasteRequest> allRequests = eWasteRequestRepository.findAll();
            System.out.println("DEBUG: Total requests in database: " + allRequests.size());
            
            allRequests.forEach(request -> {
                System.out.println("DEBUG: Request ID: " + request.getId() + 
                    ", Status: " + request.getStatus() + 
                    ", PickupPersonnel: '" + request.getPickupPersonnel() + "'" +
                    ", ScheduledDate: " + request.getScheduledDate());
            });
            
            return ResponseEntity.ok(Map.of("totalRequests", allRequests.size(), "requests", allRequests));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}/scheduled-pickups")
    @PreAuthorize("hasRole('PICKUP_PERSON') or hasRole('ADMIN')")
    public ResponseEntity<?> getScheduledPickups(
            @PathVariable Long id,
            Authentication authentication) {
        try {
            // Get pickup person details to get their email for filtering
            PickupPersonResponseDto pickupPerson = pickupPersonService.getPickupPersonById(id)
                .orElseThrow(() -> new RuntimeException("Pickup person not found"));
            String pickupPersonEmail = pickupPerson.getEmail();
            
            System.out.println("DEBUG: Fetching pickups for pickup person ID: " + id);
            System.out.println("DEBUG: Pickup person email: '" + pickupPersonEmail + "'");
            
            // Get all requests assigned to this pickup person by email
            List<AdminRequestResponseDto> scheduledPickups = adminRequestService.getRequestsByPickupPersonEmail(pickupPersonEmail);
            
            System.out.println("DEBUG: Found " + scheduledPickups.size() + " scheduled pickups for email: " + pickupPersonEmail);
            
            return ResponseEntity.ok(scheduledPickups);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @PutMapping("/pickup/{requestId}/status")
    @PreAuthorize("hasRole('PICKUP_PERSON') or hasRole('ADMIN')")
    public ResponseEntity<?> updatePickupStatus(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> statusUpdate,
            Authentication authentication) {
        try {
            // Get the authenticated user's details
            String authenticatedUserEmail = authentication.getName();
            
            // Find the pickup person by email
            PickupPersonResponseDto pickupPerson = pickupPersonService.getPickupPersonByEmail(authenticatedUserEmail)
                .orElseThrow(() -> new RuntimeException("Pickup person not found"));
            String pickupPersonName = pickupPerson.getFullName();
            
            // Create update DTO
            AdminRequestUpdateDto updateDto = new AdminRequestUpdateDto();
            updateDto.setRequestId(requestId);
            
            String status = statusUpdate.get("status");
            if ("STARTED".equals(status)) {
                updateDto.setStatus(EWasteRequest.RequestStatus.STARTED);
            } else if ("PICKED_UP".equals(status)) {
                updateDto.setStatus(EWasteRequest.RequestStatus.PICKED_UP);
            } else if ("COMPLETED".equals(status)) {
                updateDto.setStatus(EWasteRequest.RequestStatus.COMPLETED);
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid status. Allowed statuses: STARTED, PICKED_UP, COMPLETED"));
            }
            
            if (statusUpdate.containsKey("notes")) {
                updateDto.setAdminNotes(statusUpdate.get("notes"));
            }
            
            // Update the request status
            AdminRequestResponseDto updatedRequest = adminRequestService.updateRequestStatus(updateDto);
            
            return ResponseEntity.ok(updatedRequest);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/available")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AvailablePickupPersonDto>> getAvailablePickupPersons(
            @RequestParam(required = false) String workingArea) {
        try {
            List<AvailablePickupPersonDto> availablePersons = pickupPersonService.getAvailablePickupPersons(workingArea);
            return ResponseEntity.ok(availablePersons);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/assign-pickup")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> assignPickupPerson(@Valid @RequestBody PickupAssignmentDto assignmentDto) {
        try {
            AdminRequestResponseDto updatedRequest = pickupPersonService.assignPickupPerson(assignmentDto);
            
            // Send email notifications after successful assignment
            try {
                // Get the request details
                EWasteRequest request = eWasteRequestRepository.findById(assignmentDto.getRequestId())
                    .orElseThrow(() -> new RuntimeException("Request not found"));
                
                // Get pickup person details
                PickupPersonResponseDto pickupPersonDto = pickupPersonService.getPickupPersonById(assignmentDto.getPickupPersonId())
                    .orElseThrow(() -> new RuntimeException("Pickup person not found"));
                
                // Send pickup person assignment notification
                emailService.sendPickupPersonAssignmentNotification(
                    pickupPersonDto.getEmail(),
                    pickupPersonDto.getFullName(),
                    request.getId().toString(),
                    request.getUser().getName(),
                    request.getUser().getPhone(),
                    request.getUser().getEmail(),
                    request.getDeviceType(),
                    request.getBrand(),
                    request.getModel(),
                    request.getPickupAddress(),
                    assignmentDto.getScheduledDate() != null ? assignmentDto.getScheduledDate().toString() : "",
                    "", // timeSlot not available in PickupAssignmentDto
                    assignmentDto.getSpecialInstructions() != null ? assignmentDto.getSpecialInstructions() : ""
                );
                
                // Send user notification with pickup person details
                emailService.sendPickupPersonAssignedEmail(
                    request.getUser().getEmail(),
                    request.getUser().getName(),
                    request.getId().toString(),
                    request.getDeviceType(),
                    pickupPersonDto.getFullName(),
                    pickupPersonDto.getPhoneNumber(),
                    pickupPersonDto.getEmail(),
                    assignmentDto.getScheduledDate() != null ? assignmentDto.getScheduledDate().toString() : "",
                    "", // timeSlot not available in PickupAssignmentDto
                    request.getPickupAddress(),
                    assignmentDto.getSpecialInstructions() != null ? assignmentDto.getSpecialInstructions() : ""
                );
                
            } catch (Exception emailError) {
                System.err.println("Failed to send pickup assignment notification emails: " + emailError.getMessage());
                // Don't fail the assignment if email fails
            }
            
            return ResponseEntity.ok(updatedRequest);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @PutMapping("/{id}/availability")
    @PreAuthorize("hasRole('PICKUP_PERSON') or hasRole('ADMIN')")
    public ResponseEntity<?> updateAvailabilityStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusUpdate) {
        try {
            String status = statusUpdate.get("availabilityStatus");
            PickupPerson.AvailabilityStatus availabilityStatus = PickupPerson.AvailabilityStatus.valueOf(status);
            
            PickupPersonResponseDto updatedPerson = pickupPersonService.updateAvailabilityStatus(id, availabilityStatus);
            return ResponseEntity.ok(updatedPerson);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deletePickupPerson(@PathVariable Long id) {
        try {
            pickupPersonService.deletePickupPerson(id);
            return ResponseEntity.ok(Map.of("message", "Pickup person deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getPickupPersonStats() {
        long activeCount = pickupPersonService.getActivePickupPersonsCount();
        return ResponseEntity.ok(Map.of(
                "activePickupPersons", activeCount,
                "totalPickupPersons", pickupPersonService.getAllPickupPersons().size()
        ));
    }
}
