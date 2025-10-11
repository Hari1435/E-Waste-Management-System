package com.example.E_Waste.Management.dto;

import com.example.E_Waste.Management.entity.PickupPerson;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PickupPersonResponseDto {
    
    private Long id;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String employeeId;
    private String vehicleNumber;
    private String licenseNumber;
    private String address;
    private String emergencyContact;
    private String emergencyPhone;
    private PickupPerson.PickupPersonStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime lastLogin;
    private Long createdByAdminId;
    
    public static PickupPersonResponseDto fromEntity(PickupPerson pickupPerson) {
        PickupPersonResponseDto dto = new PickupPersonResponseDto();
        dto.setId(pickupPerson.getId());
        dto.setFullName(pickupPerson.getFullName());
        dto.setEmail(pickupPerson.getEmail());
        dto.setPhoneNumber(pickupPerson.getPhoneNumber());
        dto.setEmployeeId(pickupPerson.getEmployeeId());
        dto.setVehicleNumber(pickupPerson.getVehicleNumber());
        dto.setLicenseNumber(pickupPerson.getLicenseNumber());
        dto.setAddress(pickupPerson.getAddress());
        dto.setEmergencyContact(pickupPerson.getEmergencyContact());
        dto.setEmergencyPhone(pickupPerson.getEmergencyPhone());
        dto.setStatus(pickupPerson.getStatus());
        dto.setCreatedAt(pickupPerson.getCreatedAt());
        dto.setUpdatedAt(pickupPerson.getUpdatedAt());
        dto.setLastLogin(pickupPerson.getLastLogin());
        dto.setCreatedByAdminId(pickupPerson.getCreatedByAdminId());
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
    
    public String getAddress() {
        return address;
    }
    
    public void setAddress(String address) {
        this.address = address;
    }
    
    public String getEmergencyContact() {
        return emergencyContact;
    }
    
    public void setEmergencyContact(String emergencyContact) {
        this.emergencyContact = emergencyContact;
    }
    
    public String getEmergencyPhone() {
        return emergencyPhone;
    }
    
    public void setEmergencyPhone(String emergencyPhone) {
        this.emergencyPhone = emergencyPhone;
    }
    
    public PickupPerson.PickupPersonStatus getStatus() {
        return status;
    }
    
    public void setStatus(PickupPerson.PickupPersonStatus status) {
        this.status = status;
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
    
    public LocalDateTime getLastLogin() {
        return lastLogin;
    }
    
    public void setLastLogin(LocalDateTime lastLogin) {
        this.lastLogin = lastLogin;
    }
    
    public Long getCreatedByAdminId() {
        return createdByAdminId;
    }
    
    public void setCreatedByAdminId(Long createdByAdminId) {
        this.createdByAdminId = createdByAdminId;
    }
}
