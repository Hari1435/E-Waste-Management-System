package com.example.E_Waste.Management.dto;

public class PickupOTPRequestDto {
    private Long requestId;
    private Long pickupPersonId;

    // Constructors
    public PickupOTPRequestDto() {}

    public PickupOTPRequestDto(Long requestId, Long pickupPersonId) {
        this.requestId = requestId;
        this.pickupPersonId = pickupPersonId;
    }

    // Getters and Setters
    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public Long getPickupPersonId() {
        return pickupPersonId;
    }

    public void setPickupPersonId(Long pickupPersonId) {
        this.pickupPersonId = pickupPersonId;
    }
}
