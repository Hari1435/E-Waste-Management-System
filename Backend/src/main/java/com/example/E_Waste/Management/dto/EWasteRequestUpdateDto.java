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

    // Explicit getter and setter methods to ensure compilation works
    public EWasteRequest.RequestStatus getStatus() {
        return status;
    }
    
    public void setStatus(EWasteRequest.RequestStatus status) {
        this.status = status;
    }
    
    public String getRejectionReason() {
        return rejectionReason;
    }
    
    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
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
    
    public String getAdminNotes() {
        return adminNotes;
    }
    
    public void setAdminNotes(String adminNotes) {
        this.adminNotes = adminNotes;
    }
}