package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.dto.EWasteRequestCreateDto;
import com.example.E_Waste.Management.dto.EWasteRequestDto;
import com.example.E_Waste.Management.dto.EWasteRequestUpdateDto;
import com.example.E_Waste.Management.dto.RequestImageDto;
import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.entity.RequestImage;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.exception.ResourceNotFoundException;
import com.example.E_Waste.Management.repository.EWasteRequestRepository;
import com.example.E_Waste.Management.repository.PickupPersonRepository;
import com.example.E_Waste.Management.repository.RequestImageRepository;
import com.example.E_Waste.Management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class EWasteRequestService {
    
    private final EWasteRequestRepository eWasteRequestRepository;
    private final RequestImageRepository requestImageRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;
    private final PickupPersonRepository pickupPersonRepository;
    
    @Value("${app.upload.dir:uploads}")
    private String uploadDir;
    
    @Value("${app.base.url:http://localhost:8080}")
    private String baseUrl;
    
    public EWasteRequestDto createRequest(EWasteRequestCreateDto createDto, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));
        
        // Validate device type
        try {
            com.example.E_Waste.Management.entity.DeviceType.valueOf(createDto.getDeviceType().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid device type: " + createDto.getDeviceType());
        }
        
        // Validate condition and time slot values
        try {
            EWasteRequest.DeviceCondition.fromValue(createDto.getCondition());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid condition value: " + createDto.getCondition());
        }
        
        try {
            EWasteRequest.TimeSlot.fromValue(createDto.getTimeSlot());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid time slot value: " + createDto.getTimeSlot());
        }
        
        // Create new request entity
        EWasteRequest request = new EWasteRequest();
        request.setUser(user);
        request.setDeviceType(createDto.getDeviceType().toUpperCase()); // Ensure uppercase for enum compatibility
        request.setBrand(createDto.getBrand().trim());
        request.setModel(createDto.getModel() != null ? createDto.getModel().trim() : null);
        request.setCondition(createDto.getCondition());
        request.setQuantity(createDto.getQuantity());
        request.setPickupAddress(createDto.getPickupAddress().trim());
        request.setDescription(createDto.getDescription() != null ? createDto.getDescription().trim() : null);
        request.setHasData(createDto.getHasData() != null ? createDto.getHasData() : false);
        request.setDataWipeRequired(createDto.getDataWipeRequired() != null ? createDto.getDataWipeRequired() : false);
        request.setPreferredDate(createDto.getPreferredDate());
        request.setTimeSlot(createDto.getTimeSlot());
        request.setStatus(EWasteRequest.RequestStatus.PENDING);
        
        // Save to database with error handling
        try {
            EWasteRequest savedRequest = eWasteRequestRepository.save(request);
            System.out.println("✓ E-waste request saved successfully with ID: " + savedRequest.getId());
            return convertToDto(savedRequest);
        } catch (Exception e) {
            System.err.println("✗ Failed to save e-waste request: " + e.getMessage());
            throw new RuntimeException("Failed to save e-waste request: " + e.getMessage(), e);
        }
    }
    
    public EWasteRequestDto uploadImages(Long requestId, List<MultipartFile> images, String userEmail) throws IOException {
        EWasteRequest request = eWasteRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (!request.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to request");
        }
        
        List<RequestImage> requestImages = new ArrayList<>();
        
        for (MultipartFile image : images) {
            if (!image.isEmpty()) {
                try {
                    // Upload image to Cloudinary
                    String imageUrl = cloudinaryService.uploadEWasteImage(image, requestId.toString());
                    
                    // Create RequestImage entity
                    RequestImage requestImage = new RequestImage();
                    requestImage.setEWasteRequest(request);
                    requestImage.setImagePath(imageUrl); // Store Cloudinary URL instead of local path
                    requestImage.setOriginalFilename(image.getOriginalFilename());
                    requestImage.setFileSize(image.getSize());
                    
                    requestImages.add(requestImage);
                } catch (IOException e) {
                    throw new IOException("Failed to upload image: " + image.getOriginalFilename(), e);
                }
            }
        }
        
        requestImageRepository.saveAll(requestImages);
        
        // Refresh the request to get updated images
        EWasteRequest updatedRequest = eWasteRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        
        return convertToDto(updatedRequest);
    }
    
    @Transactional(readOnly = true)
    public List<EWasteRequestDto> getUserRequests(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        List<EWasteRequest> requests = eWasteRequestRepository.findByUserOrderByCreatedAtDesc(user);
        return requests.stream().map(this::convertToDto).collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public Page<EWasteRequestDto> getUserRequestsPaginated(String userEmail, Pageable pageable) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        Page<EWasteRequest> requests = eWasteRequestRepository.findByUserOrderByCreatedAtDesc(user, pageable);
        return requests.map(this::convertToDto);
    }
    
    @Transactional(readOnly = true)
    public EWasteRequestDto getRequestById(Long requestId, String userEmail) {
        EWasteRequest request = eWasteRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (!request.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to request");
        }
        
        return convertToDto(request);
    }
    
    @Transactional(readOnly = true)
    public List<EWasteRequestDto> getAllRequests() {
        List<EWasteRequest> requests = eWasteRequestRepository.findAllByOrderByCreatedAtDesc();
        return requests.stream().map(this::convertToDto).collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public Page<EWasteRequestDto> getAllRequestsPaginated(Pageable pageable) {
        Page<EWasteRequest> requests = eWasteRequestRepository.findAllByOrderByCreatedAtDesc(pageable);
        return requests.map(this::convertToDto);
    }
    
    @Transactional(readOnly = true)
    public List<EWasteRequestDto> getRequestsByStatus(EWasteRequest.RequestStatus status) {
        List<EWasteRequest> requests = eWasteRequestRepository.findByStatusOrderByCreatedAtDesc(status);
        return requests.stream().map(this::convertToDto).collect(Collectors.toList());
    }
    
    public EWasteRequestDto updateRequestStatus(Long requestId, EWasteRequestUpdateDto updateDto) {
        EWasteRequest request = eWasteRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        
        if (updateDto.getStatus() != null) {
            request.setStatus(updateDto.getStatus());
        }
        
        if (updateDto.getRejectionReason() != null) {
            request.setRejectionReason(updateDto.getRejectionReason());
        }
        
        if (updateDto.getScheduledDate() != null) {
            request.setScheduledDate(updateDto.getScheduledDate());
        }
        
        if (updateDto.getPickupPersonnel() != null) {
            request.setPickupPersonnel(updateDto.getPickupPersonnel());
        }
        
        if (updateDto.getAdminNotes() != null) {
            request.setAdminNotes(updateDto.getAdminNotes());
        }
        
        EWasteRequest updatedRequest = eWasteRequestRepository.save(request);
        return convertToDto(updatedRequest);
    }
    
    public void deleteRequest(Long requestId, String userEmail) {
        EWasteRequest request = eWasteRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (!request.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to request");
        }
        
        // Only allow deletion of pending requests
        if (request.getStatus() != EWasteRequest.RequestStatus.PENDING) {
            throw new RuntimeException("Cannot delete request that is not pending");
        }
        
        // Delete associated images from filesystem
        if (request.getImages() != null) {
            for (RequestImage image : request.getImages()) {
                try {
                    Path imagePath = Paths.get(uploadDir, image.getImagePath());
                    Files.deleteIfExists(imagePath);
                } catch (IOException e) {
                    // Log error but continue with deletion
                    System.err.println("Failed to delete image file: " + image.getImagePath());
                }
            }
        }
        
        eWasteRequestRepository.delete(request);
    }
    
    @Transactional(readOnly = true)
    public long getUserRequestCount(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        return eWasteRequestRepository.countByUser(user);
    }
    
    @Transactional(readOnly = true)
    public long getUserRequestCountByStatus(String userEmail, EWasteRequest.RequestStatus status) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        return eWasteRequestRepository.countByUserAndStatus(user, status);
    }
    
    @Transactional(readOnly = true)
    public long getRequestCountByStatus(EWasteRequest.RequestStatus status) {
        return eWasteRequestRepository.countByStatus(status);
    }
    
    @Transactional(readOnly = true)
    public Map<String, Object> getUserRequestsSummary(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        List<EWasteRequest> userRequests = eWasteRequestRepository.findByUserOrderByCreatedAtDesc(user);
        
        Map<String, Object> summary = new HashMap<>();
        
        // Status counts
        Map<String, Long> statusCounts = new HashMap<>();
        statusCounts.put("total", (long) userRequests.size());
        statusCounts.put("pending", userRequests.stream().filter(r -> r.getStatus() == EWasteRequest.RequestStatus.PENDING).count());
        statusCounts.put("approved", userRequests.stream().filter(r -> r.getStatus() == EWasteRequest.RequestStatus.APPROVED).count());
        statusCounts.put("scheduled", userRequests.stream().filter(r -> r.getStatus() == EWasteRequest.RequestStatus.SCHEDULED).count());
        statusCounts.put("completed", userRequests.stream().filter(r -> r.getStatus() == EWasteRequest.RequestStatus.COMPLETED).count());
        statusCounts.put("rejected", userRequests.stream().filter(r -> r.getStatus() == EWasteRequest.RequestStatus.REJECTED).count());
        
        // Device type counts
        Map<String, Long> deviceTypeCounts = userRequests.stream()
                .collect(Collectors.groupingBy(EWasteRequest::getDeviceType, Collectors.counting()));
        
        // Recent requests (last 5)
        List<EWasteRequestDto> recentRequests = userRequests.stream()
                .limit(5)
                .map(this::convertToDto)
                .collect(Collectors.toList());
        
        summary.put("statusCounts", statusCounts);
        summary.put("deviceTypeCounts", deviceTypeCounts);
        summary.put("recentRequests", recentRequests);
        
        return summary;
    }
    
    private EWasteRequestDto convertToDto(EWasteRequest request) {
        EWasteRequestDto dto = new EWasteRequestDto();
        dto.setId(request.getId());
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
                var pickupPersonOpt = pickupPersonRepository.findByEmail(request.getPickupPersonEmail());
                if (pickupPersonOpt.isPresent()) {
                    var pickupPerson = pickupPersonOpt.get();
                    dto.setPickupPersonName(pickupPerson.getFullName());
                    dto.setPickupPersonPhone(pickupPerson.getPhoneNumber());
                }
            } catch (Exception e) {
                System.err.println("Failed to fetch pickup person details for email: " + request.getPickupPersonEmail() + ", Error: " + e.getMessage());
            }
        }
        
        dto.setAdminNotes(request.getAdminNotes());
        dto.setCreatedAt(request.getCreatedAt());
        dto.setUpdatedAt(request.getUpdatedAt());
        dto.setUserId(request.getUser().getId());
        dto.setUserName(request.getUser().getName());
        dto.setUserEmail(request.getUser().getEmail());
        
        // Convert images to URLs
        if (request.getImages() != null) {
            List<String> imageUrls = request.getImages().stream()
                    .map(image -> {
                        String imagePath = image.getImagePath();
                        // If it's already a full URL (Cloudinary), return as is
                        if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
                            return imagePath;
                        }
                        // Otherwise, construct local URL
                        return baseUrl + "/api/images/" + imagePath;
                    })
                    .collect(Collectors.toList());
            dto.setImageUrls(imageUrls);
        }
        
        return dto;
    }

    @Transactional
    public void saveRequestImages(Long requestId, List<RequestImageDto> imageData, String userEmail) {
        // Verify request exists and user has access
        EWasteRequest request = eWasteRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (!request.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to request");
        }
        
        System.out.println("💾 Saving " + imageData.size() + " images for request ID: " + requestId);
        
        // First, delete any existing images for this request to avoid duplicates
        List<RequestImage> existingImages = requestImageRepository.findByEWasteRequestOrderByCreatedAtAsc(request);
        if (!existingImages.isEmpty()) {
            System.out.println("🗑️ Removing " + existingImages.size() + " existing images for request ID: " + requestId);
            requestImageRepository.deleteByEWasteRequest(request);
        }
        
        // Create new RequestImage entities from the image data
        List<RequestImage> requestImages = new ArrayList<>();
        
        for (RequestImageDto imageDto : imageData) {
            RequestImage requestImage = new RequestImage();
            requestImage.setEWasteRequest(request);
            requestImage.setImagePath(imageDto.getUrl()); // Cloudinary URL
            requestImage.setImageType(imageDto.getType()); // front, back, left_side, etc.
            requestImage.setImageLabel(imageDto.getLabel()); // Front View, Back View, etc.
            requestImage.setOriginalFilename(imageDto.getType() + "_view.jpg"); // Generate filename
            requestImage.setFileSize(0L); // Size not available from Cloudinary URL
            
            requestImages.add(requestImage);
            System.out.println("📸 Adding image: " + imageDto.getType() + " - " + imageDto.getLabel());
        }
        
        // Save all new images
        requestImageRepository.saveAll(requestImages);
        System.out.println("✅ Successfully saved " + requestImages.size() + " images");
    }
}