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
    
    // Explicit getter and setter methods to ensure compilation works
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getUserEmail() {
        return userEmail;
    }
    
    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }
    
    public String getUserName() {
        return userName;
    }
    
    public void setUserName(String userName) {
        this.userName = userName;
    }
    
    public String getDeviceType() {
        return deviceType;
    }
    
    public void setDeviceType(String deviceType) {
        this.deviceType = deviceType;
    }
    
    public String getBrand() {
        return brand;
    }
    
    public void setBrand(String brand) {
        this.brand = brand;
    }
    
    public String getModel() {
        return model;
    }
    
    public void setModel(String model) {
        this.model = model;
    }
    
    public String getCondition() {
        return condition;
    }
    
    public void setCondition(String condition) {
        this.condition = condition;
    }
    
    public Integer getQuantity() {
        return quantity;
    }
    
    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
    
    public String getPickupAddress() {
        return pickupAddress;
    }
    
    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public Boolean getHasData() {
        return hasData;
    }
    
    public void setHasData(Boolean hasData) {
        this.hasData = hasData;
    }
    
    public Boolean getDataWipeRequired() {
        return dataWipeRequired;
    }
    
    public void setDataWipeRequired(Boolean dataWipeRequired) {
        this.dataWipeRequired = dataWipeRequired;
    }
    
    public LocalDate getPreferredDate() {
        return preferredDate;
    }
    
    public void setPreferredDate(LocalDate preferredDate) {
        this.preferredDate = preferredDate;
    }
    
    public String getTimeSlot() {
        return timeSlot;
    }
    
    public void setTimeSlot(String timeSlot) {
        this.timeSlot = timeSlot;
    }
    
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
    
    public String getPickupPersonEmail() {
        return pickupPersonEmail;
    }
    
    public void setPickupPersonEmail(String pickupPersonEmail) {
        this.pickupPersonEmail = pickupPersonEmail;
    }
    
    public String getPickupPersonName() {
        return pickupPersonName;
    }
    
    public void setPickupPersonName(String pickupPersonName) {
        this.pickupPersonName = pickupPersonName;
    }
    
    public String getPickupPersonPhone() {
        return pickupPersonPhone;
    }
    
    public void setPickupPersonPhone(String pickupPersonPhone) {
        this.pickupPersonPhone = pickupPersonPhone;
    }
    
    public String getAdminNotes() {
        return adminNotes;
    }
    
    public void setAdminNotes(String adminNotes) {
        this.adminNotes = adminNotes;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public List<String> getImageUrls() {
        return imageUrls;
    }
    
    public void setImageUrls(List<String> imageUrls) {
        this.imageUrls = imageUrls;
    }
}
