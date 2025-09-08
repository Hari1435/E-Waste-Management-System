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
}