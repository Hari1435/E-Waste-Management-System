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
    private String firstName;
    private String lastName;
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
        dto.setFirstName(pickupPerson.getFirstName());
        dto.setLastName(pickupPerson.getLastName());
        dto.setFullName(pickupPerson.getFirstName() + " " + pickupPerson.getLastName());
        dto.setEmail(pickupPerson.getEmail());
        dto.setPhoneNumber(pickupPerson.getPhoneNumber());
        dto.setEmployeeId(pickupPerson.getEmployeeId());
        dto.setVehicleNumber(pickupPerson.getVehicleNumber());
        dto.setLicenseNumber(pickupPerson.getLicenseNumber());
        dto.setAvailabilityStatus(pickupPerson.getAvailabilityStatus());
        dto.setCurrentAssignments(pickupPerson.getCurrentAssignments());
        dto.setMaxAssignments(pickupPerson.getMaxAssignments());
        dto.setWorkingArea(pickupPerson.getWorkingArea());
        dto.setAvailable(pickupPerson.getAvailabilityStatus() == PickupPerson.AvailabilityStatus.AVAILABLE 
                        && pickupPerson.getCurrentAssignments() < pickupPerson.getMaxAssignments());
        return dto;
    }
}
