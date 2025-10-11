package com.example.E_Waste.Management.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EWasteRequestCreateDto {
    
    @NotBlank(message = "Device type is required")
    private String deviceType;
    
    @NotBlank(message = "Brand is required")
    private String brand;
    
    private String model;
    
    @NotNull(message = "Condition is required")
    private String condition;
    
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity = 1;
    
    @NotBlank(message = "Pickup address is required")
    private String pickupAddress;
    
    private String description;
    
    private Boolean hasData = false;
    
    private Boolean dataWipeRequired = false;
    
    @NotNull(message = "Preferred date is required")
    private LocalDate preferredDate;
    
    @NotBlank(message = "Time slot is required")
    private String timeSlot;

    // Explicit getter and setter methods to ensure compilation works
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
}