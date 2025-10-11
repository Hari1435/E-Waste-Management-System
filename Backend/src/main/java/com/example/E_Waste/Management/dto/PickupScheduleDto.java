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
    
    // Explicit getter and setter methods to ensure compilation works
    public Long getRequestId() {
        return requestId;
    }
    
    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }
    
    public LocalDateTime getScheduledDate() {
        return scheduledDate;
    }
    
    public void setScheduledDate(LocalDateTime scheduledDate) {
        this.scheduledDate = scheduledDate;
    }
    
    public String getPickupPersonnel() {
        return pickupPersonnel;
    }
    
    public void setPickupPersonnel(String pickupPersonnel) {
        this.pickupPersonnel = pickupPersonnel;
    }
    
    public String getPickupPersonEmail() {
        return pickupPersonEmail;
    }
    
    public void setPickupPersonEmail(String pickupPersonEmail) {
        this.pickupPersonEmail = pickupPersonEmail;
    }
    
    public String getAdminNotes() {
        return adminNotes;
    }
    
    public void setAdminNotes(String adminNotes) {
        this.adminNotes = adminNotes;
    }
}
