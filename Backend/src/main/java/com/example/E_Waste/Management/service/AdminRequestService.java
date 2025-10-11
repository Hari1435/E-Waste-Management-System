package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.dto.*;
import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.entity.RequestImage;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.repository.EWasteRequestRepository;
import com.example.E_Waste.Management.repository.PickupPersonRepository;
import com.example.E_Waste.Management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminRequestService {
    
    private final EWasteRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final PickupPersonRepository pickupPersonRepository;
    
    public Page<AdminRequestResponseDto> getAllRequests(AdminRequestFilterDto filterDto) {
        Specification<EWasteRequest> spec = createSpecification(filterDto);
        
        Sort sort = Sort.by(Sort.Direction.fromString(filterDto.getSortDirection()), filterDto.getSortBy());
        Pageable pageable = PageRequest.of(filterDto.getPage(), filterDto.getSize(), sort);
        
        Page<EWasteRequest> requests = requestRepository.findAll(spec, pageable);
        
        return requests.map(this::convertToAdminResponseDto);
    }
    
    public AdminRequestResponseDto getRequestById(Long requestId) {
        EWasteRequest request = requestRepository.findById(requestId)
            .orElseThrow(() -> new RuntimeException("Request not found with ID: " + requestId));
        
        return convertToAdminResponseDto(request);
    }
    
    @Transactional
    public AdminRequestResponseDto updateRequestStatus(AdminRequestUpdateDto updateDto) {
        EWasteRequest request = requestRepository.findById(updateDto.getRequestId())
            .orElseThrow(() -> new RuntimeException("Request not found with ID: " + updateDto.getRequestId()));
        
        EWasteRequest.RequestStatus oldStatus = request.getStatus();
        
        // Update request fields
        request.setStatus(updateDto.getStatus());
        request.setRejectionReason(updateDto.getRejectionReason());
        request.setScheduledDate(updateDto.getScheduledDate());
        request.setPickupPersonnel(updateDto.getPickupPersonnel());
        request.setAdminNotes(updateDto.getAdminNotes());
        
        EWasteRequest savedRequest = requestRepository.save(request);
        
        // Send notification if status changed
        if (!oldStatus.equals(updateDto.getStatus())) {
            try {
                log.info("Sending status update email for request {} from {} to {}", 
                    request.getId(), oldStatus, updateDto.getStatus());
                notificationService.sendRequestStatusUpdateEmail(request.getUser(), savedRequest);
                log.info("Status update email sent successfully for request {}", request.getId());
            } catch (Exception e) {
                log.error("Failed to send notification email for request {}", request.getId(), e);
            }
        } else {
            log.info("Status unchanged for request {}, no email sent", request.getId());
        }
        
        log.info("Request {} status updated from {} to {} by admin", 
            request.getId(), oldStatus, updateDto.getStatus());
        
        return convertToAdminResponseDto(savedRequest);
    }
    
    @Transactional
    public AdminRequestResponseDto schedulePickup(PickupScheduleDto scheduleDto) {
        EWasteRequest request = requestRepository.findById(scheduleDto.getRequestId())
            .orElseThrow(() -> new RuntimeException("Request not found with ID: " + scheduleDto.getRequestId()));
        
        // Update scheduling fields
        request.setStatus(EWasteRequest.RequestStatus.SCHEDULED);
        request.setScheduledDate(scheduleDto.getScheduledDate());
        request.setPickupPersonnel(scheduleDto.getPickupPersonnel());
        request.setPickupPersonEmail(scheduleDto.getPickupPersonEmail());
        request.setAdminNotes(scheduleDto.getAdminNotes());
        
        EWasteRequest savedRequest = requestRepository.save(request);
        
        // Send pickup scheduled notification
        try {
            notificationService.sendRequestStatusUpdateEmail(request.getUser(), savedRequest);
        } catch (Exception e) {
            log.error("Failed to send pickup scheduled notification for request {}", request.getId(), e);
        }
        
        log.info("Pickup scheduled for request {} on {}", request.getId(), scheduleDto.getScheduledDate());
        
        return convertToAdminResponseDto(savedRequest);
    }
    
    public List<AdminRequestResponseDto> getRequestsByStatus(EWasteRequest.RequestStatus status) {
        List<EWasteRequest> requests = requestRepository.findByStatusOrderByCreatedAtDesc(status);
        return requests.stream()
            .map(this::convertToAdminResponseDto)
            .collect(Collectors.toList());
    }
    
    public long getRequestCountByStatus(EWasteRequest.RequestStatus status) {
        return requestRepository.countByStatus(status);
    }
    
    public List<AdminRequestResponseDto> getRequestsByPickupPersonnel(String pickupPersonnel) {
        System.out.println("DEBUG: Searching for requests with pickupPersonnel containing: '" + pickupPersonnel + "'");
        List<EWasteRequest> requests = requestRepository.findByPickupPersonnelContainingIgnoreCaseOrderByScheduledDateAsc(pickupPersonnel);
        System.out.println("DEBUG: Found " + requests.size() + " requests in database");
        
        // Debug: Print all requests with their pickup personnel
        requests.forEach(request -> {
            System.out.println("DEBUG: Request ID: " + request.getId() + ", Status: " + request.getStatus() + ", PickupPersonnel: '" + request.getPickupPersonnel() + "'");
        });
        
        return requests.stream()
            .map(this::convertToAdminResponseDto)
            .collect(Collectors.toList());
    }
    
    public List<AdminRequestResponseDto> getRequestsByPickupPersonEmail(String pickupPersonEmail) {
        System.out.println("DEBUG: Searching for requests with pickupPersonEmail: '" + pickupPersonEmail + "'");
        
        List<EWasteRequest> requests;
        try {
            // Try the regular method first (works after migration)
            requests = requestRepository.findByPickupPersonEmailOrderByScheduledDateAsc(pickupPersonEmail);
        } catch (Exception e) {
            System.out.println("DEBUG: Regular query failed, trying custom query: " + e.getMessage());
            // Fallback to custom query (works before migration)
            requests = requestRepository.findByPickupPersonEmailWithCustomQuery(pickupPersonEmail);
        }
        
        System.out.println("DEBUG: Found " + requests.size() + " requests for email: " + pickupPersonEmail);
        
        // Debug: Print all requests with their pickup person email
        requests.forEach(request -> {
            System.out.println("DEBUG: Request ID: " + request.getId() + ", Status: " + request.getStatus() + 
                ", PickupPersonEmail: '" + request.getPickupPersonEmail() + "', PickupPersonnel: '" + request.getPickupPersonnel() + "'");
        });
        
        return requests.stream()
            .map(this::convertToAdminResponseDto)
            .collect(Collectors.toList());
    }
    
    private Specification<EWasteRequest> createSpecification(AdminRequestFilterDto filterDto) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            if (filterDto.getStatus() != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), filterDto.getStatus()));
            }
            
            if (filterDto.getDeviceType() != null && !filterDto.getDeviceType().trim().isEmpty()) {
                predicates.add(criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("deviceType")), 
                    "%" + filterDto.getDeviceType().toLowerCase() + "%"
                ));
            }
            
            if (filterDto.getFromDate() != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(
                    root.get("createdAt"), 
                    filterDto.getFromDate().atStartOfDay()
                ));
            }
            
            if (filterDto.getToDate() != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(
                    root.get("createdAt"), 
                    filterDto.getToDate().atTime(23, 59, 59)
                ));
            }
            
            if (filterDto.getUserEmail() != null && !filterDto.getUserEmail().trim().isEmpty()) {
                predicates.add(criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("user").get("email")), 
                    "%" + filterDto.getUserEmail().toLowerCase() + "%"
                ));
            }
            
            if (filterDto.getPickupPersonnel() != null && !filterDto.getPickupPersonnel().trim().isEmpty()) {
                predicates.add(criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("pickupPersonnel")), 
                    "%" + filterDto.getPickupPersonnel().toLowerCase() + "%"
                ));
            }
            
            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
    
    private AdminRequestResponseDto convertToAdminResponseDto(EWasteRequest request) {
        AdminRequestResponseDto dto = new AdminRequestResponseDto();
        
        dto.setId(request.getId());
        dto.setUserEmail(request.getUser().getEmail());
        dto.setUserName(request.getUser().getName());
        dto.setDeviceType(request.getDeviceType());
        dto.setBrand(request.getBrand());
        dto.setModel(request.getModel());
        dto.setCondition(request.getCondition());
        dto.setQuantity(request.getQuantity());
        dto.setPickupAddress(request.getPickupAddress());
        dto.setDescription(request.getDescription());
        dto.setHasData(request.getHasData());
        dto.setDataWipeRequired(request.getDataWipeRequired());
        dto.setPreferredDate(request.getPreferredDate());
        dto.setTimeSlot(request.getTimeSlot());
        dto.setStatus(request.getStatus());
        dto.setRejectionReason(request.getRejectionReason());
        dto.setScheduledDate(request.getScheduledDate());
        dto.setPickupPersonnel(request.getPickupPersonnel());
        dto.setPickupPersonEmail(request.getPickupPersonEmail());
        
        // Fetch pickup person details if assigned
        if (request.getPickupPersonEmail() != null && !request.getPickupPersonEmail().isEmpty()) {
            try {
                // Find pickup person by email using repository directly
                var pickupPersonOpt = pickupPersonRepository.findByEmail(request.getPickupPersonEmail());
                if (pickupPersonOpt.isPresent()) {
                    var pickupPerson = pickupPersonOpt.get();
                    dto.setPickupPersonName(pickupPerson.getFullName());
                    dto.setPickupPersonPhone(pickupPerson.getPhoneNumber());
                }
            } catch (Exception e) {
                log.warn("Failed to fetch pickup person details for email: {}", request.getPickupPersonEmail(), e);
            }
        }
        
        dto.setAdminNotes(request.getAdminNotes());
        dto.setCreatedAt(request.getCreatedAt());
        dto.setUpdatedAt(request.getUpdatedAt());
        
        // Convert images to URLs
        if (request.getImages() != null) {
            List<String> imageUrls = request.getImages().stream()
                .map(RequestImage::getImagePath)
                .collect(Collectors.toList());
            dto.setImageUrls(imageUrls);
        }
        
        return dto;
    }
}
