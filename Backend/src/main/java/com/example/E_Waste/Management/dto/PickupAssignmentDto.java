package com.example.E_Waste.Management.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PickupAssignmentDto {
    @NotNull(message = "Request ID is required")
    private Long requestId;
    
    @NotNull(message = "Pickup person ID is required")
    private Long pickupPersonId;
    
    @NotNull(message = "Scheduled date is required")
    private LocalDateTime scheduledDate;
    
    private String adminNotes;
    private String specialInstructions;
}
