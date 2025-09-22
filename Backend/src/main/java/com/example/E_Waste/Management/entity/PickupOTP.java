package com.example.E_Waste.Management.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "pickup_otps")
public class PickupOTP {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long requestId;

    @Column(nullable = false)
    private Long pickupPersonId;

    @Column(nullable = false, length = 6)
    private String otpCode;

    @Column(nullable = false)
    private String userEmail;

    @Column(nullable = false)
    private String userPhoneNumber;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    @Column(nullable = false)
    private boolean isUsed = false;

    @Column(nullable = false)
    private boolean isExpired = false;

    @Column
    private LocalDateTime usedAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OTPStatus status = OTPStatus.ACTIVE;

    public enum OTPStatus {
        ACTIVE, USED, EXPIRED, CANCELLED
    }

    // Constructors
    public PickupOTP() {}

    public PickupOTP(Long requestId, Long pickupPersonId, String otpCode, String userEmail, String userPhoneNumber) {
        this.requestId = requestId;
        this.pickupPersonId = pickupPersonId;
        this.otpCode = otpCode;
        this.userEmail = userEmail;
        this.userPhoneNumber = userPhoneNumber;
        this.createdAt = LocalDateTime.now();
        this.expiresAt = LocalDateTime.now().plusMinutes(10); // 10 minutes expiry
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public String getOtpCode() {
        return otpCode;
    }

    public void setOtpCode(String otpCode) {
        this.otpCode = otpCode;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getUserPhoneNumber() {
        return userPhoneNumber;
    }

    public void setUserPhoneNumber(String userPhoneNumber) {
        this.userPhoneNumber = userPhoneNumber;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public boolean isUsed() {
        return isUsed;
    }

    public void setUsed(boolean used) {
        isUsed = used;
    }

    public boolean isExpired() {
        return isExpired;
    }

    public void setExpired(boolean expired) {
        isExpired = expired;
    }

    public LocalDateTime getUsedAt() {
        return usedAt;
    }

    public void setUsedAt(LocalDateTime usedAt) {
        this.usedAt = usedAt;
    }

    public OTPStatus getStatus() {
        return status;
    }

    public void setStatus(OTPStatus status) {
        this.status = status;
    }

    // Helper methods
    public boolean isValid() {
        return !isUsed && !isExpired && LocalDateTime.now().isBefore(expiresAt) && status == OTPStatus.ACTIVE;
    }

    public void markAsUsed() {
        this.isUsed = true;
        this.usedAt = LocalDateTime.now();
        this.status = OTPStatus.USED;
    }

    public void markAsExpired() {
        this.isExpired = true;
        this.status = OTPStatus.EXPIRED;
    }
}
