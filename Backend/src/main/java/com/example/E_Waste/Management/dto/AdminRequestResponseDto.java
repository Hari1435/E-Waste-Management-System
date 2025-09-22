package com.example.E_Waste.Management.dto;

import com.example.E_Waste.Management.entity.EWasteRequest;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class AdminRequestResponseDto {
    
    private Long id;
    
    private String userEmail;
    
    private String userName;
    
    private String deviceType;
    
    private String brand;
    
    private String model;
    
    private String condition;
    
    private Integer quantity;
    
    private String pickupAddress;
    
    private String description;
    
    private Boolean hasData;
    
    private Boolean dataWipeRequired;
    
    private LocalDate preferredDate;
    
    private String timeSlot;
    
    private EWasteRequest.RequestStatus status;
    
    private String rejectionReason;
    
    private LocalDateTime scheduledDate;
    
    private String pickupPersonnel;
    
    private String pickupPersonEmail;
    
    private String pickupPersonName;
    
    private String pickupPersonPhone;
    
    private String adminNotes;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
    
    private List<String> imageUrls;
}
