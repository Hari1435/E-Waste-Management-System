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
}
