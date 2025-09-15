package com.example.E_Waste.Management.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PickupScheduleDto {
    
    @NotNull(message = "Request ID is required")
    private Long requestId;
    
    @NotNull(message = "Scheduled date is required")
    private LocalDateTime scheduledDate;
    
    private String pickupPersonnel;
    
    private String pickupPersonEmail;
    
    private String adminNotes;
}
