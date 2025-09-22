package com.example.E_Waste.Management.repository;

import com.example.E_Waste.Management.entity.PickupOTP;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PickupOTPRepository extends JpaRepository<PickupOTP, Long> {
    
    /**
     * Find active OTP by request ID and pickup person ID
     */
    @Query("SELECT p FROM PickupOTP p WHERE p.requestId = :requestId AND p.pickupPersonId = :pickupPersonId AND p.status = 'ACTIVE' AND p.isUsed = false AND p.isExpired = false")
    Optional<PickupOTP> findActiveOTPByRequestAndPickupPerson(@Param("requestId") Long requestId, @Param("pickupPersonId") Long pickupPersonId);
    
    /**
     * Find OTP by code and request ID
     */
    @Query("SELECT p FROM PickupOTP p WHERE p.otpCode = :otpCode AND p.requestId = :requestId AND p.status = 'ACTIVE'")
    Optional<PickupOTP> findByOtpCodeAndRequestId(@Param("otpCode") String otpCode, @Param("requestId") Long requestId);
    
    /**
     * Find all OTPs for a specific request
     */
    List<PickupOTP> findByRequestIdOrderByCreatedAtDesc(Long requestId);
    
    /**
     * Find all OTPs for a specific pickup person
     */
    List<PickupOTP> findByPickupPersonIdOrderByCreatedAtDesc(Long pickupPersonId);
    
    /**
     * Find expired OTPs that need cleanup
     */
    @Query("SELECT p FROM PickupOTP p WHERE p.expiresAt < :currentTime AND p.status = 'ACTIVE'")
    List<PickupOTP> findExpiredOTPs(@Param("currentTime") LocalDateTime currentTime);
    
    /**
     * Count active OTPs for a request
     */
    @Query("SELECT COUNT(p) FROM PickupOTP p WHERE p.requestId = :requestId AND p.status = 'ACTIVE' AND p.isUsed = false AND p.isExpired = false")
    long countActiveOTPsByRequestId(@Param("requestId") Long requestId);
    
    /**
     * Find OTPs by user email
     */
    List<PickupOTP> findByUserEmailOrderByCreatedAtDesc(String userEmail);
    
    /**
     * Delete old OTPs (older than specified date)
     */
    void deleteByCreatedAtBefore(LocalDateTime cutoffDate);
}
