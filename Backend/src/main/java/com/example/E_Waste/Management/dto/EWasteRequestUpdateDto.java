package com.example.E_Waste.Management.dto;

import com.example.E_Waste.Management.entity.EWasteRequest;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EWasteRequestUpdateDto {
    
    private EWasteRequest.RequestStatus status;
    
    private String rejectionReason;
    
    private LocalDateTime scheduledDate;
    
    private String pickupPersonnel;
    
    private String adminNotes;
}