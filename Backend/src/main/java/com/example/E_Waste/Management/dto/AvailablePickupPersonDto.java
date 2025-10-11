package com.example.E_Waste.Management.dto;

import com.example.E_Waste.Management.entity.PickupPerson;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AvailablePickupPersonDto {
    private Long id;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String employeeId;
    private String vehicleNumber;
    private String licenseNumber;
    private PickupPerson.AvailabilityStatus availabilityStatus;
    private Integer currentAssignments;
    private Integer maxAssignments;
    private String workingArea;
    private boolean isAvailable;
    
    public static AvailablePickupPersonDto fromEntity(PickupPerson pickupPerson) {
        AvailablePickupPersonDto dto = new AvailablePickupPersonDto();
        dto.setId(pickupPerson.getId());
        dto.setFullName(pickupPerson.getFullName());
        dto.setEmail(pickupPerson.getEmail());
        dto.setPhoneNumber(pickupPerson.getPhoneNumber());
        dto.setEmployeeId(pickupPerson.getEmployeeId());
        dto.setVehicleNumber(pickupPerson.getVehicleNumber());
        dto.setLicenseNumber(pickupPerson.getLicenseNumber());
        dto.setAvailabilityStatus(pickupPerson.getAvailabilityStatus());
        dto.setCurrentAssignments(pickupPerson.getCurrentAssignments());
        dto.setMaxAssignments(pickupPerson.getMaxAssignments());
        dto.setWorkingArea(pickupPerson.getWorkingArea());
        // Admin can assign any active pickup person unlimited times
        dto.setAvailable(pickupPerson.getAvailabilityStatus() == PickupPerson.AvailabilityStatus.AVAILABLE);
        return dto;
    }
    
    // Explicit getter and setter methods to ensure compilation works
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getFullName() {
        return fullName;
    }
    
    public void setFullName(String fullName) {
        this.fullName = fullName;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getPhoneNumber() {
        return phoneNumber;
    }
    
    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }
    
    public String getEmployeeId() {
        return employeeId;
    }
    
    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }
    
    public String getVehicleNumber() {
        return vehicleNumber;
    }
    
    public void setVehicleNumber(String vehicleNumber) {
        this.vehicleNumber = vehicleNumber;
    }
    
    public String getLicenseNumber() {
        return licenseNumber;
    }
    
    public void setLicenseNumber(String licenseNumber) {
        this.licenseNumber = licenseNumber;
    }
    
    public PickupPerson.AvailabilityStatus getAvailabilityStatus() {
        return availabilityStatus;
    }
    
    public void setAvailabilityStatus(PickupPerson.AvailabilityStatus availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }
    
    public Integer getCurrentAssignments() {
        return currentAssignments;
    }
    
    public void setCurrentAssignments(Integer currentAssignments) {
        this.currentAssignments = currentAssignments;
    }
    
    public Integer getMaxAssignments() {
        return maxAssignments;
    }
    
    public void setMaxAssignments(Integer maxAssignments) {
        this.maxAssignments = maxAssignments;
    }
    
    public String getWorkingArea() {
        return workingArea;
    }
    
    public void setWorkingArea(String workingArea) {
        this.workingArea = workingArea;
    }
    
    public boolean isAvailable() {
        return isAvailable;
    }
    
    public void setAvailable(boolean available) {
        isAvailable = available;
    }
}
