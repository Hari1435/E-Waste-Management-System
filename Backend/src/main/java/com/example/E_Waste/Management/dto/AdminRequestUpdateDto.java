package com.example.E_Waste.Management.dto;

import com.example.E_Waste.Management.entity.EWasteRequest;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AdminRequestUpdateDto {
    
    @NotNull(message = "Request ID is required")
    private Long requestId;
    
    @NotNull(message = "Status is required")
    private EWasteRequest.RequestStatus status;
    
    private String rejectionReason;
    
    private LocalDateTime scheduledDate;
    
    private String pickupPersonnel;
    
    private String adminNotes;
}
