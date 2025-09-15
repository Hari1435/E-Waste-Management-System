package com.example.E_Waste.Management.repository;

import com.example.E_Waste.Management.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {
    
    // Find the latest OTP for an email and type
    Optional<OtpVerification> findTopByEmailAndOtpTypeOrderByCreatedAtDesc(
        String email, OtpVerification.OtpType otpType);
    
    // Find valid (non-expired, non-verified) OTP for email and type
    @Query("SELECT o FROM OtpVerification o WHERE o.email = :email AND o.otpType = :otpType " +
           "AND o.verified = false AND o.expiresAt > :currentTime ORDER BY o.createdAt DESC")
    Optional<OtpVerification> findValidOtpByEmailAndType(
        @Param("email") String email, 
        @Param("otpType") OtpVerification.OtpType otpType,
        @Param("currentTime") LocalDateTime currentTime);
    
    // Find OTP by email, code, and type
    Optional<OtpVerification> findByEmailAndOtpCodeAndOtpType(
        String email, String otpCode, OtpVerification.OtpType otpType);
    
    // Delete expired OTPs
    @Modifying
    @Transactional
    @Query("DELETE FROM OtpVerification o WHERE o.expiresAt < :currentTime")
    int deleteExpiredOtps(@Param("currentTime") LocalDateTime currentTime);
    
    // Delete all OTPs for a specific email and type
    @Modifying
    @Transactional
    void deleteByEmailAndOtpType(String email, OtpVerification.OtpType otpType);
    
    // Find all OTPs for an email
    List<OtpVerification> findByEmailOrderByCreatedAtDesc(String email);
    
    // Check if there's a verified OTP for registration
    boolean existsByEmailAndOtpTypeAndVerifiedTrue(String email, OtpVerification.OtpType otpType);
}
