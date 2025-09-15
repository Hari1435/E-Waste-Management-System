package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.entity.OtpVerification;
import com.example.E_Waste.Management.repository.OtpVerificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
@Transactional
public class OtpService {
    
    @Autowired
    private OtpVerificationRepository otpRepository;
    
    @Autowired
    private EmailService emailService;
    
    private static final int OTP_LENGTH = 6;
    private static final int OTP_EXPIRY_MINUTES = 10; // OTP expires in 10 minutes
    private static final SecureRandom random = new SecureRandom();
    
    /**
     * Generate and send OTP for user registration
     */
    public boolean generateAndSendRegistrationOtp(String email, String userName) {
        try {
            // Clean up any existing OTPs for this email and type
            otpRepository.deleteByEmailAndOtpType(email, OtpVerification.OtpType.REGISTRATION);
            
            // Generate new OTP
            String otpCode = generateOtpCode();
            LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES);
            
            // Save OTP to database
            OtpVerification otpVerification = new OtpVerification(
                email, otpCode, OtpVerification.OtpType.REGISTRATION, expiresAt);
            otpRepository.save(otpVerification);
            
            // Send OTP via email
            return emailService.sendRegistrationOtp(email, userName, otpCode, OTP_EXPIRY_MINUTES);
            
        } catch (Exception e) {
            System.err.println("❌ Failed to generate and send OTP for: " + email + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Verify OTP for user registration
     */
    public boolean verifyRegistrationOtp(String email, String otpCode) {
        try {
            Optional<OtpVerification> otpOpt = otpRepository.findByEmailAndOtpCodeAndOtpType(
                email, otpCode, OtpVerification.OtpType.REGISTRATION);
            
            if (otpOpt.isEmpty()) {
                System.err.println("❌ OTP not found for email: " + email);
                return false;
            }
            
            OtpVerification otp = otpOpt.get();
            
            // Check if already verified
            if (otp.getVerified()) {
                System.err.println("❌ OTP already used for email: " + email);
                return false;
            }
            
            // Check if expired
            if (otp.isExpired()) {
                System.err.println("❌ OTP expired for email: " + email);
                return false;
            }
            
            // Mark as verified
            otp.markAsVerified();
            otpRepository.save(otp);
            
            System.out.println("✅ OTP verified successfully for email: " + email);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to verify OTP for: " + email + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Check if email has a verified registration OTP
     */
    public boolean hasVerifiedRegistrationOtp(String email) {
        return otpRepository.existsByEmailAndOtpTypeAndVerifiedTrue(
            email, OtpVerification.OtpType.REGISTRATION);
    }
    
    /**
     * Generate OTP for password reset
     */
    public boolean generateAndSendPasswordResetOtp(String email, String userName) {
        try {
            // Clean up any existing password reset OTPs
            otpRepository.deleteByEmailAndOtpType(email, OtpVerification.OtpType.PASSWORD_RESET);
            
            // Generate new OTP
            String otpCode = generateOtpCode();
            LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES);
            
            // Save OTP to database
            OtpVerification otpVerification = new OtpVerification(
                email, otpCode, OtpVerification.OtpType.PASSWORD_RESET, expiresAt);
            otpRepository.save(otpVerification);
            
            // Send OTP via email
            return emailService.sendPasswordResetOtp(email, userName, otpCode, OTP_EXPIRY_MINUTES);
            
        } catch (Exception e) {
            System.err.println("❌ Failed to generate password reset OTP for: " + email + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Verify password reset OTP
     */
    public boolean verifyPasswordResetOtp(String email, String otpCode) {
        try {
            Optional<OtpVerification> otpOpt = otpRepository.findByEmailAndOtpCodeAndOtpType(
                email, otpCode, OtpVerification.OtpType.PASSWORD_RESET);
            
            if (otpOpt.isEmpty()) {
                return false;
            }
            
            OtpVerification otp = otpOpt.get();
            
            if (otp.getVerified() || otp.isExpired()) {
                return false;
            }
            
            otp.markAsVerified();
            otpRepository.save(otp);
            
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to verify password reset OTP for: " + email + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Resend OTP for registration
     */
    public boolean resendRegistrationOtp(String email, String userName) {
        return generateAndSendRegistrationOtp(email, userName);
    }
    
    /**
     * Generate a random 6-digit OTP code
     */
    private String generateOtpCode() {
        StringBuilder otp = new StringBuilder();
        for (int i = 0; i < OTP_LENGTH; i++) {
            otp.append(random.nextInt(10));
        }
        return otp.toString();
    }
    
    /**
     * Clean up expired OTPs - runs every hour
     */
    @Scheduled(fixedRate = 3600000) // 1 hour = 3600000 milliseconds
    public void cleanupExpiredOtps() {
        try {
            int deletedCount = otpRepository.deleteExpiredOtps(LocalDateTime.now());
            if (deletedCount > 0) {
                System.out.println("🧹 Cleaned up " + deletedCount + " expired OTPs");
            }
        } catch (Exception e) {
            System.err.println("❌ Failed to cleanup expired OTPs: " + e.getMessage());
        }
    }
    
    /**
     * Get remaining time for OTP expiry in minutes
     */
    public long getRemainingTimeInMinutes(String email, OtpVerification.OtpType otpType) {
        Optional<OtpVerification> otpOpt = otpRepository.findValidOtpByEmailAndType(
            email, otpType, LocalDateTime.now());
        
        if (otpOpt.isEmpty()) {
            return 0;
        }
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = otpOpt.get().getExpiresAt();
        
        if (now.isAfter(expiresAt)) {
            return 0;
        }
        
        return java.time.Duration.between(now, expiresAt).toMinutes();
    }
}
