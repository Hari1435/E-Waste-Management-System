package com.example.E_Waste.Management.dto;

public class PickupOTPVerificationDto {
    private Long requestId;
    private String otpCode;
    private Long pickupPersonId;

    // Constructors
    public PickupOTPVerificationDto() {}

    public PickupOTPVerificationDto(Long requestId, String otpCode, Long pickupPersonId) {
        this.requestId = requestId;
        this.otpCode = otpCode;
        this.pickupPersonId = pickupPersonId;
    }

    // Getters and Setters
    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public String getOtpCode() {
        return otpCode;
    }

    public void setOtpCode(String otpCode) {
        this.otpCode = otpCode;
    }

    public Long getPickupPersonId() {
        return pickupPersonId;
    }

    public void setPickupPersonId(Long pickupPersonId) {
        this.pickupPersonId = pickupPersonId;
    }
}
